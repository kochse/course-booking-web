import { ChangeDetectionStrategy, Component } from "@angular/core";

/**
 * Primary call-to-action button used for booking and empty-state actions.
 * Figma: KursWelt Design System › Button/Primary (node 1:76).
 */
@Component({
  selector: "button[kwButton], a[kwButton]",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "kw-button" },
  template: `<ng-content />`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 14px 24px;
      border: 0;
      border-radius: 14px;
      background: var(--kw-primary);
      color: var(--kw-on-primary);
      font: inherit;
      font-size: 14px;
      font-weight: 700;
      line-height: normal;
      white-space: nowrap;
      text-decoration: none;
      cursor: pointer;
      transition:
        background-color 120ms ease,
        opacity 120ms ease;
    }
    :host(:hover:not(:disabled)) {
      background: var(--kw-primary-hover);
    }
    :host(:focus-visible) {
      outline: 2px solid var(--kw-focus);
      outline-offset: 2px;
    }
    :host(:disabled) {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
})
export class KwButton {}
