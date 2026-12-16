import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";

/**
 * Text input with label.
 * - `inset`: label inside the box (Figma 03 · Buchungs-Sheet, node 3:173)
 * - `stacked`: label above the box (Figma 06 · Anmelden, node 11:46)
 */
@Component({
  selector: "kw-text-field",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "[attr.data-variant]": "variant()" },
  template: `
    <label [for]="inputId">{{ label() }}</label>
    <input
      [id]="inputId"
      [type]="type()"
      [attr.autocomplete]="autocomplete()"
      [placeholder]="placeholder()"
      [required]="required()"
      [value]="value()"
      (input)="value.set($any($event.target).value)"
    />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 10px 14px;
      border: 1px solid var(--kw-border);
      border-radius: 12px;
      background: var(--kw-surface);
      line-height: normal;
      cursor: text;
    }
    :host(:focus-within) {
      outline: 2px solid var(--kw-focus);
      outline-offset: 1px;
    }
    label {
      color: var(--kw-text-muted);
      font-size: 10px;
      font-weight: 600;
    }
    input {
      padding: 0;
      border: 0;
      background: none;
      color: var(--kw-text);
      font: inherit;
      font-size: 14px;
      outline: none;
    }
    :host([data-variant="stacked"]) {
      gap: 5px;
      padding: 0;
      border: 0;
      border-radius: 0;
      background: none;
      outline: none;
    }
    :host([data-variant="stacked"]) label {
      font-size: 12px;
    }
    :host([data-variant="stacked"]) input {
      padding: 12px 14px;
      border: 1px solid var(--kw-border);
      border-radius: 12px;
      background: var(--kw-surface);
    }
    :host([data-variant="stacked"]) input:focus-visible {
      outline: 2px solid var(--kw-focus);
      outline-offset: 1px;
    }
  `,
})
export class KwTextField {
  private static nextId = 0;
  readonly inputId = `kw-text-field-${KwTextField.nextId++}`;

  readonly label = input.required<string>();
  readonly value = model("");
  readonly type = input<"text" | "email" | "password" | "search">("text");
  readonly variant = input<"inset" | "stacked">("inset");
  readonly placeholder = input("");
  readonly autocomplete = input<string | null>(null);
  readonly required = input(false);
}
