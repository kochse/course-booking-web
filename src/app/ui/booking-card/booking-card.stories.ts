import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect, fn } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwBookingCard, type KwBooking } from "./booking-card";

const booking: KwBooking = {
  code: "KW-4821",
  status: "confirmed",
  courseTitle: "Jetpack Compose & SwiftUI Masterclass",
  dateLabel: "Sa, 12. Dez – So, 13. Dez · 10:00 – 16:00 Uhr",
  location: "Online Live (Zoom)",
  attendee: "Sebastian Koch",
  seats: 1,
  note: "Freue mich auf den Material-3-Teil!",
  price: 249,
  bookedOnLabel: "03. Dez",
};

const meta = preview.meta({
  component: KwBookingCard,
  tags: ["autodocs"],
  args: { booking, cancel: fn() },
  decorators: [componentWrapperDecorator((story) => `<div style="width: 356px">${story}</div>`)],
});

export const Confirmed = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText("Bestätigt")).toBeVisible();
    await expect(canvas.getByText("Notiz: Freue mich auf den Material-3-Teil!")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Stornieren" }));
    await expect(args.cancel).toHaveBeenCalledOnce();
  },
});

export const WithoutNote = meta.story({
  args: { booking: { ...booking, note: undefined, seats: 2, price: 498 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Sebastian Koch · 2 Plätze")).toBeVisible();
    await expect(canvas.queryByText(/Notiz:/)).toBeNull();
  },
});

export const Cancelled = meta.story({
  args: { booking: { ...booking, status: "cancelled" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Storniert")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Stornieren" })).toBeNull();
  },
});
