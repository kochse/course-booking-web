import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwPhoneFrame } from "./phone-frame";

const meta = preview.meta({
  component: KwPhoneFrame,
  tags: ["autodocs"],
  render: (args) => ({
    props: args,
    template: `<kw-phone-frame [statusBar]="statusBar"><p style="padding: 16px">Inhalt</p></kw-phone-frame>`,
  }),
});

export const WithStatusBar = meta.story({
  args: { statusBar: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Inhalt")).toBeVisible();
    await expect(canvas.getByText("21:30")).toBeInTheDocument();
  },
});

export const WithoutStatusBar = meta.story({
  args: { statusBar: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText("21:30")).toBeNull();
  },
});
