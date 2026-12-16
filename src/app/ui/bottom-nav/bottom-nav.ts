import { ChangeDetectionStrategy, Component, input, output } from "@angular/core";

import { KwFigmaIcon } from "../figma-icon/figma-icon";

export interface KwBottomNavItem {
  id: string;
  label: string;
  badge?: number;
}

export const KW_BOTTOM_NAV_ITEMS: KwBottomNavItem[] = [
  { id: "discover", label: "Entdecken" },
  { id: "bookings", label: "Buchungen", badge: 1 },
  { id: "bookmarks", label: "Merkliste", badge: 2 },
];

/** Bottom navigation of the mobile screens. Figma: Bottom Navigation (node 3:79). */
@Component({
  selector: "kw-bottom-nav",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [KwFigmaIcon],
  template: `
    <nav aria-label="Hauptnavigation">
      @for (item of items(); track item.id) {
        @let isActive = item.id === active();
        <button
          type="button"
          class="item"
          [class.active]="isActive"
          [attr.aria-current]="isActive ? 'page' : null"
          (click)="select.emit(item.id)"
        >
          <span class="nav-icon">
            <kw-figma-icon [icon]="iconFor(item.id, isActive)" />
            @if (item.badge) {
              <span class="count-badge" aria-hidden="true">{{ item.badge }}</span>
            }
          </span>
          {{ item.label }}
          @if (item.badge) {
            <span class="cdk-visually-hidden">({{ item.badge }})</span>
          }
        </button>
      }
    </nav>
  `,
  styles: `
    :host {
      display: block;
    }
    nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px 18px;
      border: 1px solid var(--kw-border);
      background: var(--kw-surface);
    }
    .item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 4px 18px;
      border: 0;
      border-radius: 12px;
      background: none;
      color: var(--kw-text-muted);
      font: inherit;
      font-size: 11px;
      font-weight: 500;
      line-height: normal;
      cursor: pointer;
    }
    .item.active {
      color: var(--kw-primary);
      font-weight: 700;
    }
    .item:focus-visible {
      outline: 2px solid var(--kw-focus);
    }
    .nav-icon {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .count-badge {
      padding: 1px 5px;
      border-radius: 99px;
      background: var(--kw-badge-bg);
      color: var(--kw-on-badge);
      font-size: 10px;
      font-weight: 700;
    }
  `,
})
export class KwBottomNav {
  readonly items = input<KwBottomNavItem[]>(KW_BOTTOM_NAV_ITEMS);
  readonly active = input("discover");
  readonly select = output<string>();

  iconFor(id: string, active: boolean) {
    if (id === "discover") return active ? "nav-discover-active" : "nav-discover";
    return active ? "nav-dot-active" : "nav-dot";
  }
}
