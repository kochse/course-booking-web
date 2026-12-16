import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwBottomSheet } from "./bottom-sheet";

const meta = preview.meta({
  component: KwBottomSheet,
  tags: ["autodocs"],
  render: (args) => ({
    props: args,
    template: `
      <kw-bottom-sheet [title]="title" style="width: 388px">
        <p style="margin: 0">Inhalt des Sheets</p>
      </kw-bottom-sheet>
    `,
  }),
});

export const Default = meta.story({
  args: { title: "Kursplatz buchen" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Kursplatz buchen" })).toBeVisible();
    await expect(canvas.getByText("Inhalt des Sheets")).toBeVisible();
  },
});
