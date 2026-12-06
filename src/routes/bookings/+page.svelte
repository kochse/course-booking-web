<script lang="ts">
  import { onMount } from "svelte";
  import { API_BASE, store, type Booking } from "$lib/store.svelte";

  type Filter = "Alle" | "Bestätigt" | "Storniert";
  let selectedFilter = $state<Filter>("Alle");

  let reviewTarget = $state<Booking | null>(null);
  let reviewRating = $state(5);
  let reviewComment = $state("");
  let reviewLoading = $state(false);
  let reviewBusy = $state(false);
  let reviewError = $state<string | null>(null);

  let rescheduleTarget = $state<Booking | null>(null);
  let rescheduleSessionId = $state("");
  let rescheduleBusy = $state(false);
  let rescheduleError = $state<string | null>(null);

  let ticketTarget = $state<Booking | null>(null);

  function alternativeSessionsFor(booking: Booking) {
    const course = store.courseById(booking.courseId);
    if (!course) return [];
    return course.sessions.filter(
      (s) => s.id !== booking.sessionId && s.availableSeats >= booking.seatCount,
    );
  }

  function openRescheduleModal(booking: Booking) {
    const alts = alternativeSessionsFor(booking);
    rescheduleTarget = booking;
    rescheduleSessionId = alts[0]?.id ?? "";
    rescheduleError = null;
  }

  async function submitReschedule(e: Event) {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleSessionId || rescheduleBusy) return;
    rescheduleBusy = true;
    rescheduleError = null;
    const res = await store.rescheduleBooking(rescheduleTarget.id, rescheduleSessionId);
    rescheduleBusy = false;
    if (res.ok) {
      rescheduleTarget = null;
    } else {
      rescheduleError = res.error ?? "Umbuchung fehlgeschlagen.";
    }
  }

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

  async function openReviewModal(booking: Booking) {
    reviewTarget = booking;
    reviewRating = 5;
    reviewComment = "";
    reviewError = null;
    reviewLoading = true;
    try {
      const data = await store.fetchCourseReviews(booking.courseId);
      const mine = data.reviews.find((r) => r.isMine);
      if (mine) {
        reviewRating = mine.rating;
        reviewComment = mine.comment;
      }
    } finally {
      reviewLoading = false;
    }
  }

  function closeReviewModal() {
    if (reviewBusy) return;
    reviewTarget = null;
    reviewError = null;
  }

  async function submitReview(e: Event) {
    e.preventDefault();
    if (!reviewTarget || reviewBusy) return;
    reviewBusy = true;
    reviewError = null;
    try {
      await store.submitCourseReview(reviewTarget.courseId, reviewRating, reviewComment);
      reviewTarget = null;
    } catch (err) {
      reviewError = err instanceof Error ? err.message : "Bewertung konnte nicht gespeichert werden.";
    } finally {
      reviewBusy = false;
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
          <div class="footer-actions">
            {#if booking.status === "BESTAETIGT"}
              <button
                type="button"
                class="rate-btn"
                onclick={() => openReviewModal(booking)}
              >
                ★ Bewerten
              </button>
              <button
                type="button"
                class="ics-btn"
                onclick={() => (ticketTarget = booking)}
              >
                QR-Ticket
              </button>
              {#if alternativeSessionsFor(booking).length > 0}
                <button
                  type="button"
                  class="ics-btn"
                  onclick={() => openRescheduleModal(booking)}
                >
                  Umbuchen
                </button>
              {/if}
              <a
                href="{API_BASE}/api/bookings/{encodeURIComponent(booking.id)}/certificate.pdf?token={encodeURIComponent(store.user?.token ?? '')}"
                class="ics-btn"
              >
                Zertifikat (PDF)
              </a>
              <a
                href="{API_BASE}/api/bookings/{encodeURIComponent(booking.id)}/invoice.pdf?token={encodeURIComponent(store.user?.token ?? '')}"
                class="ics-btn"
              >
                Rechnung (PDF)
              </a>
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

{#if ticketTarget}
  <div class="modal-backdrop" onclick={() => (ticketTarget = null)} role="presentation">
    <div
      class="modal"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => {
        if (e.key === "Escape") ticketTarget = null;
      }}
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      style="text-align:center;"
    >
      <h2>QR-Code-Ticket</h2>
      <p class="modal-sub">{ticketTarget.courseTitle}</p>
      <div
        style="background:#fff;padding:14px;border-radius:16px;display:inline-block;border:1px solid var(--border);margin:6px auto 12px;"
      >
        <img
          src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data={encodeURIComponent(ticketTarget.bookingCode)}"
          alt="QR-Code für {ticketTarget.bookingCode}"
          width="200"
          height="200"
          style="display:block;"
        />
      </div>
      <div style="font-size:20px;font-weight:800;color:var(--primary);letter-spacing:0.06em;">
        {ticketTarget.bookingCode}
      </div>
      <p class="modal-sub" style="margin-top:6px;">
        {ticketTarget.participantName} · {ticketTarget.seatCount}
        {ticketTarget.seatCount === 1 ? " Platz" : " Plätze"}<br />
        {ticketTarget.sessionDateLabel}
      </p>
      <div class="modal-actions" style="justify-content:center;">
        <button type="button" class="primary-btn modal-submit" onclick={() => (ticketTarget = null)}>
          Schließen
        </button>
      </div>
    </div>
  </div>
{/if}

{#if rescheduleTarget}
  {@const alts = alternativeSessionsFor(rescheduleTarget)}
  <div
    class="modal-backdrop"
    onclick={() => {
      if (!rescheduleBusy) rescheduleTarget = null;
    }}
    role="presentation"
  >
    <div
      class="modal"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => {
        if (e.key === "Escape" && !rescheduleBusy) rescheduleTarget = null;
      }}
      role="dialog"
      aria-modal="true"
      tabindex="-1"
    >
      <h2>Termin umbuchen</h2>
      <p class="modal-sub">{rescheduleTarget.courseTitle} · {rescheduleTarget.bookingCode}</p>
      <form onsubmit={submitReschedule} class="review-form">
        <label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;">
          Neuen Termin auswählen
          <select
            bind:value={rescheduleSessionId}
            required
            style="padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--bg);color:var(--text);font-size:13px;"
          >
            {#each alts as sess (sess.id)}
              <option value={sess.id}>
                {sess.dateLabel} · {sess.timeLabel} ({sess.availableSeats} frei)
              </option>
            {/each}
          </select>
        </label>
        {#if rescheduleError}
          <div class="review-error">{rescheduleError}</div>
        {/if}
        <div class="modal-actions">
          <button
            type="button"
            class="ics-btn"
            onclick={() => (rescheduleTarget = null)}
            disabled={rescheduleBusy}
          >
            Abbrechen
          </button>
          <button type="submit" class="primary-btn modal-submit" disabled={rescheduleBusy}>
            {rescheduleBusy ? "Buche um…" : "Jetzt umbuchen"}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}

{#if reviewTarget}
  <div class="modal-backdrop" onclick={closeReviewModal} role="presentation">
    <div
      class="modal"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => {
        if (e.key === "Escape") closeReviewModal();
      }}
      role="dialog"
      aria-modal="true"
      tabindex="-1"
    >
      <h2>Kurs bewerten</h2>
      <p class="modal-sub">{reviewTarget.courseTitle}</p>

      {#if reviewLoading}
        <p class="modal-loading">Lade Bewertungsstatus…</p>
      {:else}
        <form onsubmit={submitReview} class="review-form">
          <div class="star-picker">
            {#each [1, 2, 3, 4, 5] as star (star)}
              <button
                type="button"
                class="star-btn"
                class:active={star <= reviewRating}
                onclick={() => (reviewRating = star)}
                aria-label="{star} Sterne"
              >
                ★
              </button>
            {/each}
            <span class="star-label">{reviewRating} / 5 Sterne</span>
          </div>

          <textarea
            rows="3"
            placeholder="Wie hat dir der Kurs gefallen? (optional)"
            bind:value={reviewComment}
          ></textarea>

          {#if reviewError}
            <div class="review-error">{reviewError}</div>
          {/if}

          <div class="modal-actions">
            <button type="button" class="ics-btn" onclick={closeReviewModal} disabled={reviewBusy}>
              Abbrechen
            </button>
            <button type="submit" class="primary-btn modal-submit" disabled={reviewBusy}>
              {reviewBusy ? "Speichere…" : "Bewertung speichern"}
            </button>
          </div>
        </form>
      {/if}
    </div>
  </div>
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
    gap: 10px;
    flex-wrap: wrap;
  }
  .footer-actions {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }
  .rate-btn {
    border: 1px solid var(--primary);
    background: var(--primary-soft);
    color: var(--primary);
    padding: 7px 12px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .rate-btn:hover {
    background: var(--primary);
    color: var(--on-primary);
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
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.52);
    display: grid;
    place-items: center;
    padding: 16px;
    z-index: 60;
  }
  .modal {
    width: 100%;
    max-width: 440px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 22px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
  }
  .modal h2 {
    margin: 0;
    font-size: 18px;
  }
  .modal-sub {
    margin: 4px 0 14px;
    font-size: 13px;
    color: var(--text-muted);
  }
  .modal-loading {
    font-size: 13px;
    color: var(--text-muted);
    margin: 12px 0;
  }
  .review-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .star-picker {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .star-btn {
    border: none;
    background: transparent;
    font-size: 26px;
    line-height: 1;
    color: var(--border);
    cursor: pointer;
    padding: 2px;
  }
  .star-btn.active {
    color: #f59e0b;
  }
  .star-label {
    margin-left: 8px;
    font-size: 13px;
    font-weight: 700;
    color: var(--text-muted);
  }
  .review-form textarea {
    width: 100%;
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 10px 12px;
    font-size: 13px;
    font-family: inherit;
    background: var(--bg);
    color: var(--text);
    resize: vertical;
  }
  .review-error {
    background: var(--error-bg);
    color: var(--error);
    padding: 8px 10px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 600;
  }
  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 4px;
  }
  .modal-submit {
    margin-top: 0;
    padding: 8px 16px;
    font-size: 13px;
  }
</style>
