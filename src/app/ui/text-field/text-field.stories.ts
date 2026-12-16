import { componentWrapperDecorator } from "@storybook/angular-vite";
import { expect } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwTextField } from "./text-field";

const meta = preview.meta({
  component: KwTextField,
  tags: ["autodocs"],
  decorators: [componentWrapperDecorator((story) => `<div style="width: 348px">${story}</div>`)],
});

export const Inset = meta.story({
  args: { label: "Vollständiger Name", value: "Sebastian Koch", autocomplete: "name" },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("Vollständiger Name");
    await expect(input).toHaveValue("Sebastian Koch");
    await userEvent.clear(input);
    await userEvent.type(input, "Alex Muster");
    await expect(input).toHaveValue("Alex Muster");
  },
});

export const InsetEmpty = meta.story({
  args: { label: "Notiz an die Kursleitung (optional)", placeholder: "z. B. Vorkenntnisse" },
});

export const Stacked = meta.story({
  args: { label: "Benutzername oder E-Mail", value: "sebastian.koch", variant: "stacked" },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Benutzername oder E-Mail")).toHaveValue("sebastian.koch");
  },
});

export const Password = meta.story({
  args: { label: "Passwort", value: "geheim1234", type: "password", variant: "stacked" },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Passwort")).toHaveAttribute("type", "password");
  },
});
