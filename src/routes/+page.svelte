<script lang="ts">
  import AiAdvisorModal from "$lib/components/AiAdvisorModal.svelte";
  import CourseCard from "$lib/components/CourseCard.svelte";
  import { CATEGORIES, FORMATS, store } from "$lib/store.svelte";

  let showAiAdvisor = $state(false);
</script>

<section class="hero">
  <div>
    <h1>Entdecke praxisnahe Workshops &amp; Live-Kurse</h1>
    <p>Buche deinen nächsten Kursplatz direkt online und bezahle sicher mit Stripe.</p>
  </div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
    <button
      type="button"
      class="login-banner-btn"
      style="background:linear-gradient(135deg,#1d4ed8,#7c3aed);"
      onclick={() => (showAiAdvisor = true)}
    >
      ✨ KI-Kursberater
    </button>
    {#if !store.user}
      <button type="button" class="login-banner-btn" onclick={() => store.openAuthModal()}>
        Anmelden (Google · Passwort · Passkey)
      </button>
    {/if}
  </div>
</section>

<AiAdvisorModal bind:open={showAiAdvisor} />

{#if store.syncError}
  <div class="error-banner">
    <span>{store.syncError}</span>
    <button type="button" onclick={() => store.refresh()}>Erneut laden</button>
  </div>
{/if}

<section class="filters">
  <div class="search-wrap">
    <input
      type="search"
      placeholder="Kurse oder Themen suchen…"
      bind:value={store.searchQuery}
    />
    {#if store.searchQuery}
      <button type="button" class="clear-x" onclick={() => (store.searchQuery = "")}>✕</button>
    {/if}
  </div>

  <div class="chip-row">
    {#each CATEGORIES as cat}
      <button
        type="button"
        class="chip"
        class:selected={store.selectedCategory === cat}
        onclick={() => (store.selectedCategory = cat)}
      >
        {#if store.selectedCategory === cat}✓ {/if}{cat}
      </button>
    {/each}
  </div>

  <div class="chip-row">
    <button
      type="button"
      class="chip"
      class:selected={store.onlyAvailable}
      onclick={() => (store.onlyAvailable = !store.onlyAvailable)}
    >
      {#if store.onlyAvailable}✓ {/if}Nur freie Plätze
    </button>
    {#each FORMATS as fmt}
      <button
        type="button"
        class="chip"
        class:selected={store.selectedFormat === fmt}
        onclick={() => store.toggleFormat(fmt)}
      >
        {fmt}
      </button>
    {/each}
  </div>

  <div class="result-bar">
    <span>{store.filteredCourses.length} Kurse gefunden</span>
    {#if store.hasActiveFilters}
      <button type="button" class="reset-btn" onclick={() => store.clearFilters()}>
        Filter zurücksetzen
      </button>
    {/if}
  </div>
</section>

{#if store.loading && store.courses.length === 0}
  <div class="empty">Lade Kurse aus Cloudflare D1…</div>
{:else if store.filteredCourses.length === 0}
  <div class="empty">
    <h3>Keine passenden Kurse gefunden</h3>
    <p>Passe deine Suche oder die aktiven Filter an, um weitere Workshops zu entdecken.</p>
    <button type="button" class="primary-btn" onclick={() => store.clearFilters()}>
      Alle Kurse anzeigen
    </button>
  </div>
{:else}
  <div class="grid">
    {#each store.filteredCourses as course (course.id)}
      <CourseCard {course} />
    {/each}
  </div>
{/if}

<style>
  .hero {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 18px;
  }
  .hero h1 {
    margin: 0;
    font-size: 26px;
    font-weight: 800;
    color: var(--text);
  }
  .hero p {
    margin: 4px 0 0;
    font-size: 14px;
    color: var(--text-muted);
  }
  .login-banner-btn {
    background: var(--primary);
    color: var(--on-primary);
    border: none;
    padding: 10px 16px;
    border-radius: 12px;
    font-weight: 700;
    font-size: 13px;
    cursor: pointer;
  }
  .error-banner {
    background: var(--error-bg);
    color: var(--error);
    padding: 12px 16px;
    border-radius: 14px;
    margin-bottom: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    font-weight: 600;
  }
  .error-banner button {
    border: none;
    background: var(--surface);
    color: var(--text);
    padding: 6px 12px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
  }
  .filters {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 18px;
  }
  .search-wrap {
    position: relative;
  }
  .search-wrap input {
    width: 100%;
    padding: 13px 40px 13px 16px;
    border-radius: 16px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 14px;
  }
  .clear-x {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    border: none;
    background: none;
    color: var(--text-muted);
    cursor: pointer;
    font-size: 14px;
  }
  .chip-row {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 2px;
  }
  .chip {
    padding: 7px 14px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
  }
  .chip.selected {
    background: var(--primary);
    color: var(--on-primary);
    border-color: var(--primary);
    font-weight: 600;
  }
  .result-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-muted);
    padding-top: 4px;
  }
  .reset-btn {
    border: none;
    background: none;
    color: var(--primary);
    font-weight: 700;
    cursor: pointer;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 18px;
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
