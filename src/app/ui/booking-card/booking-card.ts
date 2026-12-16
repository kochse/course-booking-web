import { ChangeDetectionStrategy, Component, computed, input, output } from "@angular/core";

import { KwButton } from "../button/button";
import { euro } from "../format";

export interface KwBooking {
  code: string;
  status: "confirmed" | "cancelled";
  courseTitle: string;
  dateLabel: string;
  location: string;
  attendee: string;
  seats: number;
  note?: string;
  price: number;
  bookedOnLabel: string;
}

/** Booking card of "Meine Buchungen". Figma: 04 · Meine Buchungen (node 3:215). */
@Component({
  selector: "kw-booking-card",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [KwButton],
  template: `
    <article>
      <div class="row">
        <span class="status" [attr.data-status]="booking().status">{{ statusLabel() }}</span>
        <span class="code"
          ><span class="cdk-visually-hidden">Buchungscode</span> {{ booking().code }}</span
        >
      </div>
      <h3>{{ booking().courseTitle }}</h3>
      <p>{{ booking().dateLabel }}</p>
      <p>{{ booking().location }}</p>
      <p>{{ booking().attendee }} · {{ seatsLabel() }}</p>
      @if (booking().note) {
        <p class="note">Notiz: {{ booking().note }}</p>
      }
      <div class="row">
        <div class="price">
          <strong>{{ price() }}</strong>
          <span>Gebucht am {{ booking().bookedOnLabel }}</span>
        </div>
        @if (booking().status === "confirmed") {
          <button kwButton type="button" variant="danger-outline" size="xs" (click)="cancel.emit()">
            Stornieren
          </button>
        }
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
    }
    article {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 16px;
      border: 1px solid var(--kw-border);
      border-radius: 18px;
      background: var(--kw-surface);
      line-height: normal;
    }
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .status {
      padding: 4px 8px;
      border-radius: 8px;
      background: var(--kw-success-bg);
      color: var(--kw-success);
      font-size: 11px;
      font-weight: 600;
    }
    .status[data-status="cancelled"] {
      background: var(--kw-error-bg);
      color: var(--kw-error);
    }
    .code {
      color: var(--kw-primary);
      font-size: 13px;
      font-weight: 700;
    }
    h3,
    p {
      margin: 0;
    }
    h3 {
      font-size: 15px;
      font-weight: 700;
    }
    p {
      color: var(--kw-text-muted);
      font-size: 12px;
    }
    .note {
      padding: 8px 10px;
      border-radius: 10px;
      background: var(--kw-surface-2);
      font-size: 11px;
    }
    .price {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .price strong {
      font-size: 17px;
      font-weight: 800;
    }
    .price span {
      color: var(--kw-text-muted);
      font-size: 10px;
    }
  `,
})
export class KwBookingCard {
  readonly booking = input.required<KwBooking>();
  readonly cancel = output<void>();

  readonly statusLabel = computed(() =>
    this.booking().status === "confirmed" ? "Bestätigt" : "Storniert",
  );
  readonly seatsLabel = computed(() =>
    this.booking().seats === 1 ? "1 Platz" : `${this.booking().seats} Plätze`,
  );
  readonly price = computed(() => euro(this.booking().price));
}
