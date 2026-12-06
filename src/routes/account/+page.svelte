<script lang="ts">
  import { onMount } from "svelte";
  import { API_BASE, type AccountOverview, store } from "$lib/store.svelte";

  interface UserNotification {
    id: string;
    title: string;
    body: string;
    category: string;
    read: boolean;
    createdAt: string;
  }

  let overview = $state<AccountOverview | null>(null);
  let notifications = $state<UserNotification[]>([]);
  let unreadCount = $state(0);
  let verifyBusy = $state(false);
  let loading = $state(true);

  let name = $state("");
  let username = $state("");
  let profileBusy = $state(false);
  let profileError = $state<string | null>(null);

  let currentPassword = $state("");
  let newPassword = $state("");
  let newUsernameForPassword = $state("");
  let pwBusy = $state(false);
  let pwError = $state<string | null>(null);

  let passkeyBusy = $state(false);

  async function load() {
    if (!store.user) {
      overview = null;
      loading = false;
      return;
    }
    loading = true;
    const data = await store.fetchAccountOverview();
    overview = data;
    if (data) {
      name = data.user.name;
      username = data.user.username ?? "";
    }
    if (store.user?.token) {
      try {
        const nRes = await fetch(`${API_BASE}/api/notifications`, {
          headers: { Authorization: `Bearer ${store.user.token}` },
        });
        if (nRes.ok) {
          const nData = (await nRes.json()) as {
            notifications: UserNotification[];
            unreadCount: number;
          };
          notifications = nData.notifications ?? [];
          unreadCount = nData.unreadCount ?? 0;
        }
      } catch {
        // ignore
      }
    }
    loading = false;
  }

  onMount(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("verified") === "1") {
      store.showToast("E-Mail-Adresse erfolgreich bestätigt!");
      window.history.replaceState({}, "", "/account");
    }
    void load();
  });

  async function requestEmailVerification() {
    if (!store.user?.token || verifyBusy) return;
    verifyBusy = true;
    try {
      const res = await fetch(`${API_BASE}/api/client-auth/request-verification`, {
        method: "POST",
        headers: { Authorization: `Bearer ${store.user.token}` },
      });
      if (res.ok) {
        store.showToast("Bestätigungs-E-Mail wurde in die Queue gestellt!");
      }
    } finally {
      verifyBusy = false;
    }
  }

  async function markNotificationsRead() {
    if (!store.user?.token) return;
    await fetch(`${API_BASE}/api/notifications/read-all`, {
      method: "POST",
      headers: { Authorization: `Bearer ${store.user.token}` },
    });
    notifications = notifications.map((n) => ({ ...n, read: true }));
    unreadCount = 0;
  }

  $effect(() => {
    if (store.user?.token) {
      void load();
    } else {
      overview = null;
      loading = false;
    }
  });

  async function saveProfile(e: SubmitEvent) {
    e.preventDefault();
    profileBusy = true;
    profileError = null;
    const res = await store.updateProfile(name, username || undefined);
    profileBusy = false;
    if (!res.ok) {
      profileError = res.error ?? "Fehler beim Speichern";
    } else {
      await load();
    }
  }

  async function savePassword(e: SubmitEvent) {
    e.preventDefault();
    pwBusy = true;
    pwError = null;
    const res = await store.changePassword({
      currentPassword: overview?.user.hasPassword ? currentPassword : undefined,
      newPassword,
      username: !overview?.user.hasPassword ? newUsernameForPassword || undefined : undefined,
    });
    pwBusy = false;
    if (!res.ok) {
      pwError = res.error ?? "Passwort konnte nicht gespeichert werden";
    } else {
      currentPassword = "";
      newPassword = "";
      newUsernameForPassword = "";
      await load();
    }
  }

  async function addPasskey() {
    passkeyBusy = true;
    const res = await store.registerPasskey();
    passkeyBusy = false;
    if (!res.ok && res.error) {
      store.showToast(res.error);
    } else {
      await load();
    }
  }

  async function removePasskey(id: string) {
    if (!confirm("Diesen Passkey wirklich entfernen?")) return;
    const ok = await store.deletePasskey(id);
    if (ok) await load();
  }

  async function logoutOthers() {
    await store.revokeOtherSessions();
    await load();
  }
</script>

<section class="header">
  <h1>Kontoverwaltung &amp; Passkeys</h1>
  <p>Verwalte dein Profil, Passwort, Passkeys und aktive Sitzungen</p>
</section>

