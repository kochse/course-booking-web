import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * Category or format filter chip.
 * Figma: Chip/Selected (node 1:82) and Chip/Default (node 1:84).
 *
 * Use it standalone with `selected` (toggle button), or inside an
 * `ngpToggleGroup` as `ngpToggleGroupItem`, which sets `data-selected` itself.
 */
@Component({
  selector: "button[kwChip]",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "kw-chip",
    type: "button",
    "[attr.data-selected]": "selected() ? '' : null",
    "[attr.aria-pressed]": "selected() === undefined ? null : selected()",
  },
  template: `<span class="check" aria-hidden="true">✓</span><ng-content />`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 7px 12px;
      border: 1px solid var(--kw-border);
      border-radius: 999px;
      background: var(--kw-surface);
      color: var(--kw-text);
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      line-height: normal;
      white-space: nowrap;
      cursor: pointer;
      user-select: none;
    }
    :host(:hover:not([data-selected])) {
      background: var(--kw-surface-2);
    }
    :host([data-selected]) {
      background: var(--kw-primary);
      border-color: var(--kw-primary);
      color: var(--kw-on-primary);
      font-weight: 600;
    }
    :host(:focus-visible) {
      outline: 2px solid var(--kw-focus);
      outline-offset: 2px;
    }
    :host(:disabled) {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .check {
      display: none;
    }
    :host([data-selected]) .check {
      display: inline;
    }
  `,
})
export class KwChip {
  /** Selected state for a standalone chip; leave unset inside an ngpToggleGroup. */
  readonly selected = input<boolean | undefined>(undefined);
}
