<script lang="ts">
  import { store } from "$lib/store.svelte";

  let mode = $state<"login" | "register">("login");
  let identifier = $state("");
  let username = $state("");
  let name = $state("");
  let email = $state("");
  let password = $state("");
  let busy = $state(false);
  let errorMsg = $state<string | null>(null);

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    busy = true;
    errorMsg = null;
    if (mode === "login") {
      const res = await store.loginWithPassword(identifier, password);
      if (!res.ok) errorMsg = res.error ?? "Anmeldung fehlgeschlagen";
    } else {
      const res = await store.registerWithPassword({ username, password, name, email });
      if (!res.ok) errorMsg = res.error ?? "Registrierung fehlgeschlagen";
    }
    busy = false;
  }

  async function handlePasskeyLogin() {
    busy = true;
    errorMsg = null;
    const res = await store.loginWithPasskey(identifier || undefined);
    busy = false;
    if (!res.ok) errorMsg = res.error ?? "Passkey-Login fehlgeschlagen";
  }
</script>

{#if store.showAuthModal}
  <div class="backdrop" role="presentation" onclick={() => store.closeAuthModal()}>
    <div
      class="modal"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => { if (e.key === "Escape") store.closeAuthModal(); }}
    >
      <div class="head">
        <div>
          <h2>Bei KursWelt anmelden</h2>
          <p>Wähle deine bevorzugte Anmeldemethode</p>
        </div>
        <button type="button" class="close-btn" onclick={() => store.closeAuthModal()}>✕</button>
      </div>

      <div class="quick-methods">
        <button type="button" class="google-btn" onclick={() => store.startGoogleLogin()} disabled={busy}>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
          </svg>
          Mit Google fortfahren
        </button>

        <button type="button" class="passkey-btn" onclick={handlePasskeyLogin} disabled={busy}>
          🔑 Mit Passkey anmelden
        </button>
      </div>

      <div class="divider"><span>oder mit Benutzername &amp; Passwort</span></div>

      <div class="tabs">
        <button
          type="button"
          class:active={mode === "login"}
          onclick={() => { mode = "login"; errorMsg = null; }}
        >
          Anmelden
        </button>
        <button
          type="button"
          class:active={mode === "register"}
          onclick={() => { mode = "register"; errorMsg = null; }}
        >
          Konto erstellen
        </button>
      </div>

      <form onsubmit={handleSubmit} class="form">
        {#if mode === "login"}
          <label>
            Benutzername oder E-Mail
            <input
              type="text"
              required
              autocomplete="username"
              placeholder="z. B. max.muster"
              bind:value={identifier}
            />
          </label>
        {:else}
          <label>
            Benutzername
            <input
              type="text"
              required
              minlength="3"
              autocomplete="username"
              placeholder="z. B. max.muster"
              bind:value={username}
            />
          </label>
          <label>
            Vollständiger Name
            <input type="text" required placeholder="Max Mustermann" bind:value={name} />
          </label>
          <label>
            E-Mail-Adresse (für Buchungsbestätigungen)
            <input type="email" required placeholder="max@beispiel.de" bind:value={email} />
          </label>
        {/if}

        <label>
          Passwort
          <input
            type="password"
            required
            minlength="6"
            autocomplete={mode === "login" ? "current-password" : "new-password"}
            placeholder="Mindestens 6 Zeichen"
            bind:value={password}
          />
        </label>

        {#if errorMsg}
          <div class="error">{errorMsg}</div>
        {/if}

        <button type="submit" class="submit-btn" disabled={busy}>
          {busy ? "Bitte warten…" : mode === "login" ? "Mit Passwort anmelden" : "Konto erstellen"}
        </button>
      </form>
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
    z-index: 80;
  }
  .modal {
    width: 100%;
    max-width: 430px;
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 22px;
    padding: 24px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .head h2 {
    margin: 0;
    font-size: 20px;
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
  }
  .quick-methods {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .google-btn,
  .passkey-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 11px 14px;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }
  .passkey-btn {
    background: var(--primary-soft);
    color: var(--primary);
    border-color: transparent;
  }
  .divider {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: var(--text-muted);
  }
  .divider::before,
  .divider::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--border);
  }
  .tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    background: var(--surface-variant);
    padding: 4px;
    border-radius: 12px;
  }
  .tabs button {
    border: none;
    background: transparent;
    padding: 8px;
    border-radius: 9px;
    font-weight: 700;
    font-size: 13px;
    color: var(--text-muted);
    cursor: pointer;
  }
  .tabs button.active {
    background: var(--surface);
    color: var(--primary);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }
  .form {
    display: flex;
    flex-direction: column;
    gap: 10px;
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
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 14px;
  }
  .error {
    background: var(--error-bg);
    color: var(--error);
    padding: 9px 12px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 600;
  }
  .submit-btn {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 12px;
    background: var(--primary);
    color: var(--on-primary);
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    margin-top: 4px;
  }
  .submit-btn:disabled {
    opacity: 0.6;
  }
</style>
