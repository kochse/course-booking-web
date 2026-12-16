import { ChangeDetectionStrategy, Component, input } from "@angular/core";

import { KwFigmaIcon } from "../figma-icon/figma-icon";

/** "Das erwartet dich" checklist. Figma: 02 · Kursdetails (node 3:128). */
@Component({
  selector: "kw-highlight-list",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [KwFigmaIcon],
  template: `
    <h2>{{ title() }}</h2>
    <ul>
      @for (item of items(); track item) {
        <li><kw-figma-icon icon="check-circle" />{{ item }}</li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 6px;
      line-height: normal;
    }
    h2 {
      margin: 0;
      font-size: 15px;
      font-weight: 700;
    }
    ul {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
    }
  `,
})
export class KwHighlightList {
  readonly title = input("Das erwartet dich");
  readonly items = input.required<string[]>();
}
