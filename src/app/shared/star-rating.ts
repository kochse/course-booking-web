import { Component, input, model } from "@angular/core";

/** 1–5 star picker (radio group) or read-only display when `readonly` is set. */
@Component({
  selector: "kw-star-rating",
  template: `
    @if (readonly()) {
      <span class="stars" role="img" [attr.aria-label]="value() + ' von 5 Sternen'">
        @for (star of stars; track star) {
          <span class="icon star filled" [class.on]="star <= value()" aria-hidden="true">star</span>
        }
      </span>
    } @else {
      <div class="stars" role="radiogroup" aria-label="Bewertung" (keydown)="onKeydown($event)">
        @for (star of stars; track star) {
          <button
            type="button"
            class="star-btn"
            role="radio"
            [attr.aria-checked]="star === value()"
            [attr.aria-label]="star + (star === 1 ? ' Stern' : ' Sterne')"
            [tabIndex]="star === value() ? 0 : -1"
            (click)="value.set(star)"
          >
            <span class="icon star filled" [class.on]="star <= value()" aria-hidden="true"
              >star</span
            >
          </button>
        }
        <span class="label">{{ value() }} / 5 Sterne</span>
      </div>
    }
  `,
  styles: `
    .stars {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }
    .star {
      color: var(--kw-surface-3);
    }
    .star.on {
      color: var(--kw-star);
    }
    :host([size="small"]) .star {
      font-size: 17px;
    }
    .star-btn {
      display: grid;
      place-items: center;
      padding: 2px;
      border: 0;
      border-radius: 50%;
      background: none;
      cursor: pointer;
      .star {
        font-size: 30px;
      }
    }
    .star-btn:hover {
      background: var(--kw-surface-2);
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
  protected readonly stars = [1, 2, 3, 4, 5];

  protected onKeydown(event: KeyboardEvent) {
    const delta =
      event.key === "ArrowRight" || event.key === "ArrowUp"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowDown"
          ? -1
          : 0;
    if (!delta) return;
    event.preventDefault();
    const next = Math.min(5, Math.max(1, this.value() + delta));
    this.value.set(next);
    const buttons = (event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>(
      "button",
    );
    buttons[next - 1]?.focus();
  }
}
