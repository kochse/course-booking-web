import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwQuantityStepper } from "./quantity-stepper";

const meta = preview.meta({
  component: KwQuantityStepper,
  tags: ["autodocs"],
  args: { hint: "Noch 3 frei", value: 1, min: 1, max: 3 },
  decorators: [componentWrapperDecorator((story) => `<div style="width: 348px">${story}</div>`)],
});

export const AtMinimum = meta.story({
  play: async ({ canvas, userEvent }) => {
    const less = canvas.getByRole("button", { name: "Weniger" });
    const more = canvas.getByRole("button", { name: "Mehr" });
    await expect(less).toBeDisabled();
    await userEvent.click(more);
    await userEvent.click(more);
    await expect(canvas.getByText("3")).toBeVisible();
    await expect(more).toBeDisabled();
    await expect(less).toBeEnabled();
  },
});

export const AtMaximum = meta.story({
  args: { value: 3 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Mehr" })).toBeDisabled();
  },
});
