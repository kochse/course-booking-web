import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect, fn } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { COMPOSE_COURSE } from "../course";
import { KwCourseHero } from "./course-hero";

const meta = preview.meta({
  component: KwCourseHero,
  tags: ["autodocs"],
  args: {
    course: COMPOSE_COURSE,
    level: "Fortgeschritten",
    bookmarked: true,
    back: fn(),
    bookmarkToggle: fn(),
  },
  decorators: [componentWrapperDecorator((story) => `<div style="width: 390px">${story}</div>`)],
});

export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: COMPOSE_COURSE.title }),
    ).toBeVisible();
    await expect(canvas.getByText("Fortgeschritten")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Zurück" }));
    await expect(args.back).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("button", { name: "Von der Merkliste entfernen" }));
    await expect(args.bookmarkToggle).toHaveBeenCalledWith(false);
  },
});

export const WithoutLevel = meta.story({ args: { level: undefined, bookmarked: false } });
