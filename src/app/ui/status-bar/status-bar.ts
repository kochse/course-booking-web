import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/** Mock phone status bar from the Figma screens (time, network, battery). */
@Component({
  selector: "kw-status-bar",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "aria-hidden": "true", "[attr.data-tone]": "tone()" },
  template: `<span class="time">{{ time() }}</span><span class="signal">5G&nbsp;&nbsp;100%</span>`,
  styles: `
    :host {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 22px 8px;
      color: var(--kw-text);
      font-weight: 600;
      line-height: normal;
    }
    :host([data-tone="on-color"]) {
      padding: 0 4px 8px;
      color: #fff;
    }
    .time {
      font-size: 13px;
    }
    .signal {
      font-size: 12px;
    }
  `,
})
export class KwStatusBar {
  readonly time = input("21:30");
  /** `on-color` for the white status bar on top of a gradient header. */
  readonly tone = input<"default" | "on-color">("default");
}
