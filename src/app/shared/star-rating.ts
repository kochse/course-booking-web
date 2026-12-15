import { Component, input, model } from "@angular/core";
import { NgpRating, NgpRatingItem } from "ng-primitives/rating";

/**
 * 1–5 star rating built on ng-primitives' rating (role="slider", arrow keys / Home / End).
 * With `readonly` it only displays the value.
 */
@Component({
  selector: "kw-star-rating",
  imports: [NgpRating, NgpRatingItem],
  template: `
    <div
      ngpRating
      class="stars"
      [attr.aria-label]="readonly() ? 'Bewertung' : 'Deine Bewertung'"
      [ngpRatingValue]="value()"
      (ngpRatingValueChange)="value.set($event || 1)"
      [ngpRatingReadonly]="readonly()"
      [ngpRatingValueText]="valueText"
    >
      <span *ngpRatingItem class="star-item">
        <span class="icon star filled" aria-hidden="true">star</span>
      </span>
      @if (!readonly()) {
        <span class="label" aria-hidden="true">{{ value() }} / 5 Sterne</span>
      }
    </div>
  `,
  styles: `
    .stars {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      border-radius: 8px;
    }
    .star {
      color: var(--kw-surface-3);
    }
    .star-item[data-checked] .star,
    .star-item[data-highlighted] .star {
      color: var(--kw-star);
    }
    :host([size="small"]) .star {
      font-size: 17px;
    }
    .stars:not([data-readonly]) {
      .star-item {
        display: grid;
        place-items: center;
        padding: 2px;
        border-radius: 50%;
        cursor: pointer;
      }
      .star-item:hover {
        background: var(--kw-surface-2);
      }
      .star {
        font-size: 30px;
      }
    }
    .label {
      margin-left: 8px;
      font-weight: 600;
      color: var(--kw-text-muted);
    }
  `,
})
export class StarRating {
  readonly value = model(5);
  readonly readonly = input(false);
  protected readonly valueText = (value: number, count: number) => `${value} von ${count} Sternen`;
}
