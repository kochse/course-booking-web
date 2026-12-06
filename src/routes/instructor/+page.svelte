<script lang="ts">
  import { onMount } from "svelte";
  import { API_BASE, type Booking, type Course, store } from "$lib/store.svelte";

  interface InstructorReview {
    id: string;
    courseId: string;
    courseTitle: string;
    authorName: string;
    authorEmail: string;
    rating: number;
    comment: string;
    createdAt: string;
  }

  interface CourseMaterial {
    id: string;
    courseId: string;
    title: string;
    fileName: string;
    sizeBytes: number;
    createdAt: string;
  }

  type Tab = "courses" | "attendees" | "reviews";
  let activeTab = $state<Tab>("courses");
  let loading = $state(true);
  let errorMsg = $state<string | null>(null);

  let courses = $state<Course[]>([]);
  let bookings = $state<(Booking & { checkedInAt?: string | null })[]>([]);
  let reviews = $state<InstructorReview[]>([]);

  let checkInCode = $state("");
  let checkInBusy = $state(false);

  let materialsCourse = $state<Course | null>(null);
  let materials = $state<CourseMaterial[]>([]);
  let materialTitle = $state("");
  let materialFile = $state<File | null>(null);
  let materialBusy = $state(false);

  let checkedInCount = $derived(bookings.filter((b) => Boolean(b.checkedInAt)).length);

  async function loadDashboard() {
    if (!store.user?.token) {
      loading = false;
      return;
    }
    loading = true;
    errorMsg = null;
    try {
      const res = await fetch(`${API_BASE}/api/instructor/dashboard`, {
        headers: { Authorization: `Bearer ${store.user.token}` },
      });
      const data = (await res.json().catch(() => ({}))) as {
        courses?: Course[];
        bookings?: (Booking & { checkedInAt?: string | null })[];
        reviews?: InstructorReview[];
        error?: string;
      };
      if (!res.ok) {
        errorMsg = data.error || "Kein Zugriff auf das Dozenten-Portal.";
        courses = [];
        bookings = [];
        reviews = [];
      } else {
        courses = data.courses ?? [];
        bookings = data.bookings ?? [];
        reviews = data.reviews ?? [];
      }
    } catch {
      errorMsg = "Netzwerkfehler beim Laden des Dozenten-Portals.";
    } finally {
      loading = false;
    }
  }

  onMount(() => {
    void loadDashboard();
  });

  $effect(() => {
    if (store.user?.token) {
      void loadDashboard();
    }
  });

  async function doCheckIn(idOrCode: string, checkedIn = true) {
    if (!store.user?.token || !idOrCode.trim()) return;
    checkInBusy = true;
    try {
      const res = await fetch(
        `${API_BASE}/api/instructor/bookings/${encodeURIComponent(idOrCode.trim())}/checkin`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${store.user.token}`,
          },
          body: JSON.stringify({ checkedIn }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        booking?: Booking & { checkedInAt?: string | null };
        error?: string;
      };
      if (!res.ok || !data.booking) {
        store.showToast(data.error || "Check-in fehlgeschlagen.");
        return;
      }
      bookings = bookings.map((b) => (b.id === data.booking!.id ? data.booking! : b));
      checkInCode = "";
      store.showToast(
        checkedIn
          ? `Ticket ${data.booking.bookingCode} (${data.booking.participantName}) eingecheckt!`
          : `Check-in fuer ${data.booking.bookingCode} entfernt`,
      );
    } finally {
      checkInBusy = false;
    }
  }

  function exportCourseCsv(course: Course) {
    const filtered = bookings.filter((b) => b.courseId === course.id);
    if (filtered.length === 0) {
      store.showToast(`Noch keine Teilnehmenden fuer "${course.title}".`);
      return;
    }
    const header = ["Buchungscode", "Termin", "Teilnehmer", "E-Mail", "Plaetze", "Check-in"];
    const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filtered.map((b) =>
      [
        b.bookingCode,
        b.sessionDateLabel,
        b.participantName,
        b.participantEmail,
        b.seatCount,
        b.checkedInAt ? "Eingecheckt" : "Offen",
      ]
        .map(esc)
        .join(";"),
    );
    const csv = "\uFEFF" + [header.map(esc).join(";"), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kurswelt-teilnehmer-${course.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    store.showToast(`CSV fuer "${course.title}" (${filtered.length}) exportiert`);
  }

  async function openMaterials(course: Course) {
    materialsCourse = course;
    materialTitle = "";
    materialFile = null;
    if (!store.user?.token) return;
    const res = await fetch(`${API_BASE}/api/courses/${encodeURIComponent(course.id)}/materials`, {
      headers: { Authorization: `Bearer ${store.user.token}` },
    });
    if (res.ok) {
      const data = (await res.json()) as { materials: CourseMaterial[] };
      materials = data.materials ?? [];
    }
  }

  async function uploadMaterial(e: SubmitEvent) {
    e.preventDefault();
    if (!materialsCourse || !materialFile || !store.user?.token || materialBusy) return;
    materialBusy = true;
    try {
      const fd = new FormData();
      fd.append("file", materialFile);
      if (materialTitle.trim()) fd.append("title", materialTitle.trim());
      const res = await fetch(
        `${API_BASE}/api/admin/courses/${encodeURIComponent(materialsCourse.id)}/materials`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${store.user.token}` },
          body: fd,
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        material?: CourseMaterial;
        error?: string;
      };
      if (!res.ok || !data.material) {
        store.showToast(data.error || "Upload fehlgeschlagen.");
        return;
      }
      materials = [data.material, ...materials];
      materialTitle = "";
      materialFile = null;
      store.showToast(`Unterlage "${data.material.title}" hochgeladen!`);
    } finally {
      materialBusy = false;
    }
  }

  async function deleteMaterial(courseId: string, materialId: string) {
    if (!store.user?.token) return;
    const res = await fetch(
      `${API_BASE}/api/admin/courses/${encodeURIComponent(courseId)}/materials/${encodeURIComponent(materialId)}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${store.user.token}` },
      },
    );
    if (res.ok) {
      materials = materials.filter((m) => m.id !== materialId);
      store.showToast("Kursunterlage gelöscht");
    }
  }
