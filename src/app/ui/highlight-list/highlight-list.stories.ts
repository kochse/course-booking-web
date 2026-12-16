import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwHighlightList } from "./highlight-list";

const meta = preview.meta({ component: KwHighlightList, tags: ["autodocs"] });

export const Default = meta.story({
  args: {
    items: [
      "Unidirektionaler Datenfluss & UI-Performance",
      "Design-Systeme, Motion & adaptive Layouts",
      "Inklusive Code-Reviews & Teilnahmezertifikat",
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Das erwartet dich" })).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
});
