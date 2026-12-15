import type { Type } from "@angular/core";
import { NgpDialogManager, NgpDialogRef } from "ng-primitives/dialog";

export interface KwDialogOptions<D> {
  data?: D;
  id?: string;
  role?: "dialog" | "alertdialog";
}

/**
 * Opens a component as a modal ng-primitives dialog with shared defaults.
 * The component renders its own `ngpDialogOverlay` / `ngpDialog` markup
 * (see `.kw-overlay` / `.kw-dialog` in styles.scss).
 */
export function openDialog<R = unknown, D = unknown>(
  manager: NgpDialogManager,
  component: Type<unknown>,
  options: KwDialogOptions<D> = {},
): NgpDialogRef<D, R> {
  return manager.open(component, {
    modal: true,
    closeOnEscape: true,
    closeOnOutsideClick: true,
    closeOnNavigation: true,
    ...options,
  }) as NgpDialogRef<D, R>;
}
