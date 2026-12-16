import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";

import { KwFigmaIcon } from "../figma-icon/figma-icon";

/** Course search field. Figma: 01 · Kurskatalog (node 3:13). */
@Component({
  selector: "kw-search-field",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [KwFigmaIcon],
  template: `
    <label class="search">
      <kw-figma-icon icon="search" />
      <span class="cdk-visually-hidden">{{ label() }}</span>
      <input
        type="search"
        [placeholder]="placeholder()"
        [value]="value()"
        (input)="value.set($any($event.target).value)"
      />
    </label>
  `,
  styles: `
    :host {
      display: block;
    }
    .search {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 11px 14px;
      border: 1px solid var(--kw-border);
      border-radius: 14px;
      background: var(--kw-surface);
      cursor: text;
    }
    .search:focus-within {
      outline: 2px solid var(--kw-focus);
      outline-offset: 1px;
    }
    input {
      flex: 1;
      min-width: 0;
      padding: 0;
      border: 0;
      background: none;
      color: var(--kw-text);
      font: inherit;
      font-size: 13px;
      line-height: normal;
      outline: none;
    }
    input::placeholder {
      color: var(--kw-text-muted);
      opacity: 1;
    }
  `,
})
export class KwSearchField {
  readonly value = model("");
  readonly label = input("Kurse suchen");
  readonly placeholder = input("Kurse oder Themen suchen…");
}
