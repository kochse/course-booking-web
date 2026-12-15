import { Component, input, model } from "@angular/core";
import { MatIconModule } from "@angular/material/icon";

/** 1–5 star picker (or read-only display when `readonly` is set). */
@Component({
  selector: "kw-star-rating",
  imports: [MatIconModule],
  template: `
    <div class="stars" role="radiogroup" [attr.aria-label]="'Bewertung: ' + value() + ' von 5'">
      @for (star of stars; track star) {
        @if (readonly()) {
          <mat-icon class="star" [class.filled]="star <= value()" [class.on]="star <= value()">
            star
          </mat-icon>
        } @else {
          <button
            type="button"
            class="star-btn"
            role="radio"
            [attr.aria-checked]="star === value()"
            [attr.aria-label]="star + ' Sterne'"
            (click)="value.set(star)"
          >
            <mat-icon class="star" [class.filled]="star <= value()" [class.on]="star <= value()">
              star
            </mat-icon>
          </button>
        }
      }
      @if (!readonly()) {
        <span class="label">{{ value() }} / 5 Sterne</span>
      }
    </div>
  `,
  styles: `
    .stars {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }
    .star-btn {
      border: none;
      background: none;
      padding: 2px;
      cursor: pointer;
      border-radius: 50%;
      display: grid;
      place-items: center;
    }
    .star-btn:hover {
      background: var(--mat-sys-surface-container-high);
    }
    .star {
      color: var(--mat-sys-outline);
    }
    .star.on {
      color: #f59e0b;
    }
    :host([size="small"]) .star {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .star-btn .star {
      font-size: 30px;
      width: 30px;
      height: 30px;
    }
    .label {
      margin-left: 8px;
      font: var(--mat-sys-label-large);
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class StarRating {
  readonly value = model(5);
  readonly readonly = input(false);
  protected readonly stars = [1, 2, 3, 4, 5];
}
