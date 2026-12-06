<script lang="ts">
  import CourseCard from "$lib/components/CourseCard.svelte";
  import { store } from "$lib/store.svelte";
</script>

<section class="header">
  <h1>Merkliste</h1>
  <p>Deine gespeicherten Kurse für später</p>
</section>

{#if !store.user}
  <div class="empty">
    <h3>Anmeldung erforderlich</h3>
    <p>Melde dich an (Google, Benutzername &amp; Passwort oder Passkey), um deine persönliche Merkliste zu sehen und Kurse zu speichern.</p>
    <button type="button" class="primary-btn" onclick={() => store.openAuthModal()}>
      Anmelden
    </button>
  </div>
{:else if store.bookmarkedCourses.length === 0}
  <div class="empty">
    <h3>Deine Merkliste ist leer</h3>
    <p>Tippe bei einem Kurs auf das Lesezeichen-Symbol, um ihn hier schnell wiederzufinden.</p>
    <a href="/" class="primary-btn">Kurse durchstöbern</a>
  </div>
{:else}
  <div class="grid">
    {#each store.bookmarkedCourses as course (course.id)}
      <CourseCard {course} />
    {/each}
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
