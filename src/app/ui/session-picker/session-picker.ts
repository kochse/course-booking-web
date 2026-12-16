import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";
import { NgpRadioGroup, NgpRadioItem } from "ng-primitives/radio";

import { KwSeatPill } from "../seat-pill/seat-pill";

export interface KwSessionOption {
  id: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  seats: number;
}

/**
 * "Termin auswählen" radio group. Sold-out sessions are disabled.
 * Figma: 02 · Kursdetails (node 3:142).
 */
@Component({
  selector: "kw-session-picker",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpRadioGroup, NgpRadioItem, KwSeatPill],
  template: `
    <h2>{{ title() }}</h2>
    <div
      ngpRadioGroup
      class="options"
      [attr.aria-label]="title()"
      [ngpRadioGroupValue]="value()"
      (ngpRadioGroupValueChange)="value.set($event)"
    >
      @for (session of sessions(); track session.id) {
        <div
          ngpRadioItem
          class="option"
          [ngpRadioItemValue]="session.id"
          [ngpRadioItemDisabled]="session.seats <= 0"
        >
          <div class="row">
            <span class="date">
              <span class="dot" aria-hidden="true">{{ session.id === value() ? "●" : "○" }}</span>
              {{ session.dateLabel }}
            </span>
            <kw-seat-pill [seats]="session.seats" />
          </div>
          <span class="details"
            >{{ session.timeLabel }}&nbsp;&nbsp;·&nbsp;&nbsp;{{ session.location }}</span
          >
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 8px;
      line-height: normal;
    }
    h2 {
      margin: 0;
      font-size: 15px;
      font-weight: 700;
    }
    .options {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .option {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 12px 14px;
      border: 1px solid var(--kw-border);
      border-radius: 14px;
      background: var(--kw-surface);
      cursor: pointer;
    }
    .option[data-checked] {
      border-color: var(--kw-primary);
      box-shadow: inset 0 0 0 1px var(--kw-primary);
      background: var(--kw-primary-container);
    }
    .option[data-disabled] {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .option[data-focus-visible] {
      outline: 2px solid var(--kw-focus);
      outline-offset: 2px;
    }
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .date {
      font-size: 13px;
      font-weight: 700;
      white-space: pre;
    }
    .dot {
      margin-right: 6px;
    }
    .details {
      color: var(--kw-text-muted);
      font-size: 11px;
    }
  `,
})
export class KwSessionPicker {
  readonly title = input("Termin auswählen");
  readonly sessions = input.required<KwSessionOption[]>();
  /** Id of the selected session. */
  readonly value = model<string | null>(null);
}
