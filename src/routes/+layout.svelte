<script lang="ts">
  import "../app.css";
  import { page } from "$app/state";
  import { onMount } from "svelte";
  import AuthModal from "$lib/components/AuthModal.svelte";
  import { store } from "$lib/store.svelte";

  let { children } = $props();

  onMount(() => {
    store.init();
  });

  let pathname = $derived(page.url.pathname);
</script>

<div class="app-shell">
  <header class="topbar">
    <div class="topbar-inner">
      <a href="/" class="brand">
        <span class="logo">KW</span>
        <div>
          <strong>KursWelt</strong>
          <small>Workshops &amp; Live-Kurse</small>
        </div>
      </a>

      <nav class="desktop-nav">
        <a href="/" class:active={pathname === "/" || pathname.startsWith("/course/")}>
          Entdecken
        </a>
        <a href="/bookings" class:active={pathname === "/bookings"}>
          Buchungen
          {#if store.activeBookingCount > 0}
            <span class="badge">{store.activeBookingCount}</span>
          {/if}
        </a>
        <a href="/bookmarks" class:active={pathname === "/bookmarks"}>
          Merkliste
          {#if store.bookmarkedCourses.length > 0}
            <span class="badge">{store.bookmarkedCourses.length}</span>
          {/if}
        </a>
        {#if store.isInstructor || store.isAdmin}
          <a href="/instructor" class:active={pathname === "/instructor"}>
            Dozenten-Portal
          </a>
        {/if}
      </nav>

      <div class="actions">
        <button
          type="button"
          class="icon-btn"
          onclick={() => store.refresh()}
          title="Kurse aktualisieren"
        >
          ↻
        </button>
        <button
          type="button"
          class="icon-btn"
          onclick={() => store.toggleTheme()}
          title="Hell-/Dunkelmodus umschalten"
        >
          {store.darkMode ? "☀" : "☾"}
        </button>

        {#if store.user}
          <div class="user-pill">
            <a href="/account" class="account-link" title="Kontoverwaltung & Passkeys">
              {store.user.name} · Konto
            </a>
            <button type="button" class="signout-btn" onclick={() => store.signOut()}>
              Abmelden
            </button>
          </div>
        {:else}
          <button type="button" class="google-btn" onclick={() => store.openAuthModal()}>
            Anmelden
          </button>
        {/if}
      </div>
    </div>
  </header>

  <main class="main-content">
    {@render children()}
  </main>

  <nav class="mobile-bottom-nav">
    <a href="/" class:active={pathname === "/" || pathname.startsWith("/course/")}>
      <span>Entdecken</span>
    </a>
    <a href="/bookings" class:active={pathname === "/bookings"}>
      <span>
        Buchungen
        {#if store.activeBookingCount > 0}
          <span class="badge">{store.activeBookingCount}</span>
        {/if}
      </span>
    </a>
    <a href="/bookmarks" class:active={pathname === "/bookmarks"}>
      <span>
        Merkliste
        {#if store.bookmarkedCourses.length > 0}
          <span class="badge">{store.bookmarkedCourses.length}</span>
        {/if}
      </span>
    </a>
    {#if store.isInstructor || store.isAdmin}
      <a href="/instructor" class:active={pathname === "/instructor"}>
        <span>Dozent</span>
      </a>
    {/if}
  </nav>

  <AuthModal />

  {#if store.toast}
    <div class="toast">{store.toast}</div>
  {/if}
</div>

<style>
  .app-shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  .topbar {
    position: sticky;
    top: 0;
    z-index: 30;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
  }
  .topbar-inner {
    max-width: 1120px;
    margin: 0 auto;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .logo {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    background: linear-gradient(135deg, #1d4ed8, #0f766e);
    color: #fff;
    font-weight: 800;
    font-size: 15px;
    display: grid;
    place-items: center;
  }
  .brand strong {
    display: block;
    font-size: 17px;
    font-weight: 800;
    color: var(--primary);
    line-height: 1.1;
  }
  .brand small {
    font-size: 11px;
    color: var(--text-muted);
  }
  .desktop-nav {
    display: flex;
    gap: 6px;
  }
  .desktop-nav a {
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .desktop-nav a.active {
    background: var(--primary-soft);
    color: var(--primary);
  }
  .badge {
    background: #dc2626;
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 999px;
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .icon-btn {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 16px;
    cursor: pointer;
    display: grid;
    place-items: center;
  }
  .google-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .user-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--primary-soft);
    color: var(--primary);
    padding: 5px 10px;
    border-radius: 10px;
    font-size: 12px;
    font-weight: 700;
  }
  .signout-btn {
    border: none;
    background: var(--surface);
    color: var(--text);
    padding: 4px 8px;
    border-radius: 7px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }
  .main-content {
    flex: 1;
    max-width: 1120px;
    width: 100%;
    margin: 0 auto;
    padding: 20px 16px 90px;
  }
  .mobile-bottom-nav {
    display: none;
  }
  .toast {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    background: #0f172a;
    color: #fff;
    padding: 10px 20px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    z-index: 60;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
  }
  @media (max-width: 720px) {
    .desktop-nav {
      display: none;
    }
    .user-name {
      display: none;
    }
    .mobile-bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      background: var(--surface);
      border-top: 1px solid var(--border);
      padding: 10px 8px;
      z-index: 40;
    }
    .mobile-bottom-nav a {
      text-align: center;
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      padding: 6px;
      border-radius: 10px;
    }
    .mobile-bottom-nav a.active {
      color: var(--primary);
      background: var(--primary-soft);
    }
    .toast {
      bottom: 72px;
    }
  }
</style>
