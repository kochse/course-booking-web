<script lang="ts">
  import { page } from "$app/state";
  import { API_BASE, store } from "$lib/store.svelte";

  interface CourseReview {
    id: string;
    courseId: string;
    authorName: string;
    rating: number;
    comment: string;
    createdAt: string;
    isMine: boolean;
  }

  let courseId = $derived(page.params.id ?? "");
  let course = $derived(store.courseById(courseId));
  let bookmarked = $derived(course ? store.isBookmarked(course.id) : false);

  interface CourseMaterial {
    id: string;
    courseId: string;
    title: string;
    fileName: string;
    contentType: string;
    sizeBytes: number;
    createdAt: string;
  }

  let reviews = $state<CourseReview[]>([]);
  let canReview = $state(false);
  let materials = $state<CourseMaterial[]>([]);
  let canDownloadMaterials = $state(false);
  let myRating = $state(5);
  let myComment = $state("");
  let reviewBusy = $state(false);
  let reviewError = $state<string | null>(null);

  async function loadReviews(id: string) {
    if (!id) return;
    try {
      const headers: Record<string, string> = {};
      if (store.user?.token) headers.Authorization = `Bearer ${store.user.token}`;
      const res = await fetch(`${API_BASE}/api/courses/${encodeURIComponent(id)}/reviews`, { headers });
      if (res.ok) {
        const data = (await res.json()) as { reviews: CourseReview[]; canReview: boolean };
        reviews = data.reviews ?? [];
        canReview = Boolean(data.canReview);
        const mine = reviews.find((r) => r.isMine);
        if (mine) {
          myRating = mine.rating;
          myComment = mine.comment;
        }
      }
      const matRes = await fetch(`${API_BASE}/api/courses/${encodeURIComponent(id)}/materials`, {
        headers,
      });
      if (matRes.ok) {
        const mData = (await matRes.json()) as {
          materials: CourseMaterial[];
          canDownload: boolean;
        };
        materials = mData.materials ?? [];
        canDownloadMaterials = Boolean(mData.canDownload);
      }
    } catch {
      // ignore
    }
  }

  $effect(() => {
    const id = courseId;
    const _tok = store.user?.token;
    if (id) void loadReviews(id);
  });

  async function submitReview(e: SubmitEvent) {
    e.preventDefault();
    if (!course || !store.user?.token) return;
    reviewBusy = true;
    reviewError = null;
    try {
      const res = await fetch(`${API_BASE}/api/courses/${encodeURIComponent(course.id)}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${store.user.token}`,
        },
        body: JSON.stringify({ rating: myRating, comment: myComment }),
      });
      const data = (await res.json()) as { reviews?: CourseReview[]; error?: string };
      if (!res.ok) {
        reviewError = data.error || "Bewertung konnte nicht gespeichert werden.";
      } else {
        reviews = data.reviews ?? [];
        store.showToast("Vielen Dank für deine Bewertung!");
        await store.refresh();
      }
    } catch {
      reviewError = "Netzwerkfehler beim Speichern.";
    } finally {
      reviewBusy = false;
    }
  }

  let selectedSessionId = $state<string>("");
  let showBookingModal = $state<boolean>(false);

  let name = $state<string>("");
  let email = $state<string>("");
  let seatCount = $state<number>(1);
  let notes = $state<string>("");
  let couponInput = $state<string>("");
  let appliedCoupon = $state<{ code: string; discountEur: number } | null>(null);
  let couponError = $state<string | null>(null);
  let couponBusy = $state<boolean>(false);
  let submitting = $state<boolean>(false);
  let formError = $state<string | null>(null);

  let rawTotalEur = $derived((course?.priceEur ?? 0) * seatCount);
  let finalTotalEur = $derived(
    Math.max(0, rawTotalEur - (appliedCoupon?.discountEur ?? 0)),
  );

  $effect(() => {
    if (course && !selectedSessionId) {
      const firstOpen = course.sessions.find((s) => s.availableSeats > 0) ?? course.sessions[0];
      selectedSessionId = firstOpen?.id ?? "";
    }
  });

  let selectedSession = $derived(
    course?.sessions.find((s) => s.id === selectedSessionId) ?? course?.sessions[0]
  );

  function initials(fullName: string): string {
    return fullName
      .split(/\s+/)
      .filter((p) => p && !p.endsWith("."))
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("");
  }

  function openBooking() {
    if (!store.user) {
      store.openAuthModal();
      return;
    }
    name = store.user.name;
    email = store.user.email;
    seatCount = 1;
    notes = "";
    couponInput = "";
    appliedCoupon = null;
    couponError = null;
    formError = null;
    showBookingModal = true;
  }

  async function applyCoupon() {
    if (!couponInput.trim() || !course) return;
    couponBusy = true;
    couponError = null;
    const res = await store.validateCoupon(couponInput.trim(), rawTotalEur);
    couponBusy = false;
    if (!res.ok || !res.code) {
      appliedCoupon = null;
      couponError = res.error ?? "Gutscheincode ungültig.";
    } else {
      appliedCoupon = { code: res.code, discountEur: res.discountEur ?? 0 };
      couponError = null;
    }
  }

  async function submitCheckout(e: SubmitEvent) {
    e.preventDefault();
    if (!course || !selectedSession) return;
    submitting = true;
    formError = null;
    const res = await store.startStripeCheckout({
      courseId: course.id,
      sessionId: selectedSession.id,
      participantName: name,
      participantEmail: email,
      seatCount,
      notes,
      couponCode: appliedCoupon?.code,
    });
    submitting = false;
    if (!res.ok) {
      formError = res.error ?? "Checkout fehlgeschlagen";
    }
  }
