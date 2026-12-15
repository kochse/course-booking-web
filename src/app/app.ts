import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from "@angular/cdk/menu";
import { LiveAnnouncer } from "@angular/cdk/a11y";
import { DOCUMENT } from "@angular/common";
import { Component, DestroyRef, afterNextRender, computed, inject } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, RouterLink, RouterOutlet } from "@angular/router";
import { filter, map, pairwise, startWith } from "rxjs";

import { KursweltStore } from "./core/store";
import { ToastHost } from "./ui/toast";

interface NavItem {
  path: string;
  label: string;
  shortLabel: string;
  icon: string;
  badge: number;
}

@Component({
  selector: "app-root",
  imports: [RouterOutlet, RouterLink, CdkMenuTrigger, CdkMenu, CdkMenuItem, ToastHost],
  templateUrl: "./app.html",
  styleUrl: "./app.scss",
})
export class App {
  protected readonly store = inject(KursweltStore);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly announcer = inject(LiveAnnouncer);
  private readonly destroyRef = inject(DestroyRef);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly navItems = computed<NavItem[]>(() => {
    const items: NavItem[] = [
      { path: "/", label: "Entdecken", shortLabel: "Entdecken", icon: "explore", badge: 0 },
      {
        path: "/bookings",
        label: "Buchungen",
        shortLabel: "Buchungen",
        icon: "confirmation_number",
        badge: this.store.activeBookingCount(),
      },
      {
        path: "/bookmarks",
        label: "Merkliste",
        shortLabel: "Merkliste",
        icon: "bookmark",
        badge: this.store.bookmarkedCourses().length,
      },
    ];
    if (this.store.canSeeInstructorPortal()) {
      items.push({
        path: "/instructor",
        label: "Dozenten-Portal",
        shortLabel: "Dozent",
        icon: "co_present",
        badge: 0,
      });
    }
    return items;
  });

  constructor() {
    // Runs on the server (SSR) and is served from the transfer cache during hydration.
    void this.store.loadCourses();
    afterNextRender(() => {
      this.store.init();
      this.manageFocusOnNavigation();
    });
  }

  /** With <base href="/"> a plain "#main" link would navigate to "/#main", so focus directly. */
  protected skipToMain(event: Event) {
    event.preventDefault();
    const main = this.document.getElementById("main");
    main?.focus();
    main?.scrollIntoView();
  }

  /**
   * Client-side navigation does not reload the page, so screen reader and keyboard users
   * would stay on the clicked link. After each route change (path, not query/fragment),
   * move focus to the new page's main heading (or <main>) and announce the page title.
   */
  private manageFocusOnNavigation() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        map((e) => e.urlAfterRedirects.split(/[?#]/)[0]),
        startWith(this.router.url.split(/[?#]/)[0]),
        pairwise(),
        filter(([prev, next]) => prev !== next),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        // Wait for the routed view (and a closing dialog's focus restore) to settle.
        setTimeout(() => {
          const main = this.document.getElementById("main");
          if (!main) return;
          const heading = main.querySelector<HTMLElement>("h1");
          const target = heading ?? main;
          if (heading && !heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
          void this.announcer.announce(this.document.title, "polite");
        }, 150);
      });
  }

  protected isActive(path: string): boolean {
    const url = (this.url() ?? "/").split(/[?#]/)[0];
    if (path === "/") return url === "/" || url.startsWith("/course/");
    return url === path || url.startsWith(`${path}/`);
  }
}
