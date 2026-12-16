import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * Bottom sheet surface with drag handle and title. It only draws the sheet:
 * open it in a dialog (ngpDialog) to get the modal behaviour.
 * Figma: 03 · Buchungs-Sheet (node 3:165).
 */
@Component({
  selector: "kw-bottom-sheet",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "kw-bottom-sheet" },
  template: `
    <span class="handle" aria-hidden="true"></span>
    <h2 [id]="titleId()">{{ title() }}</h2>
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 12px 20px 28px;
      border-radius: 28px;
      background: var(--kw-surface);
      color: var(--kw-text);
      line-height: normal;
    }
    .handle {
      align-self: center;
      width: 40px;
      height: 4px;
      border-radius: 99px;
      background: var(--kw-border);
    }
    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
    }
  `,
})
export class KwBottomSheet {
  readonly title = input.required<string>();
  /** Id of the title, for aria-labelledby on the surrounding dialog. */
  readonly titleId = input("kw-bottom-sheet-title");
}
