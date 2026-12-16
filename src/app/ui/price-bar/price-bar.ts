import { ChangeDetectionStrategy, Component, computed, input, output } from "@angular/core";

import { KwButton } from "../button/button";
import { euro } from "../format";

/** Pinned price and booking bar. Figma: 02 · Kursdetails (node 3:156). */
@Component({
  selector: "kw-price-bar",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [KwButton],
  template: `
    <div class="price">
      <strong>{{ priceLabel() }}</strong>
      <span>{{ caption() }}</span>
    </div>
    <button kwButton type="button" [disabled]="disabled()" (click)="action.emit()">
      {{ actionLabel() }}
    </button>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px 20px;
      border: 1px solid var(--kw-border);
      background: var(--kw-surface);
      line-height: normal;
    }
    .price {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    strong {
      font-size: 20px;
      font-weight: 800;
    }
    span {
      color: var(--kw-text-muted);
      font-size: 10px;
    }
  `,
})
export class KwPriceBar {
  readonly price = input.required<number>();
  readonly caption = input("pro Person · inkl. MwSt.");
  readonly actionLabel = input("Platz buchen");
  readonly disabled = input(false);
  readonly action = output<void>();

  readonly priceLabel = computed(() => euro(this.price()));
}
