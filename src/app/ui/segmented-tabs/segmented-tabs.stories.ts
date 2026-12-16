import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwSegmentedTabs } from "./segmented-tabs";

const meta = preview.meta({
  component: KwSegmentedTabs,
  tags: ["autodocs"],
  args: {
    label: "Anmeldeart",
    value: "login",
    options: [
      { value: "login", label: "Anmelden" },
      { value: "register", label: "Konto erstellen" },
    ],
  },
  decorators: [componentWrapperDecorator((story) => `<div style="width: 348px">${story}</div>`)],
});

export const Login = meta.story({
  play: async ({ canvas, userEvent }) => {
    const login = canvas.getByRole("radio", { name: "Anmelden" });
    const register = canvas.getByRole("radio", { name: "Konto erstellen" });
    await expect(login).toHaveAttribute("aria-checked", "true");
    await userEvent.click(register);
    await expect(register).toHaveAttribute("aria-checked", "true");
    await userEvent.click(register);
    await expect(register).toHaveAttribute("aria-checked", "true");
  },
});

export const Register = meta.story({ args: { value: "register" } });
