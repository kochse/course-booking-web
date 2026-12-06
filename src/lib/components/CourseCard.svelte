<script lang="ts">
  import { store, type Course } from "$lib/store.svelte";

  let { course }: { course: Course } = $props();

  let totalAvailable = $derived(
    course.sessions.reduce((sum, s) => sum + s.availableSeats, 0)
  );
  let nextSession = $derived(
    course.sessions.find((s) => s.availableSeats > 0) ?? course.sessions[0]
  );
  let bookmarked = $derived(store.isBookmarked(course.id));

  function onBookmarkClick(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    store.toggleBookmark(course.id);
  }
</script>

<a href="/course/{course.id}" class="card">
  <div
    class="banner"
    style="background: linear-gradient(135deg, {course.accentStartHex}, {course.accentEndHex});"
  >
    <div class="banner-top">
      <div class="pills">
        <span class="banner-pill">{course.category}</span>
        <span class="banner-pill">{course.format}</span>
      </div>
      <button
        type="button"
        class="bm-btn"
        onclick={onBookmarkClick}
        aria-label={bookmarked ? "Aus Merkliste entfernen" : "Auf Merkliste setzen"}
      >
        {#if bookmarked}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
          </svg>
        {:else}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        {/if}
      </button>
    </div>

    <div class="banner-bottom">
      <span class="rating-pill">
        <span class="star">★</span>
        {course.rating.toFixed(1)} ({course.reviewCount})
      </span>
      <span class="price-pill">{course.priceEur} €</span>
    </div>
  </div>

  <div class="body">
    <h3>{course.title}</h3>
    <p class="subtitle">{course.subtitle}</p>
    <p class="meta">{course.instructorName} &middot; {course.durationLabel}</p>

    <div class="footer">
      <span class="date">{nextSession ? nextSession.dateLabel : "Termin folgt"}</span>
      <span
        class="avail"
        class:sold-out={totalAvailable === 0}
        class:low={totalAvailable > 0 && totalAvailable <= 3}
      >
        {#if totalAvailable === 0}
          Ausgebucht
        {:else if totalAvailable <= 3}
          Nur noch {totalAvailable} frei
        {:else}
          {totalAvailable} Plätze frei
        {/if}
      </span>
    </div>
  </div>
</a>

<style>
  .card {
    display: flex;
    flex-direction: column;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 20px;
    overflow: hidden;
    transition: transform 0.16s ease, box-shadow 0.16s ease;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
  }
  .card:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.1);
  }
  .banner {
    height: 118px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .banner-top,
  .banner-bottom {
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
  .banner-pill {
    background: rgba(255, 255, 255, 0.24);
    color: #fff;
    font-size: 11px;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 8px;
  }
  .bm-btn {
    width: 34px;
    height: 34px;
    border-radius: 999px;
    border: none;
    background: rgba(0, 0, 0, 0.28);
    color: #fff;
    display: grid;
    place-items: center;
    cursor: pointer;
  }
  .bm-btn:hover {
    background: rgba(0, 0, 0, 0.44);
  }
  .rating-pill {
    background: rgba(0, 0, 0, 0.35);
    color: #fff;
    padding: 4px 8px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
  }
  .star {
    color: #f59e0b;
    margin-right: 3px;
  }
  .price-pill {
    background: #fff;
    color: #0f172a;
    padding: 4px 10px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 800;
  }
  .body {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
  }
  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.3;
  }
  .subtitle {
    margin: 0;
    font-size: 13px;
    color: var(--text-muted);
    line-height: 1.4;
  }
  .meta {
    margin: 0;
    font-size: 12px;
    color: var(--text-muted);
    font-weight: 500;
  }
  .footer {
    margin-top: auto;
    padding-top: 6px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .date {
    font-size: 12px;
    color: var(--text-muted);
    font-weight: 500;
  }
  .avail {
    font-size: 11px;
    font-weight: 700;
    padding: 4px 8px;
    border-radius: 8px;
    background: var(--success-bg);
    color: var(--success);
    white-space: nowrap;
  }
  .avail.low {
    background: var(--warning-bg);
    color: var(--warning);
  }
  .avail.sold-out {
    background: var(--error-bg);
    color: var(--error);
  }
</style>
