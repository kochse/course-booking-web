import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";

/** Icons exported from the Figma file, served from /figma-icons. */
export const KW_FIGMA_ICONS = {
  search: { size: 16, dark: true },
  star: { size: 12, dark: false },
  "bookmark-sm": { size: 15, dark: false },
  bookmark: { size: 18, dark: false },
  back: { size: 18, dark: false },
  "check-circle": { size: 16, dark: false },
  "nav-discover": { size: 18, dark: true },
  "nav-discover-active": { size: 18, dark: true },
  "nav-dot": { size: 18, dark: true },
  "nav-dot-active": { size: 18, dark: true },
} as const;

export type KwFigmaIconName = keyof typeof KW_FIGMA_ICONS;

/**
 * Decorative icon from the Figma design. Icons with a dark-mode export swap
 * to it when `html.dark-theme` is set.
 */
@Component({
  selector: "kw-figma-icon",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "aria-hidden": "true", class: "kw-figma-icon" },
  template: `
    <img
      class="light"
      [class.swap]="hasDark()"
      alt=""
      [src]="src()"
      [width]="size()"
      [height]="size()"
    />
    @if (hasDark()) {
      <img class="dark" alt="" [src]="darkSrc()" [width]="size()" [height]="size()" />
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
    }
    img {
      display: block;
    }
    .dark {
      display: none;
    }
    :host-context(html.dark-theme) .light.swap {
      display: none;
    }
    :host-context(html.dark-theme) .dark {
      display: block;
    }
  `,
})
export class KwFigmaIcon {
  readonly icon = input.required<KwFigmaIconName>();

  readonly size = computed(() => KW_FIGMA_ICONS[this.icon()].size);
  readonly hasDark = computed(() => KW_FIGMA_ICONS[this.icon()].dark);
  readonly src = computed(() => `/figma-icons/${this.icon()}.svg`);
  readonly darkSrc = computed(() => `/figma-icons/${this.icon()}-dark.svg`);
}