</script>

<section class="header">
  <h1>Dozenten-Portal</h1>
  <p>Verwalte deine Kurse, Teilnehmerlisten, Check-ins und Kursunterlagen (Cloudflare R2)</p>
</section>

{#if !store.user}
  <div class="empty">
    <h3>Anmeldung erforderlich</h3>
    <p>Melde dich mit deiner Dozenten-E-Mail an, um deine Kurse und Teilnehmenden zu verwalten.</p>
    <button type="button" class="primary-btn" onclick={() => store.openAuthModal()}>Anmelden</button>
  </div>
{:else if loading}
  <div class="empty">Lade Dozenten-Portal…</div>
{:else if errorMsg}
  <div class="empty">
    <h3>Kein Dozenten-Zugriff</h3>
    <p>{errorMsg}</p>
  </div>
{:else}
  <div class="kpis">
    <div class="kpi">
      <span>Meine Kurse</span>
      <strong>{courses.length}</strong>
    </div>
    <div class="kpi">
      <span>Aktive Buchungen</span>
      <strong>{bookings.length}</strong>
    </div>
    <div class="kpi">
      <span>Eingecheckt</span>
      <strong style="color:var(--success);">{checkedInCount}</strong>
    </div>
    <div class="kpi">
      <span>Bewertungen</span>
      <strong>{reviews.length}</strong>
    </div>
  </div>

  <form
    onsubmit={(e) => {
      e.preventDefault();
      void doCheckIn(checkInCode, true);
    }}
    class="checkin-bar"
  >
    <input
      type="text"
      bind:value={checkInCode}
      placeholder="Ticket-Code einchecken (z. B. KW-7197) – oder mobil per QR-Scanner in der App"
    />
    <button type="submit" class="primary-btn small" disabled={checkInBusy || !checkInCode.trim()}>
      {checkInBusy ? "Prüfe…" : "✓ Einchecken"}
    </button>
  </form>

  <div class="tabs">
    <button type="button" class:active={activeTab === "courses"} onclick={() => (activeTab = "courses")}>
      Meine Kurse ({courses.length})
    </button>
    <button
      type="button"
      class:active={activeTab === "attendees"}
      onclick={() => (activeTab = "attendees")}
    >
      Teilnehmende ({bookings.length})
    </button>
    <button type="button" class:active={activeTab === "reviews"} onclick={() => (activeTab = "reviews")}>
      Bewertungen ({reviews.length})
    </button>
  </div>

  {#if activeTab === "courses"}
    <div class="grid">
      {#each courses as c (c.id)}
        {@const count = bookings.filter((b) => b.courseId === c.id).length}
        <article class="card">
          <div class="top">
            <span class="pill">{c.category} · {c.format}</span>
            <strong class="code">{c.priceEur} €</strong>
          </div>
          <h3>{c.title}</h3>
          <p class="meta">{c.subtitle}</p>
          <div class="sessions">
            {#each c.sessions as s (s.id)}
              <div class="sess-row">
                <span>{s.dateLabel} · {s.timeLabel}</span>
                <strong>{s.availableSeats}/{s.totalSeats} frei</strong>
              </div>
            {/each}
          </div>
          <div class="actions">
            <button type="button" class="sec-btn" onclick={() => exportCourseCsv(c)}>
              Teilnehmer CSV ({count})
            </button>
            <button type="button" class="sec-btn" onclick={() => openMaterials(c)}>
              Unterlagen (R2)
            </button>
          </div>
        </article>
      {/each}
    </div>
  {:else if activeTab === "attendees"}
    {#if bookings.length === 0}
      <div class="empty">Aktuell keine aktiven Buchungen für deine Kurse.</div>
    {:else}
      <div class="grid">
        {#each bookings as b (b.id)}
          <article class="card">
            <div class="top">
              <span class="pill" class:checked={Boolean(b.checkedInAt)}>
                {b.checkedInAt ? "✓ Eingecheckt" : "Offen"}
              </span>
              <strong class="code">{b.bookingCode}</strong>
            </div>
            <h3>{b.courseTitle}</h3>
            <p class="meta">{b.sessionDateLabel}</p>
            <p class="meta">
              <strong>{b.participantName}</strong> ({b.participantEmail}) · {b.seatCount}
              {b.seatCount === 1 ? " Platz" : " Plätze"}
            </p>
            <div class="actions">
              <button
                type="button"
                class={b.checkedInAt ? "sec-btn" : "primary-btn small"}
                onclick={() => doCheckIn(b.id, !b.checkedInAt)}
              >
                {b.checkedInAt ? "Check-in entfernen" : "✓ Einchecken"}
              </button>
            </div>
          </article>
        {/each}
      </div>
    {/if}
  {:else}
    {#if reviews.length === 0}
      <div class="empty">Noch keine Bewertungen für deine Kurse vorhanden.</div>
    {:else}
      <div class="grid">
        {#each reviews as r (r.id)}
          <article class="card">
            <div class="top">
              <span class="pill">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)} ({r.rating}/5)</span>
              <small class="meta">{r.createdAt.slice(0, 10)}</small>
            </div>
            <h3>{r.courseTitle}</h3>
            <p class="meta">{r.authorName} ({r.authorEmail})</p>
            {#if r.comment}
              <p class="comment">{r.comment}</p>
            {/if}
          </article>
        {/each}
      </div>
    {/if}
  {/if}
{/if}

{#if materialsCourse}
  <div class="modal-backdrop" onclick={() => (materialsCourse = null)} role="presentation">
    <div
      class="modal"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => {
        if (e.key === "Escape") materialsCourse = null;
      }}
      role="dialog"
      aria-modal="true"
      tabindex="-1"
    >
      <h2>Kursunterlagen (R2)</h2>
      <p class="meta">{materialsCourse.title}</p>
      <form onsubmit={uploadMaterial} class="upload-form">
        <input type="text" bind:value={materialTitle} placeholder="Titel (optional)" />
        <input
          type="file"
          required
          onchange={(e) => {
            const target = e.currentTarget as HTMLInputElement;
            materialFile = target.files?.[0] ?? null;
          }}
        />
        <button type="submit" class="primary-btn small" disabled={materialBusy || !materialFile}>
          {materialBusy ? "Lade hoch…" : "In R2 hochladen"}
        </button>
      </form>

      {#if materials.length === 0}
        <p class="meta">Noch keine Unterlagen hochgeladen.</p>
      {:else}
        <div class="mat-list">
          {#each materials as m (m.id)}
            <div class="sess-row">
              <div>
                <strong>{m.title}</strong>
                <div class="meta">{m.fileName} · {(m.sizeBytes / 1024).toFixed(1)} KB</div>
              </div>
              <button
                type="button"
                class="del-btn"
                onclick={() => deleteMaterial(materialsCourse!.id, m.id)}
              >
                Löschen
              </button>
            </div>
          {/each}
        </div>
      {/if}

      <div style="display:flex;justify-content:flex-end;margin-top:14px;">
        <button type="button" class="sec-btn" onclick={() => (materialsCourse = null)}>Schließen</button>
      </div>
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
    margin: 4px 0 18px;
    color: var(--text-muted);
    font-size: 14px;
  }
  .kpis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }
  .kpi {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .kpi span {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .kpi strong {
    font-size: 24px;
    font-weight: 800;
  }
  .checkin-bar {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .checkin-bar input {
    flex: 1;
    min-width: 220px;
    padding: 10px 14px;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 13px;
  }
  .tabs {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 16px;
    border-bottom: 1px solid var(--border);
    padding-bottom: 10px;
  }
  .tabs button {
    border: none;
    background: transparent;
    padding: 8px 14px;
    border-radius: 10px;
    font-weight: 700;
    font-size: 13px;
    color: var(--text-muted);
    cursor: pointer;
  }
  .tabs button.active {
    background: var(--primary-soft);
    color: var(--primary);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 14px;
  }
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .card h3 {
    margin: 0;
    font-size: 16px;
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .pill {
    font-size: 11px;
    font-weight: 700;
    padding: 4px 9px;
    border-radius: 8px;
    background: var(--surface-variant);
    color: var(--text-muted);
  }
  .pill.checked {
    background: var(--success-bg);
    color: var(--success);
  }
  .code {
    color: var(--primary);
    font-size: 13px;
  }
  .meta {
    margin: 0;
    font-size: 12px;
    color: var(--text-muted);
  }
  .comment {
    margin: 4px 0 0;
    font-size: 13px;
    background: var(--bg);
    padding: 8px 10px;
    border-radius: 10px;
  }
  .sessions,
  .mat-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .sess-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    padding: 7px 10px;
    border-radius: 10px;
    background: var(--bg);
  }
  .actions {
    margin-top: auto;
    padding-top: 8px;
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .primary-btn {
    background: var(--primary);
    color: var(--on-primary);
    border: none;
    padding: 10px 16px;
    border-radius: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .primary-btn.small {
    padding: 8px 14px;
    font-size: 12px;
  }
  .sec-btn {
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--text);
    padding: 7px 12px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .del-btn {
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--error);
    padding: 5px 10px;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
  }
  .empty {
    background: var(--surface);
    border: 1px dashed var(--border);
    border-radius: 18px;
    padding: 40px 20px;
    text-align: center;
    color: var(--text-muted);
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
    max-width: 460px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 20px;
  }
  .modal h2 {
    margin: 0 0 4px;
    font-size: 18px;
  }
  .upload-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 12px 0 16px;
  }
  .upload-form input[type="text"] {
    padding: 9px 12px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--text);
  }
</style>
