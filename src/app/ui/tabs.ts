import { Component, ElementRef, input, model, viewChildren } from "@angular/core";

let nextTabsId = 0;

/**
 * Accessible tab list (WAI-ARIA tabs pattern, automatic activation).
 * The panel content is rendered by the parent based on `selectedIndex`;
 * wrap it in an element with `role="tabpanel"` and `[attr.aria-labelledby]="tabs.tabId(i)"`.
 */
@Component({
  selector: "kw-tabs",
  template: `
    <div class="tablist" role="tablist" [attr.aria-label]="label()" (keydown)="onKeydown($event)">
      @for (tab of tabs(); track $index) {
        <button
          #tabButton
          type="button"
          role="tab"
          class="tab"
          [id]="tabId($index)"
          [attr.aria-selected]="$index === selectedIndex()"
          [attr.aria-controls]="panelId($index)"
          [tabIndex]="$index === selectedIndex() ? 0 : -1"
          (click)="selectedIndex.set($index)"
        >
          {{ tab }}
        </button>
      }
    </div>
  `,
  styles: `
    .tablist {
      display: flex;
      gap: 4px;
      border-bottom: 1px solid var(--kw-border-soft);
    }
    :host(.stretch) .tab {
      flex: 1;
    }
    .tab {
      position: relative;
      padding: 12px 16px;
      border: 0;
      background: none;
      color: var(--kw-text-muted);
      font-weight: 600;
      cursor: pointer;
      border-radius: var(--kw-radius-sm) var(--kw-radius-sm) 0 0;
    }
    .tab:hover {
      background: var(--kw-surface-2);
    }
    .tab[aria-selected="true"] {
      color: var(--kw-primary);
    }
    .tab[aria-selected="true"]::after {
      content: "";
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: -1px;
      height: 3px;
      border-radius: 3px 3px 0 0;
      background: var(--kw-primary);
    }
  `,
})
export class Tabs {
  readonly tabs = input.required<string[]>();
  readonly label = input("");
  /** Optional fixed id prefix, so a panel outside this component can reference the tabs. */
  readonly idPrefix = input<string>();
  readonly selectedIndex = model(0);

  private readonly autoId = `kw-tabs-${nextTabsId++}`;

  private get uid() {
    return this.idPrefix() ?? this.autoId;
  }
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>("tabButton");

  tabId(i: number) {
    return `${this.uid}-tab-${i}`;
  }

  panelId(i: number) {
    return `${this.uid}-panel-${i}`;
  }

  protected onKeydown(event: KeyboardEvent) {
    const count = this.tabs().length;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (this.selectedIndex() + 1) % count;
    else if (event.key === "ArrowLeft") next = (this.selectedIndex() - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    if (next === null) return;
    event.preventDefault();
    this.selectedIndex.set(next);
    this.buttons()[next]?.nativeElement.focus();
  }
}