</script>

{#if !course}
  <div class="loading-box">
    {#if store.loading}
      Lade Kursdetails…
    {:else}
      <p>Kurs nicht gefunden.</p>
      <a href="/" class="back-link">Zurück zum Katalog</a>
    {/if}
  </div>
{:else}
  <div class="detail-wrap">
    <div
      class="hero"
      style="background: linear-gradient(135deg, {course.accentStartHex}, {course.accentEndHex});"
    >
      <div class="hero-top">
        <a href="/" class="circle-btn">← Zurück</a>
        <button
          type="button"
          class="circle-btn"
          onclick={() => store.toggleBookmark(course.id)}
        >
          {bookmarked ? "★ Gemerkt" : "☆ Merken"}
        </button>
      </div>

      <div class="pills">
        <span>{course.category}</span>
        <span>{course.level}</span>
        <span>{course.format}</span>
      </div>

      <h1>{course.title}</h1>
      <p class="hero-sub">{course.subtitle}</p>
      <div class="hero-meta">
        <span>★ {course.rating.toFixed(1)} ({course.reviewCount} Bewertungen)</span>
        <span>&middot;</span>
        <span>{course.durationLabel}</span>
      </div>
    </div>

    <div class="detail-grid">
      <div class="left-col">
        <div class="instructor-card">
          <div class="avatar">{initials(course.instructorName)}</div>
          <div>
            <small>Kursleitung</small>
            <strong>{course.instructorName}</strong>
            <span>{course.instructorTitle}</span>
          </div>
        </div>

        <section class="card-section">
          <h2>Über diesen Kurs</h2>
          <p>{course.description}</p>

          <h3>Das erwartet dich</h3>
          <ul class="highlights">
            <li>✓ Live synchronisiert mit dem KursWelt Cloudflare-Backend</li>
            <li>✓ Praxisnahe Übungen &amp; persönliches Feedback</li>
            <li>✓ Inklusive Kursunterlagen &amp; Teilnahmezertifikat</li>
          </ul>
        </section>

        {#if materials.length > 0}
          <section class="card-section">
            <h2>Kursunterlagen ({materials.length})</h2>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
              {#each materials as mat (mat.id)}
                <div
                  style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--border);border-radius:12px;background:var(--bg);"
                >
                  <div>
                    <strong style="display:block;font-size:14px;">{mat.title}</strong>
                    <small style="color:var(--text-muted);font-size:12px;">
                      {mat.fileName} &middot; {(mat.sizeBytes / 1024).toFixed(1)} KB
                    </small>
                  </div>
                  {#if canDownloadMaterials}
                    <a
                      href="{API_BASE}/api/courses/{encodeURIComponent(course.id)}/materials/{encodeURIComponent(mat.id)}/download?token={encodeURIComponent(store.user?.token ?? '')}"
                      style="padding:7px 12px;border-radius:10px;background:var(--primary);color:var(--on-primary);font-size:12px;font-weight:700;text-decoration:none;"
                    >
                      Download
                    </a>
                  {:else}
                    <span
                      style="font-size:11px;font-weight:700;color:var(--text-muted);padding:5px 10px;border-radius:8px;background:var(--surface-variant);"
                    >
                      Nach Buchung verfügbar
                    </span>
                  {/if}
                </div>
              {/each}
            </div>
          </section>
        {/if}

        <section class="card-section">
          <h2>Teilnehmer-Bewertungen ({reviews.length})</h2>

          {#if canReview}
            <form onsubmit={submitReview} class="review-form">
              <div class="star-picker">
                {#each [1, 2, 3, 4, 5] as star (star)}
                  <button
                    type="button"
                    class="star-btn"
                    class:active={star <= myRating}
                    onclick={() => (myRating = star)}
                    aria-label="{star} Sterne"
                  >
                    ★
                  </button>
                {/each}
                <span class="star-label">{myRating} / 5 Sterne</span>
              </div>
              <textarea
                rows="2"
                placeholder="Wie hat dir der Kurs gefallen? (optional)"
                bind:value={myComment}
              ></textarea>
              {#if reviewError}
                <div class="review-error">{reviewError}</div>
              {/if}
              <button type="submit" class="review-submit" disabled={reviewBusy}>
                {reviewBusy ? "Speichere…" : "Bewertung speichern"}
              </button>
            </form>
          {:else}
            <p class="review-hint">
              Bewertungen sind nach Abschluss deiner Teilnahme am Kurs möglich.
            </p>
          {/if}

          {#if reviews.length === 0}
            <p class="review-empty">Noch keine schriftlichen Bewertungen vorhanden.</p>
          {:else}
            <div class="reviews-list">
              {#each reviews as rev (rev.id)}
                <div class="review-item">
                  <div class="review-top">
                    <strong>{rev.authorName}</strong>
                    <span class="review-stars">{"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}</span>
                  </div>
                  {#if rev.comment}
                    <p class="review-text">{rev.comment}</p>
                  {/if}
                  <small class="review-date">Verifizierte Buchung · {rev.createdAt.slice(0, 10)}</small>
                </div>
              {/each}
            </div>
          {/if}
        </section>
      </div>

      <div class="right-col">
        <section class="card-section">
          {#if !store.user}
            <div class="login-notice">
              <strong>Login zum Buchen erforderlich</strong>
              <p>Melde dich an (Google, Benutzername &amp; Passwort oder Passkey), um einen Kursplatz mit Stripe zu buchen.</p>
            </div>
          {/if}

          <h2>Termin auswählen</h2>
          <div class="sessions">
            {#each course.sessions as sess (sess.id)}
              {@const soldOut = sess.availableSeats === 0}
              <div class="session-wrap">
                <button
                  type="button"
                  class="session-card"
                  class:selected={selectedSession?.id === sess.id && !soldOut}
                  disabled={soldOut}
                  onclick={() => (selectedSessionId = sess.id)}
                >
                  <div class="session-top">
                    <strong>{selectedSession?.id === sess.id && !soldOut ? "● " : "○ "}{sess.dateLabel}</strong>
                    <span
                      class="seat-pill"
                      class:sold-out={soldOut}
                      class:low={!soldOut && sess.availableSeats <= 3}
                    >
                      {soldOut ? "Ausgebucht" : `${sess.availableSeats} frei`}
                    </span>
                  </div>
                  <small>{sess.timeLabel} &middot; {sess.location}</small>
                </button>
                {#if soldOut}
                  <button
                    type="button"
                    class="waitlist-btn"
                    onclick={() => store.joinWaitlist(course.id, sess.id)}
                  >
                    Auf Warteliste setzen (Mail bei freiem Platz)
                  </button>
                {/if}
              </div>
            {/each}
          </div>

          <div class="cta-box">
            <div>
              <strong class="price">{course.priceEur} €</strong>
              <small>pro Person · inkl. MwSt.</small>
            </div>
            <button
              type="button"
              class="cta-btn"
              disabled={!selectedSession || selectedSession.availableSeats === 0}
              onclick={openBooking}
            >
              {#if !selectedSession || selectedSession.availableSeats === 0}
                Ausgebucht
              {:else if !store.user}
                Anmelden
              {:else}
                Platz buchen
              {/if}
            </button>
          </div>
        </section>
      </div>
    </div>
  </div>

  {#if showBookingModal && selectedSession}
    <div class="modal-backdrop" onclick={() => (showBookingModal = false)} role="presentation">
      <div class="modal" onclick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <h2>Kursplatz buchen</h2>
        <div class="summary">
          <strong>{course.title}</strong>
          <small>{selectedSession.dateLabel} · {selectedSession.timeLabel}</small>
          <small>{selectedSession.location}</small>
        </div>

        <form onsubmit={submitCheckout} class="form">
          <label>
            Vollständiger Name
            <input type="text" bind:value={name} required />
          </label>
          <label>
            E-Mail-Adresse
            <input type="email" bind:value={email} required />
          </label>

          <div class="stepper-row">
            <div>
              <strong>Anzahl Plätze</strong>
              <small>Noch {selectedSession.availableSeats} frei</small>
            </div>
            <div class="stepper">
              <button
                type="button"
                disabled={seatCount <= 1}
                onclick={() => (seatCount = Math.max(1, seatCount - 1))}
              >
                −
              </button>
              <span>{seatCount}</span>
              <button
                type="button"
                disabled={seatCount >= selectedSession.availableSeats}
                onclick={() => (seatCount = Math.min(selectedSession.availableSeats, seatCount + 1))}
              >
                +
              </button>
            </div>
          </div>

          <label>
            Notiz an die Kursleitung (optional)
            <input type="text" bind:value={notes} placeholder="Optionale Nachricht" />
          </label>

          <label>
            Gutscheincode (optional)
            <div style="display:flex;gap:8px;">
              <input
                type="text"
                bind:value={couponInput}
                placeholder="z. B. EARLYBIRD20"
                style="flex:1;text-transform:uppercase;"
              />
              <button
                type="button"
                onclick={applyCoupon}
                disabled={couponBusy || !couponInput.trim()}
                style="padding:0 14px;border-radius:10px;border:1px solid var(--border);background:var(--surface-variant);color:var(--text);font-weight:700;cursor:pointer;"
              >
                {couponBusy ? "…" : "Einlösen"}
              </button>
            </div>
            {#if couponError}
              <small style="color:var(--error);font-weight:600;">{couponError}</small>
            {:else if appliedCoupon}
              <small style="color:var(--success);font-weight:700;">
                ✓ Gutschein {appliedCoupon.code} aktiv (−{appliedCoupon.discountEur} €)
              </small>
            {/if}
          </label>

          {#if formError}
            <div class="error-box">{formError}</div>
          {/if}

          <div class="total-row">
            <span>Gesamtbetrag</span>
            <strong>{finalTotalEur} €</strong>
          </div>

          <button type="submit" class="stripe-btn" disabled={submitting}>
            {submitting
              ? "Wird verarbeitet…"
              : finalTotalEur === 0
                ? "Kostenlos per Gutschein buchen (0 €)"
                : `Mit Stripe bezahlen (${finalTotalEur} €)`}
          </button>
        </form>
      </div>
    </div>
  {/if}
{/if}

<style>
  .loading-box {
    text-align: center;
    padding: 64px 16px;
    color: var(--text-muted);
  }
  .back-link {
    color: var(--primary);
    font-weight: 700;
  }
  .detail-wrap {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .hero {
    border-radius: 24px;
    padding: 22px;
    color: #fff;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .hero-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .circle-btn {
    background: rgba(0, 0, 0, 0.28);
    color: #fff;
    border: none;
    padding: 8px 14px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .pills {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .pills span {
    background: rgba(255, 255, 255, 0.24);
    padding: 4px 10px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
  }
  .hero h1 {
    margin: 0;
    font-size: 28px;
    font-weight: 800;
    line-height: 1.2;
  }
  .hero-sub {
    margin: 0;
    opacity: 0.92;
    font-size: 15px;
  }
  .hero-meta {
    display: flex;
    gap: 10px;
    font-size: 13px;
    font-weight: 600;
  }
  .detail-grid {
    display: grid;
    grid-template-columns: 1.25fr 1fr;
    gap: 20px;
  }
  @media (max-width: 820px) {
    .detail-grid {
      grid-template-columns: 1fr;
    }
  }
  .left-col,
  .right-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .instructor-card,
  .card-section {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 20px;
  }
  .instructor-card {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .avatar {
    width: 48px;
    height: 48px;
    border-radius: 999px;
    background: var(--primary-soft);
    color: var(--primary);
    font-weight: 800;
    display: grid;
    place-items: center;
  }
  .instructor-card small,
  .instructor-card span {
    display: block;
    font-size: 12px;
    color: var(--text-muted);
  }
  .instructor-card strong {
    display: block;
    font-size: 15px;
  }
  .card-section h2 {
    margin: 0 0 10px;
    font-size: 18px;
  }
  .card-section h3 {
    margin: 18px 0 8px;
    font-size: 16px;
  }
  .card-section p {
    margin: 0;
    font-size: 14px;
    line-height: 1.55;
    color: var(--text-muted);
  }
  .highlights {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 14px;
  }
  .login-notice {
    background: var(--warning-bg);
    color: var(--warning);
    padding: 12px 14px;
    border-radius: 14px;
    margin-bottom: 14px;
  }
  .login-notice p {
    margin: 4px 0 0;
    color: inherit;
    font-size: 13px;
  }
  .sessions {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 18px;
  }
  .session-card {
    text-align: left;
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: 14px;
    padding: 12px 14px;
    cursor: pointer;
    color: var(--text);
  }
  .session-card.selected {
    border-color: var(--primary);
    background: var(--primary-soft);
  }
  .session-card:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .session-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
  }
  .session-card small {
    color: var(--text-muted);
    font-size: 12px;
  }
  .seat-pill {
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 8px;
    background: var(--success-bg);
    color: var(--success);
  }
  .seat-pill.low {
    background: var(--warning-bg);
    color: var(--warning);
  }
  .seat-pill.sold-out {
    background: var(--error-bg);
    color: var(--error);
  }
  .cta-box {
    border-top: 1px solid var(--border);
    padding-top: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .price {
    display: block;
    font-size: 24px;
    font-weight: 800;
  }
  .cta-box small {
    font-size: 11px;
    color: var(--text-muted);
  }
  .cta-btn {
    background: var(--primary);
    color: var(--on-primary);
    border: none;
    padding: 13px 20px;
    border-radius: 14px;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
  }
  .cta-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.55);
    display: grid;
    place-items: center;
    padding: 16px;
    z-index: 50;
  }
  .modal {
    background: var(--surface);
    border-radius: 24px;
    padding: 24px;
    width: 100%;
    max-width: 460px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .modal h2 {
    margin: 0;
    font-size: 20px;
  }
  .summary {
    background: var(--surface-variant);
    padding: 12px 14px;
    border-radius: 14px;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .summary small {
    color: var(--text-muted);
    font-size: 12px;
  }
  .form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .form label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-muted);
  }
  .form input {
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 14px;
  }
  .stepper-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .stepper-row small {
    display: block;
    color: var(--text-muted);
    font-size: 12px;
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .stepper button {
    width: 34px;
    height: 34px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface-variant);
    color: var(--text);
    font-size: 18px;
    font-weight: 700;
    cursor: pointer;
  }
  .stepper span {
    font-weight: 800;
    font-size: 16px;
  }
  .error-box {
    background: var(--error-bg);
    color: var(--error);
    padding: 10px 12px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 600;
  }
  .total-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid var(--border);
    padding-top: 12px;
    font-size: 15px;
    font-weight: 600;
  }
  .total-row strong {
    font-size: 22px;
    color: var(--primary);
  }
  .stripe-btn {
    width: 100%;
    padding: 13px;
    border: none;
    border-radius: 14px;
    background: var(--stripe);
    color: #fff;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
  }
  .stripe-btn:hover {
    background: var(--stripe-hover);
  }
  .stripe-btn:disabled {
    opacity: 0.6;
  }
  .session-wrap {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .waitlist-btn {
    width: 100%;
    padding: 9px 12px;
    border-radius: 12px;
    border: 1px dashed var(--primary);
    background: var(--primary-soft);
    color: var(--primary);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .review-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px;
    border-radius: 14px;
    background: var(--surface-variant);
    margin-bottom: 14px;
  }
  .star-picker {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .star-btn {
    border: none;
    background: transparent;
    font-size: 24px;
    color: #cbd5e1;
    cursor: pointer;
    padding: 0 2px;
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
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-family: inherit;
    font-size: 13px;
  }
  .review-submit {
    align-self: flex-start;
    background: var(--primary);
    color: var(--on-primary);
    border: none;
    padding: 8px 16px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }
  .review-error {
    color: var(--error);
    font-size: 12px;
    font-weight: 600;
  }
  .review-hint,
  .review-empty {
    font-size: 13px;
    color: var(--text-muted);
    margin: 0 0 12px;
  }
  .reviews-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .review-item {
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--surface-variant);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .review-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .review-stars {
    color: #f59e0b;
    font-size: 14px;
  }
  .review-text {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--text);
  }
  .review-date {
    font-size: 11px;
    color: var(--text-muted);
  }
</style>
