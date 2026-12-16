import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect, fn } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwPriceBar } from "./price-bar";

const meta = preview.meta({
  component: KwPriceBar,
  tags: ["autodocs"],
  args: { price: 249, action: fn() },
  decorators: [componentWrapperDecorator((story) => `<div style="width: 388px">${story}</div>`)],
});

export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText("249 €")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Platz buchen" }));
    await expect(args.action).toHaveBeenCalledOnce();
  },
});

export const Disabled = meta.story({
  args: { disabled: true, actionLabel: "Ausgebucht" },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("button", { name: "Ausgebucht" })).toBeDisabled();
    await expect(args.action).not.toHaveBeenCalled();
  },
});
