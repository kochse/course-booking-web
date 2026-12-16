import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwAiRecommendation } from "./ai-recommendation";

const meta = preview.meta({
  component: KwAiRecommendation,
  tags: ["autodocs"],
  decorators: [componentWrapperDecorator((story) => `<div style="width: 352px">${story}</div>`)],
});

export const BestMatch = meta.story({
  args: {
    recommendation: {
      match: 98,
      price: 249,
      title: "Jetpack Compose & SwiftUI Masterclass",
      reason: "Direkter Praxis-Fokus auf moderne deklarative Mobile-UIs & State-Management.",
      meta: "Entwicklung · Fortgeschritten · 12 Plätze frei",
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("98 % Match")).toBeVisible();
    await expect(
      canvas.getByRole("heading", { name: "Jetpack Compose & SwiftUI Masterclass" }),
    ).toBeVisible();
  },
});

export const Complement = meta.story({
  args: {
    recommendation: {
      match: 88,
      price: 189,
      title: "UI/UX Design Systeme in Figma",
      reason: "Ideale Ergänzung für sauberes Design-System-Handoff in Mobile-Teams.",
      meta: "Design · Einsteiger · 7 Plätze frei",
    },
  },
});
