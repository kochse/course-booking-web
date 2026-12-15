import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from "@angular/cdk/menu";
import { Component, afterNextRender, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, RouterLink, RouterOutlet } from "@angular/router";
import { filter, map } from "rxjs";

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
    afterNextRender(() => this.store.init());
  }

  protected isActive(path: string): boolean {
    const url = (this.url() ?? "/").split(/[?#]/)[0];
    if (path === "/") return url === "/" || url.startsWith("/course/");
    return url === path || url.startsWith(`${path}/`);
  }
}
