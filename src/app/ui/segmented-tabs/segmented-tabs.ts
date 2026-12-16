import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";
import { NgpToggleGroup, NgpToggleGroupItem } from "ng-primitives/toggle-group";

export interface KwSegmentOption {
  value: string;
  label: string;
}

/**
 * Two-way segmented switch, e.g. "Anmelden / Konto erstellen".
 * Figma: 06 · Anmelden (node 11:41).
 */
@Component({
  selector: "kw-segmented-tabs",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpToggleGroup, NgpToggleGroupItem],
  template: `
    <div
      ngpToggleGroup
      class="group"
      [attr.aria-label]="label()"
      [ngpToggleGroupAllowDeselection]="false"
      [ngpToggleGroupValue]="[value()]"
      (ngpToggleGroupValueChange)="value.set($event[0] ?? value())"
    >
      @for (option of options(); track option.value) {
        <button
          type="button"
          class="segment"
          ngpToggleGroupItem
          [ngpToggleGroupItemValue]="option.value"
        >
          {{ option.label }}
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .group {
      display: flex;
      gap: 6px;
      padding: 4px;
      border-radius: 12px;
      background: var(--kw-surface-2);
    }
    .segment {
      flex: 1 0 0;
      padding: 8px 0;
      border: 0;
      border-radius: 9px;
      background: none;
      color: var(--kw-text-muted);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      line-height: normal;
      cursor: pointer;
    }
    .segment[data-selected] {
      background: var(--kw-surface);
      color: var(--kw-primary);
      font-weight: 700;
    }
    .segment:focus-visible {
      outline: 2px solid var(--kw-focus);
      outline-offset: 1px;
    }
  `,
})
export class KwSegmentedTabs {
  readonly options = input.required<KwSegmentOption[]>();
  readonly value = model.required<string>();
  readonly label = input.required<string>();
}
