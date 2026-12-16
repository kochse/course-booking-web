import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwSessionPicker, type KwSessionOption } from "./session-picker";

const sessions: KwSessionOption[] = [
  {
    id: "dec",
    dateLabel: "Sa, 12. Dez – So, 13. Dez",
    timeLabel: "10:00 – 16:00 Uhr",
    location: "Online Live (Zoom)",
    seats: 3,
  },
  {
    id: "jan",
    dateLabel: "Sa, 16. Jan – So, 17. Jan",
    timeLabel: "10:00 – 16:00 Uhr",
    location: "Online Live (Zoom)",
    seats: 10,
  },
];

const meta = preview.meta({
  component: KwSessionPicker,
  tags: ["autodocs"],
  args: { sessions, value: "dec" },
  decorators: [componentWrapperDecorator((story) => `<div style="width: 356px">${story}</div>`)],
});

export const FirstSelected = meta.story({
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole("radiogroup", { name: "Termin auswählen" });
    await expect(group).toBeVisible();
    const [dec, jan] = canvas.getAllByRole("radio");
    await expect(dec).toHaveAttribute("aria-checked", "true");
    await userEvent.click(jan);
    await expect(jan).toHaveAttribute("aria-checked", "true");
    await expect(dec).toHaveAttribute("aria-checked", "false");
  },
});

export const NothingSelected = meta.story({ args: { value: null } });

export const SoldOutSession = meta.story({
  args: { sessions: [sessions[0], { ...sessions[1], seats: 0 }] },
  play: async ({ canvas }) => {
    const [, jan] = canvas.getAllByRole("radio");
    await expect(jan).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByText("Ausgebucht")).toBeVisible();
  },
});
