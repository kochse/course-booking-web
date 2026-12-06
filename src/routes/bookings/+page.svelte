<script lang="ts">
  import { onMount } from "svelte";
  import { API_BASE, store } from "$lib/store.svelte";

  type Filter = "Alle" | "Bestätigt" | "Storniert";
  let selectedFilter = $state<Filter>("Alle");

  let filteredBookings = $derived.by(() => {
    if (selectedFilter === "Bestätigt") {
      return store.bookings.filter((b) => b.status === "BESTAETIGT");
    }
    if (selectedFilter === "Storniert") {
      return store.bookings.filter((b) => b.status === "STORNIERT");
    }
    return store.bookings;
  });

  onMount(async () => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    const sessionId = params.get("session_id");
    const cancelledId = params.get("booking_id");

    if (payment === "success" && sessionId) {
      window.history.replaceState({}, "", "/bookings");
      await store.verifyStripeCheckout(sessionId);
    } else if (payment === "cancelled" && cancelledId) {
      window.history.replaceState({}, "", "/bookings");
      await store.cancelBooking(cancelledId);
    }
  });

  function confirmCancel(bookingId: string, code: string) {
    if (confirm(`Buchung ${code} wirklich stornieren? Die Plätze werden wieder freigegeben.`)) {
      void store.cancelBooking(bookingId);
    }
  }
</script>

<section class="header">
  <h1>Meine Buchungen</h1>
  <p>Alle gebuchten Kurse, Tickets und Termine im Überblick</p>
</section>

{#if !store.user}
  <div class="empty">
    <h3>Anmeldung erforderlich</h3>
    <p>Melde dich an (Google, Benutzername &amp; Passwort oder Passkey), um deine persönlichen Buchungen und Tickets einzusehen.</p>
    <button type="button" class="primary-btn" onclick={() => store.openAuthModal()}>
      Anmelden
    </button>
  </div>
{:else}
<div class="chips">
  {#each ["Alle", "Bestätigt", "Storniert"] as f (f)}
    <button
      type="button"
      class="chip"
      class:selected={selectedFilter === f}
      onclick={() => (selectedFilter = f as Filter)}
    >
      {f}
    </button>
  {/each}
</div>

{#if filteredBookings.length === 0}
  <div class="empty">
    <h3>Noch keine Buchungen</h3>
    <p>Entdecke spannende Workshops im Kurskatalog und sichere dir deinen nächsten Platz.</p>
    <a href="/" class="primary-btn">Kurse entdecken</a>
  </div>
{:else}
  <div class="grid">
    {#each filteredBookings as booking (booking.id)}
      <article class="card">
        <div class="top">
          <div class="pills">
            <span
              class="status"
              class:cancelled={booking.status === "STORNIERT"}
              class:pending={booking.status === "AUSSTEHEND"}
            >
              {booking.status === "BESTAETIGT"
                ? "Bestätigt"
                : booking.status === "AUSSTEHEND"
                  ? "Ausstehend"
                  : "Storniert"}
            </span>
            <span class="payment" class:paid={booking.paymentStatus === "BEZAHLT" || booking.paymentStatus === "ERSTATTET"}>
              {booking.paymentStatus === "ERSTATTET"
                ? "Stripe Erstattet"
                : booking.paymentStatus === "BEZAHLT"
                  ? "Stripe Bezahlt"
                  : "Zahlung offen"}
            </span>
          </div>
          <strong class="code">{booking.bookingCode}</strong>
        </div>

        <a href="/course/{booking.courseId}" class="title-link">
          <h3>{booking.courseTitle}</h3>
        </a>
        <p class="meta">{booking.sessionDateLabel}</p>
        {#if booking.sessionLocation}
          <p class="meta">{booking.sessionLocation}</p>
        {/if}
        <p class="meta">
          {booking.participantName} ({booking.participantEmail}) &middot; {booking.seatCount}
          {booking.seatCount === 1 ? " Platz" : " Plätze"}
        </p>

        {#if booking.notes}
          <div class="note">Notiz: {booking.notes}</div>
        {/if}

        <div class="footer">
          <div>
            <strong>{booking.totalPriceEur} €</strong>
            <small>{booking.bookedAtLabel}</small>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            {#if booking.status === "BESTAETIGT"}
              <a
                href="{API_BASE}/api/bookings/{encodeURIComponent(booking.id)}/calendar.ics"
                class="ics-btn"
              >
                Kalender (.ics)
              </a>
              <button
                type="button"
                class="cancel-btn"
                onclick={() => confirmCancel(booking.id, booking.bookingCode)}
              >
                Stornieren
              </button>
            {/if}
          </div>
        </div>
      </article>
    {/each}
  </div>
{/if}
{/if}

<style>
  .header h1 {
    margin: 0;
    font-size: 26px;
    font-weight: 800;
  }
  .header p {
    margin: 4px 0 16px;
    color: var(--text-muted);
    font-size: 14px;
  }
  .chips {
    display: flex;
    gap: 8px;
    margin-bottom: 18px;
  }
  .chip {
    padding: 7px 14px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .chip.selected {
    background: var(--primary);
    color: var(--on-primary);
    border-color: var(--primary);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
    gap: 16px;
  }
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .pills {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }
  .status {
    font-size: 11px;
    font-weight: 700;
    padding: 4px 9px;
    border-radius: 8px;
    background: var(--success-bg);
    color: var(--success);
  }
  .status.pending {
    background: var(--warning-bg);
    color: var(--warning);
  }
  .status.cancelled {
    background: var(--error-bg);
    color: var(--error);
  }
  .payment {
    font-size: 11px;
    font-weight: 700;
    padding: 4px 9px;
    border-radius: 8px;
    background: var(--surface-variant);
    color: var(--text-muted);
  }
  .payment.paid {
    background: #ede9fe;
    color: #5b21b6;
  }
  .code {
    color: var(--primary);
    font-size: 13px;
  }
  .title-link h3 {
    margin: 0;
    font-size: 16px;
  }
  .title-link:hover h3 {
    color: var(--primary);
  }
  .meta {
    margin: 0;
    font-size: 12px;
    color: var(--text-muted);
  }
  .note {
    background: var(--surface-variant);
    padding: 8px 10px;
    border-radius: 10px;
    font-size: 12px;
    color: var(--text-muted);
  }
  .footer {
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .footer strong {
    display: block;
    font-size: 18px;
  }
  .footer small {
    font-size: 11px;
    color: var(--text-muted);
  }
  .cancel-btn {
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--error);
    padding: 7px 14px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .ics-btn {
    border: 1px solid var(--border);
    background: var(--surface-variant);
    color: var(--text);
    padding: 7px 12px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 700;
    text-decoration: none;
  }
  .empty {
    background: var(--surface);
    border: 1px dashed var(--border);
    border-radius: 20px;
    padding: 48px 24px;
    text-align: center;
    color: var(--text-muted);
  }
  .empty h3 {
    margin: 0 0 8px;
    color: var(--text);
  }
  .primary-btn {
    display: inline-block;
    margin-top: 12px;
    background: var(--primary);
    color: var(--on-primary);
    border: none;
    padding: 10px 18px;
    border-radius: 12px;
    font-weight: 700;
    cursor: pointer;
  }
</style>
