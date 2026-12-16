import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwInstructorCard } from "./instructor-card";

const meta = preview.meta({ component: KwInstructorCard, tags: ["autodocs"] });

export const WithTitle = meta.story({
  args: { name: "Dr. Lukas Brenner", headline: "Principal Mobile Engineer" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("LB")).toBeVisible();
    await expect(canvas.getByText("Dr. Lukas Brenner")).toBeVisible();
  },
});

export const SingleName = meta.story({
  args: { name: "Miriam", headline: "Design Lead" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("M", { exact: true })).toBeVisible();
  },
});
