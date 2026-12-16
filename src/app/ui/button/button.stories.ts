import { expect, fn } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwButton } from "./button";

const meta = preview
  .type<{ args: { label: string; disabled: boolean; click: () => void } }>()
  .meta({
    component: KwButton,
    tags: ["autodocs"],
    args: {
      label: "Platz buchen",
      variant: "primary",
      size: "lg",
      block: false,
      disabled: false,
      click: fn(),
    },
    render: (args) => ({
      props: args,
      template: `<button kwButton type="button" [variant]="variant" [size]="size" [block]="block" [disabled]="disabled" (click)="click()">{{ label }}</button>`,
    }),
  });

export const Primary = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Platz buchen" });
    await userEvent.click(button);
    await expect(args.click).toHaveBeenCalledOnce();
  },
});

export const EmptyStateAction = meta.story({
  args: { label: "Kurse entdecken" },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("button", { name: "Platz buchen" })).toBeDisabled();
    await expect(args.click).not.toHaveBeenCalled();
  },
});

export const AsLink = meta.story({
  args: { label: "Zu meinen Buchungen" },
  render: (args) => ({
    props: args,
    template: `<a kwButton href="#bookings">{{ label }}</a>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Zu meinen Buchungen" })).toHaveAttribute(
      "href",
      "#bookings",
    );
  },
});

export const AiGradient = meta.story({
  args: { label: "✨  KI-Kursberater fragen", variant: "ai", size: "sm", block: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /KI-Kursberater fragen/ }));
    await expect(args.click).toHaveBeenCalledOnce();
  },
});

export const TonalOutline = meta.story({
  args: { label: "Anmelden", variant: "tonal-outline", size: "sm", block: true },
});

export const Tonal = meta.story({
  args: { label: "Mit Passkey anmelden", variant: "tonal", size: "md", block: true },
});

export const Outline = meta.story({
  args: { label: "G   Mit Google fortfahren", variant: "outline", size: "md", block: true },
});

export const DangerOutline = meta.story({
  args: { label: "Stornieren", variant: "danger-outline", size: "xs" },
});

export const BlockSubmit = meta.story({
  args: { label: "Mit Passwort anmelden", size: "xl", block: true },
});
