<script lang="ts">
  import { API_BASE } from "$lib/store.svelte";

  interface AiRec {
    courseId: string;
    title: string;
    subtitle: string;
    priceEur: number;
    level: string;
    format: string;
    category: string;
    availableSeats: number;
    matchScore: number;
    reason: string;
  }

  interface AiResult {
    provider: string;
    model: string;
    summary: string;
    recommendations: AiRec[];
  }

  let { open = $bindable(false) } = $props();

  let goal = $state("");
  let level = $state("Egal");
  let maxBudget = $state<number | null>(null);
  let loading = $state(false);
  let errorMsg = $state<string | null>(null);
  let result = $state<AiResult | null>(null);

  const quickPrompts = [
    "Ich möchte moderne Mobile-Apps entwickeln",
    "KI & Prompts effektiv im Arbeitsalltag nutzen",
    "Design Systeme in Figma lernen",
    "Entspannung & Bewegung nach dem Büroalltag",
  ];

  async function askAdvisor(e?: SubmitEvent) {
    e?.preventDefault();
    if (!goal.trim()) return;
    loading = true;
    errorMsg = null;
    try {
      const res = await fetch(`${API_BASE}/api/ai/recommend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: goal.trim(),
          level: level === "Egal" ? undefined : level,
          maxBudgetEur: maxBudget,
        }),
      });
      if (!res.ok) throw new Error(`Fehler (${res.status})`);
      result = (await res.json()) as AiResult;
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : "KI-Beratung fehlgeschlagen";
    } finally {
      loading = false;
    }
  }
</script>

{#if open}
  <div class="backdrop" role="presentation" onclick={() => (open = false)}>
    <div
      class="modal"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => { if (e.key === "Escape") open = false; }}
    >
      <div class="head">
        <div>
          <span class="ai-badge">✨ Cloudflare Workers AI</span>
          <h2>KI-Kursberater</h2>
          <p>Beschreibe dein Lernziel — ich finde die passendsten Kurse aus unserem Live-Katalog.</p>
        </div>
        <button type="button" class="close-btn" onclick={() => (open = false)}>✕</button>
      </div>

      <div class="quick-row">
        {#each quickPrompts as prompt (prompt)}
          <button
            type="button"
            class="quick-chip"
            onclick={() => {
              goal = prompt;
              void askAdvisor();
            }}
          >
            {prompt}
          </button>
        {/each}
      </div>

      <form onsubmit={askAdvisor} class="form">
        <textarea
          rows="2"
          required
          placeholder="z. B. Ich bin Einsteiger und suche einen praxisnahen Online-Workshop zu KI oder Design…"
          bind:value={goal}
        ></textarea>

        <div class="filters">
          <label>
            Level
            <select bind:value={level}>
              <option value="Egal">Egal</option>
              <option value="Einsteiger">Einsteiger</option>
              <option value="Fortgeschritten">Fortgeschritten</option>
              <option value="Profi">Profi</option>
            </select>
          </label>
          <label>
            Max. Budget
            <select bind:value={maxBudget}>
              <option value={null}>Egal</option>
              <option value={120}>bis 120 €</option>
              <option value={200}>bis 200 €</option>
              <option value={300}>bis 300 €</option>
            </select>
          </label>
        </div>

        <button type="submit" class="ask-btn" disabled={loading || !goal.trim()}>
          {loading ? "KI analysiert Katalog…" : "✨ Kurse empfehlen lassen"}
        </button>
      </form>

      {#if errorMsg}
        <div class="error">{errorMsg}</div>
      {/if}

      {#if result}
        <div class="result-box">
          <p class="summary">{result.summary}</p>

          <div class="rec-list">
            {#each result.recommendations as rec (rec.courseId)}
              <a
                href="/course/{rec.courseId}"
                class="rec-card"
                onclick={() => (open = false)}
              >
                <div class="rec-top">
                  <span class="match-pill">{rec.matchScore} % Match</span>
                  <strong class="rec-price">{rec.priceEur} €</strong>
                </div>
                <h3>{rec.title}</h3>
                <p class="rec-reason">{rec.reason}</p>
                <div class="rec-meta">
                  <span>{rec.category}</span>
                  <span>&middot;</span>
                  <span>{rec.level}</span>
                  <span>&middot;</span>
                  <span>{rec.availableSeats > 0 ? `${rec.availableSeats} Plätze frei` : "Ausgebucht"}</span>
                </div>
              </a>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.58);
    display: grid;
    place-items: center;
    padding: 16px;
    z-index: 85;
  }
  .modal {
    width: 100%;
    max-width: 560px;
    max-height: 90vh;
    overflow-y: auto;
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 24px;
    padding: 24px;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.28);
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
  }
  .ai-badge {
    display: inline-block;
    font-size: 11px;
    font-weight: 800;
    padding: 3px 9px;
    border-radius: 999px;
    background: linear-gradient(135deg, #ede9fe, #dbeafe);
    color: #4f46e5;
    margin-bottom: 6px;
  }
  .head h2 {
    margin: 0;
    font-size: 22px;
    font-weight: 800;
  }
  .head p {
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--text-muted);
  }
  .close-btn {
    border: none;
    background: var(--surface-variant);
    color: var(--text);
    width: 32px;
    height: 32px;
    border-radius: 999px;
    cursor: pointer;
    font-weight: 700;
    flex-shrink: 0;
  }
  .quick-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .quick-chip {
    border: 1px solid var(--border);
    background: var(--surface-variant);
    color: var(--text);
    padding: 6px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    text-align: left;
  }
  .quick-chip:hover {
    border-color: var(--primary);
    color: var(--primary);
  }
  .form {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .form textarea,
  .form select {
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 14px;
    font-family: inherit;
  }
  .filters {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .filters label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-muted);
  }
  .ask-btn {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 14px;
    background: linear-gradient(135deg, #1d4ed8, #7c3aed);
    color: #fff;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
  }
  .ask-btn:disabled {
    opacity: 0.6;
  }
  .error {
    background: var(--error-bg);
    color: var(--error);
    padding: 10px 12px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
  }
  .result-box {
    display: flex;
    flex-direction: column;
    gap: 12px;
    border-top: 1px solid var(--border);
    padding-top: 14px;
  }
  .summary {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
    color: var(--text);
    background: var(--primary-soft);
    padding: 12px 14px;
    border-radius: 14px;
  }
  .rec-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .rec-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 14px;
    border-radius: 16px;
    border: 1px solid var(--border);
    background: var(--surface-variant);
    text-decoration: none;
    color: var(--text);
  }
  .rec-card:hover {
    border-color: var(--primary);
  }
  .rec-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .match-pill {
    font-size: 11px;
    font-weight: 800;
    padding: 3px 8px;
    border-radius: 8px;
    background: var(--success-bg);
    color: var(--success);
  }
  .rec-price {
    color: var(--primary);
    font-size: 15px;
  }
  .rec-card h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 800;
  }
  .rec-reason {
    margin: 0;
    font-size: 13px;
    color: var(--text-muted);
    line-height: 1.4;
  }
  .rec-meta {
    display: flex;
    gap: 6px;
    font-size: 11px;
    color: var(--text-muted);
    font-weight: 600;
  }
</style>
