import { ChangeDetectionStrategy, Component, input } from "@angular/core";

export type KwButtonVariant =
  | "primary"
  | "ai"
  | "tonal"
  | "tonal-outline"
  | "outline"
  | "danger-outline";
export type KwButtonSize = "xl" | "lg" | "md" | "sm" | "xs";

/**
 * Button from the KursWelt design.
 * Figma: Button/Primary (node 1:76) plus the button styles of the App Screens
 * (KI-Kursberater gradient, Anmelden/Passkey tonal, Google outline, Stornieren).
 */
@Component({
  selector: "button[kwButton], a[kwButton]",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "kw-button",
    "[attr.data-variant]": "variant()",
    "[attr.data-size]": "size()",
    "[class.block]": "block()",
  },
  template: `<ng-content />`,
  styles: `
    :host {
      --kw-button-bg: var(--kw-primary);
      --kw-button-fg: var(--kw-on-primary);
      --kw-button-border: transparent;

      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 14px 24px;
      border: 1px solid var(--kw-button-border);
      border-radius: 14px;
      background: var(--kw-button-bg);
      color: var(--kw-button-fg);
      font: inherit;
      font-size: 14px;
      font-weight: 700;
      line-height: normal;
      white-space: nowrap;
      text-decoration: none;
      cursor: pointer;
      transition:
        background-color 120ms ease,
        filter 120ms ease,
        opacity 120ms ease;
    }
    :host(.block) {
      display: flex;
      width: 100%;
    }
    :host([data-variant="primary"]:hover:not(:disabled)) {
      --kw-button-bg: var(--kw-primary-hover);
    }
    :host([data-variant="ai"]) {
      --kw-button-fg: #fff;
      background: var(--kw-ai-gradient);
    }
    :host([data-variant="ai"]:hover:not(:disabled)) {
      filter: brightness(1.08);
    }
    :host([data-variant="tonal"]),
    :host([data-variant="tonal-outline"]) {
      --kw-button-bg: var(--kw-primary-soft);
      --kw-button-fg: var(--kw-primary);
    }
    :host([data-variant="tonal-outline"]) {
      --kw-button-border: color-mix(in srgb, var(--kw-primary) 45%, transparent);
    }
    :host([data-variant="outline"]),
    :host([data-variant="danger-outline"]) {
      --kw-button-bg: var(--kw-surface);
      --kw-button-fg: var(--kw-text);
      --kw-button-border: var(--kw-border);
      font-weight: 600;
    }
    :host([data-variant="danger-outline"]) {
      --kw-button-fg: var(--kw-error);
    }
    :host([data-variant="tonal"]:hover:not(:disabled)),
    :host([data-variant="tonal-outline"]:hover:not(:disabled)),
    :host([data-variant="outline"]:hover:not(:disabled)),
    :host([data-variant="danger-outline"]:hover:not(:disabled)) {
      --kw-button-bg: var(--kw-surface-2);
    }
    :host([data-size="xl"]) {
      font-size: 15px;
    }
    :host([data-size="md"]) {
      padding: 13px 16px;
    }
    :host([data-size="sm"]) {
      padding: 10px 14px;
      font-size: 13px;
    }
    :host([data-size="xs"]) {
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 12px;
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
export class KwButton {
  readonly variant = input<KwButtonVariant>("primary");
  readonly size = input<KwButtonSize>("lg");
  /** Stretch to the full width of the container. */
  readonly block = input(false);
}
