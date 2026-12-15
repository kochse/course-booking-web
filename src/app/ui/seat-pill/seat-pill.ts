import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";

export type SeatPillState = "available" | "low" | "soldOut";

/**
 * Shows the remaining seats of a course or session.
 * Figma: Pill/Available (node 1:78) and Pill/LowSeats (node 1:80, 1–3 seats left).
 */
@Component({
  selector: "kw-seat-pill",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "kw-seat-pill", "[attr.data-state]": "state()" },
  template: `{{ label() }}`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      padding: 4px 8px;
      border-radius: var(--kw-radius-sm);
      font-size: 11px;
      font-weight: 600;
      line-height: normal;
      white-space: nowrap;
      background: var(--kw-success-bg);
      color: var(--kw-success);
    }
    :host([data-state="low"]) {
      background: var(--kw-warning-bg);
      color: var(--kw-warning);
    }
    :host([data-state="soldOut"]) {
      background: var(--kw-error-bg);
      color: var(--kw-error);
    }
  `,
})
export class KwSeatPill {
  /** Number of free seats. */
  readonly seats = input.required<number>();
  /** Up to this many seats the pill shows the low-seat warning. */
  readonly lowThreshold = input(3);

  readonly state = computed<SeatPillState>(() => {
    const seats = this.seats();
    if (seats <= 0) return "soldOut";
    return seats <= this.lowThreshold() ? "low" : "available";
  });

  readonly label = computed(() => {
    const seats = this.seats();
    switch (this.state()) {
      case "soldOut":
        return "Ausgebucht";
      case "low":
        return `Nur noch ${seats} frei`;
      default:
        return seats === 1 ? "1 Platz frei" : `${seats} Plätze frei`;
    }
  });
}
