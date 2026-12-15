import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwSeatPill } from "./seat-pill";

const meta = preview.meta({
  component: KwSeatPill,
  tags: ["autodocs"],
  argTypes: {
    seats: { control: { type: "number", min: 0 } },
    lowThreshold: { control: { type: "number", min: 0 } },
  },
});

export const Available = meta.story({
  args: { seats: 13 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("13 Plätze frei")).toBeVisible();
  },
});

export const LowSeats = meta.story({
  args: { seats: 3 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Nur noch 3 frei")).toBeVisible();
  },
});

export const LastSeat = meta.story({
  args: { seats: 1 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Nur noch 1 frei")).toBeVisible();
  },
});

export const SoldOut = meta.story({
  args: { seats: 0 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Ausgebucht")).toBeVisible();
  },
});

export const CustomThreshold = meta.story({
  args: { seats: 5, lowThreshold: 5 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Nur noch 5 frei")).toBeVisible();
  },
});
