import { expect, fn } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwButton } from "./button";

const meta = preview
  .type<{ args: { label: string; disabled: boolean; click: () => void } }>()
  .meta({
    component: KwButton,
    tags: ["autodocs"],
    args: { label: "Platz buchen", disabled: false, click: fn() },
    render: (args) => ({
      props: args,
      template: `<button kwButton type="button" [disabled]="disabled" (click)="click()">{{ label }}</button>`,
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
