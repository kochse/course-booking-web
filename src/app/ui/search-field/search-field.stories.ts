import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwSearchField } from "./search-field";

const meta = preview.meta({
  component: KwSearchField,
  tags: ["autodocs"],
  decorators: [componentWrapperDecorator((story) => `<div style="width: 356px">${story}</div>`)],
});

export const Empty = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("searchbox", { name: "Kurse suchen" });
    await expect(input).toHaveAttribute("placeholder", "Kurse oder Themen suchen…");
    await userEvent.type(input, "SwiftUI");
    await expect(input).toHaveValue("SwiftUI");
  },
});

export const WithValue = meta.story({
  args: { value: "Figma" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("searchbox")).toHaveValue("Figma");
  },
});

export const DarkPlaceholder = meta.story({
  args: { placeholder: "Kurse, Themen oder Dozenten suchen…" },
  globals: { theme: "dark" },
});
