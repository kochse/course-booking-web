import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect, fn } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwBottomNav } from "./bottom-nav";

const meta = preview.meta({
  component: KwBottomNav,
  tags: ["autodocs"],
  args: { select: fn() },
  decorators: [componentWrapperDecorator((story) => `<div style="width: 388px">${story}</div>`)],
});

export const Discover = meta.story({
  args: { active: "discover" },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole("button", { name: "Entdecken" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Merkliste (2)" }));
    await expect(args.select).toHaveBeenCalledWith("bookmarks");
  },
});

export const Bookings = meta.story({
  args: { active: "bookings" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Buchungen (1)" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
});

export const Bookmarks = meta.story({ args: { active: "bookmarks" } });

export const Dark = meta.story({ args: { active: "discover" }, globals: { theme: "dark" } });
