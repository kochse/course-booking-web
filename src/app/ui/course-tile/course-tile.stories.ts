import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect, fn } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { COMPOSE_COURSE, FIGMA_COURSE } from "../course";
import { KwCourseTile } from "./course-tile";

const meta = preview.meta({
  component: KwCourseTile,
  tags: ["autodocs"],
  args: { course: COMPOSE_COURSE, bookmarked: true, bookmarkToggle: fn() },
  decorators: [componentWrapperDecorator((story) => `<div style="width: 356px">${story}</div>`)],
});

export const Bookmarked = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: COMPOSE_COURSE.title })).toBeVisible();
    await expect(canvas.getByText("13 Plätze frei")).toBeVisible();
    await expect(canvas.getByText("249 €")).toBeVisible();
    const button = canvas.getByRole("button", { name: "Von der Merkliste entfernen" });
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(button);
    await expect(args.bookmarkToggle).toHaveBeenCalledWith(false);
  },
});

export const NotBookmarked = meta.story({
  args: { course: FIGMA_COURSE, bookmarked: false },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Merken" }));
    await expect(args.bookmarkToggle).toHaveBeenCalledWith(true);
  },
});

export const LowSeats = meta.story({
  args: { course: { ...COMPOSE_COURSE, seats: 3 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Nur noch 3 frei")).toBeVisible();
  },
});

export const SoldOut = meta.story({
  args: { course: { ...FIGMA_COURSE, seats: 0 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Ausgebucht")).toBeVisible();
  },
});
