import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KW_FIGMA_ICONS, KwFigmaIcon, type KwFigmaIconName } from "./figma-icon";

const meta = preview.meta({
  component: KwFigmaIcon,
  tags: ["autodocs"],
  argTypes: { icon: { control: "select", options: Object.keys(KW_FIGMA_ICONS) } },
});

export const Search = meta.story({ args: { icon: "search" } });

export const Star = meta.story({ args: { icon: "star" } });

export const AllIcons = meta.type<{ args: { names: KwFigmaIconName[] } }>().story({
  args: { icon: "search", names: Object.keys(KW_FIGMA_ICONS) as KwFigmaIconName[] },
  render: (args) => ({
    props: args,
    template: `
        <div style="display: flex; gap: 16px; align-items: center; padding: 12px; background: #334155; border-radius: 12px">
          @for (n of names; track n) { <kw-figma-icon [icon]="n" [attr.title]="n" /> }
        </div>
      `,
  }),
  play: async ({ canvasElement }) => {
    const images = canvasElement.querySelectorAll<HTMLImageElement>("img.light");
    await expect(images).toHaveLength(Object.keys(KW_FIGMA_ICONS).length);
    for (const img of images) {
      await expect(img.closest("kw-figma-icon")).toHaveAttribute("aria-hidden", "true");
    }
  },
});
