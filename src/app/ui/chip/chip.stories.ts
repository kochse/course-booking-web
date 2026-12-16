import { moduleMetadata } from "@storybook/angular-vite";
import { NgpToggleGroup, NgpToggleGroupItem } from "ng-primitives/toggle-group";
import { expect, fn } from "storybook/test";

import preview from "../../../../.storybook/preview";
import { KwChip } from "./chip";

const meta = preview.type<{ args: { label: string; click: () => void } }>().meta({
  component: KwChip,
  tags: ["autodocs"],
  args: { label: "Entwicklung", variant: "filter", selected: false, click: fn() },
  render: (args) => ({
    props: args,
    template: `<button kwChip [variant]="variant" [selected]="selected" (click)="click()">{{ label }}</button>`,
  }),
});

export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const chip = canvas.getByRole("button", { name: "Entwicklung" });
    await expect(chip).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(chip);
    await expect(args.click).toHaveBeenCalledOnce();
  },
});

export const Selected = meta.story({
  args: { label: "Alle", selected: true },
  play: async ({ canvas }) => {
    const chip = canvas.getByRole("button", { name: "Alle" });
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(chip).toHaveAttribute("data-selected");
  },
});

export const InToggleGroup = meta
  .type<{ args: { categories: string[]; value: string[] } }>()
  .story({
    decorators: [moduleMetadata({ imports: [NgpToggleGroup, NgpToggleGroupItem] })],
    args: { categories: ["Alle", "Entwicklung", "Design", "Business"], value: ["Alle"] },
    render: (args) => ({
      props: args,
      template: `
      <div
        ngpToggleGroup
        aria-label="Kategorie"
        style="display: flex; gap: 8px"
        [ngpToggleGroupAllowDeselection]="false"
        [(ngpToggleGroupValue)]="value"
      >
        @for (cat of categories; track cat) {
          <button kwChip ngpToggleGroupItem [ngpToggleGroupItemValue]="cat">{{ cat }}</button>
        }
      </div>
    `,
    }),
    play: async ({ canvas, userEvent }) => {
      const all = canvas.getByRole("radio", { name: "Alle" });
      const design = canvas.getByRole("radio", { name: "Design" });
      await expect(all).toHaveAttribute("data-selected");
      await userEvent.click(design);
      await expect(design).toHaveAttribute("data-selected");
      await expect(design).toHaveAttribute("aria-checked", "true");
      await expect(all).not.toHaveAttribute("data-selected");
    },
  });

export const Suggestion = meta.story({
  args: { label: "Mobile-Apps", variant: "suggestion", selected: undefined },
  play: async ({ args, canvas, userEvent }) => {
    const chip = canvas.getByRole("button", { name: "Mobile-Apps" });
    await expect(chip).not.toHaveAttribute("aria-pressed");
    await userEvent.click(chip);
    await expect(args.click).toHaveBeenCalledOnce();
  },
});