{#if !store.user}
  <div class="empty">
    <h3>Anmeldung erforderlich</h3>
    <p>Melde dich an, um dein Konto und deine Passkeys zu verwalten.</p>
    <button type="button" class="primary-btn" onclick={() => store.openAuthModal()}>
      Anmelden
    </button>
  </div>
{:else if loading && !overview}
  <div class="empty">Lade Kontodaten…</div>
{:else if overview}
  <div class="grid">
    <!-- Profil -->
    <section class="card">
      <h2>Profil</h2>
      <p class="meta">
        E-Mail: <strong>{overview.user.email}</strong>
        <button
          type="button"
          onclick={requestEmailVerification}
          disabled={verifyBusy}
          style="margin-left:8px;padding:3px 9px;border-radius:8px;border:1px solid var(--border);background:var(--surface-variant);color:var(--text);font-size:11px;font-weight:700;cursor:pointer;"
        >
          {verifyBusy ? "Sende…" : "E-Mail bestätigen"}
        </button>
      </p>

      <form onsubmit={saveProfile} class="form">
        <label>
          Vollständiger Name
          <input type="text" required minlength="2" bind:value={name} />
        </label>

        {#if overview.user.hasPassword}
          <label>
            Benutzername
            <input type="text" minlength="3" bind:value={username} />
          </label>
        {/if}

        {#if profileError}
          <div class="error">{profileError}</div>
        {/if}

        <button type="submit" class="primary-btn" disabled={profileBusy}>
          {profileBusy ? "Speichere…" : "Profil speichern"}
        </button>
      </form>
    </section>

    <!-- Benachrichtigungen -->
    <section class="card">
      <div class="card-head">
        <div>
          <h2>Benachrichtigungen ({unreadCount} ungelesen)</h2>
          <p class="meta">Buchungsbestätigungen, Wartelisten-Updates &amp; Kurs-Erinnerungen</p>
        </div>
        {#if unreadCount > 0}
          <button type="button" class="primary-btn small" onclick={markNotificationsRead}>
            Alle gelesen
          </button>
        {/if}
      </div>

      {#if notifications.length === 0}
        <div class="sub-empty">Aktuell keine Benachrichtigungen vorhanden.</div>
      {:else}
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
          {#each notifications as n (n.id)}
            <div
              style="padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:{n.read ? 'var(--bg)' : 'var(--primary-soft)'};"
            >
              <strong style="display:block;font-size:13px;">{n.title}</strong>
              <p style="margin:3px 0 4px;font-size:12px;color:var(--text-muted);">{n.body}</p>
              <small style="font-size:11px;color:var(--text-muted);">{n.createdAt.slice(0, 16)}</small>
            </div>
          {/each}
        </div>
      {/if}
    </section>

    <!-- Passkey-Manager -->
    <section class="card">
      <div class="card-head">
        <div>
          <h2>Passkey-Manager</h2>
          <p class="meta">Schnelle, sichere Anmeldung mit Face ID, Touch ID oder Sicherheitsschlüssel</p>
        </div>
        <button type="button" class="primary-btn small" onclick={addPasskey} disabled={passkeyBusy}>
          {passkeyBusy ? "Startet…" : "+ Passkey"}
        </button>
      </div>

      {#if overview.passkeys.length === 0}
        <div class="sub-empty">
          Noch kein Passkey eingerichtet. Klicke auf <strong>+ Passkey</strong>, um dieses Gerät hinzuzufügen.
        </div>
      {:else}
        <div class="pk-list">
          {#each overview.passkeys as pk (pk.id)}
            <div class="pk-row">
              <div>
                <strong>🔑 {pk.deviceName}</strong>
                <small>Hinzugefügt am {pk.createdAt.slice(0, 10)}</small>
              </div>
              <button type="button" class="danger-btn" onclick={() => removePasskey(pk.id)}>
                Entfernen
              </button>
            </div>
          {/each}
        </div>
      {/if}
    </section>

    <!-- Passwort -->
    {#if !overview.user.isAdmin}
      <section class="card">
        <h2>{overview.user.hasPassword ? "Passwort ändern" : "Passwort festlegen"}</h2>
        <p class="meta">
          {overview.user.hasPassword
            ? "Aktualisiere dein Passwort für den Login mit Benutzername & Passwort."
            : "Optional: Lege Benutzername & Passwort zusätzlich zu deinem Google-Login fest."}
        </p>

        <form onsubmit={savePassword} class="form">
          {#if overview.user.hasPassword}
            <label>
              Aktuelles Passwort
              <input type="password" required autocomplete="current-password" bind:value={currentPassword} />
            </label>
          {:else}
            <label>
              Gewünschter Benutzername
              <input type="text" required minlength="3" placeholder="z. B. max.muster" bind:value={newUsernameForPassword} />
            </label>
          {/if}

          <label>
            Neues Passwort (mind. 6 Zeichen)
            <input type="password" required minlength="6" autocomplete="new-password" bind:value={newPassword} />
          </label>

          {#if pwError}
            <div class="error">{pwError}</div>
          {/if}

          <button type="submit" class="primary-btn" disabled={pwBusy}>
            {pwBusy ? "Speichere…" : "Passwort speichern"}
          </button>
        </form>
      </section>
    {/if}

    <!-- Sitzungen -->
    <section class="card">
      <h2>Aktive Sitzungen</h2>
      <p class="meta">
        Aktuell sind <strong>{overview.activeSessionsCount}</strong> Sitzung(en) für dein Konto aktiv.
      </p>
      <div class="session-actions">
        <button type="button" class="secondary-btn" onclick={logoutOthers}>
          Alle anderen Geräte abmelden
        </button>
        <button type="button" class="danger-btn" onclick={() => store.signOut()}>
          Auf diesem Gerät abmelden
        </button>
      </div>
    </section>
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
    grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
    gap: 18px;
  }
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .card h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 800;
  }
  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
  }
  .meta {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--text-muted);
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
  .pk-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .pk-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 12px;
    border-radius: 12px;
    background: var(--surface-variant);
  }
  .pk-row small {
    display: block;
    font-size: 12px;
    color: var(--text-muted);
  }
  .sub-empty {
    padding: 16px;
    border-radius: 12px;
    background: var(--surface-variant);
    font-size: 13px;
    color: var(--text-muted);
  }
  .session-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 6px;
  }
  .primary-btn {
    background: var(--primary);
    color: var(--on-primary);
    border: none;
    padding: 10px 16px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    align-self: flex-start;
  }
  .primary-btn.small {
    padding: 8px 12px;
    white-space: nowrap;
  }
  .secondary-btn {
    background: var(--surface-variant);
    color: var(--text);
    border: 1px solid var(--border);
    padding: 9px 14px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }
  .danger-btn {
    background: var(--error-bg);
    color: var(--error);
    border: none;
    padding: 8px 12px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .error {
    background: var(--error-bg);
    color: var(--error);
    padding: 9px 12px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 600;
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
</style>
