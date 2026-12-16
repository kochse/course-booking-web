import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";

/** Seat count stepper. Figma: 03 · Buchungs-Sheet "Anzahl Plätze" (node 3:179). */
@Component({
  selector: "kw-quantity-stepper",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text">
      <span class="label" [id]="labelId">{{ label() }}</span>
      @if (hint()) {
        <span class="hint">{{ hint() }}</span>
      }
    </div>
    <div class="controls" role="group" [attr.aria-labelledby]="labelId">
      <button
        type="button"
        aria-label="Weniger"
        [disabled]="value() <= min()"
        (click)="value.set(value() - 1)"
      >
        −
      </button>
      <output aria-live="polite">{{ value() }}</output>
      <button
        type="button"
        aria-label="Mehr"
        [disabled]="value() >= max()"
        (click)="value.set(value() + 1)"
      >
        +
      </button>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      justify-content: space-between;
      line-height: normal;
    }
    .text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .label {
      font-size: 14px;
      font-weight: 600;
    }
    .hint {
      color: var(--kw-text-muted);
      font-size: 11px;
    }
    .controls {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    button {
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: 99px;
      background: var(--kw-surface-2);
      color: var(--kw-text);
      font: inherit;
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    button:focus-visible {
      outline: 2px solid var(--kw-focus);
      outline-offset: 2px;
    }
    output {
      min-width: 1ch;
      font-size: 16px;
      font-weight: 700;
      text-align: center;
    }
  `,
})
export class KwQuantityStepper {
  private static nextId = 0;
  readonly labelId = `kw-quantity-${KwQuantityStepper.nextId++}`;

  readonly label = input("Anzahl Plätze");
  readonly hint = input("");
  readonly value = model(1);
  readonly min = input(1);
  readonly max = input(10);
}
