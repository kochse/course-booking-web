import { componentWrapperDecorator } from "@storybook/angular-vite";
import preview from "../../../../.storybook/preview";
import { KwStatusBar } from "./status-bar";

const meta = preview.meta({ component: KwStatusBar, tags: ["autodocs"] });

export const Default = meta.story({ args: { time: "21:30" } });

export const OnColor = meta.story({
  args: { time: "21:30", tone: "on-color" },
  decorators: [
    componentWrapperDecorator(
      (story) =>
        `<div style="padding: 12px 16px; background: linear-gradient(124deg, #1a56db, #0e9f6e)">${story}</div>`,
    ),
  ],
});
