import { ChangeDetectionStrategy, Component, input } from "@angular/core";

import { KwStatusBar } from "../status-bar/status-bar";

/**
 * 390 × 844 phone frame the Figma "App Screens" are drawn in. Content goes in
 * the default slot, a pinned bar (bottom navigation, price bar) in `[kwFooter]`.
 */
@Component({
  selector: "kw-phone-frame",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [KwStatusBar],
  host: { class: "kw-phone-frame" },
  template: `
    @if (statusBar()) {
      <kw-status-bar />
    }
    <div class="content"><ng-content /></div>
    <ng-content select="[kwFooter]" />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      width: 390px;
      height: 844px;
      overflow: hidden;
      border: 1px solid var(--kw-border);
      border-radius: 28px;
      background: var(--kw-bg);
      color: var(--kw-text);
      box-shadow: 0 12px 28px rgb(10 15 31 / 12%);
    }
    .content {
      display: flex;
      flex: 1 0 0;
      flex-direction: column;
      min-height: 0;
      overflow: hidden;
    }
  `,
})
export class KwPhoneFrame {
  /** Hide it when the screen draws its own status bar (e.g. on a gradient header). */
  readonly statusBar = input(true);
}
