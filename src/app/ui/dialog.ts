import { Dialog, DialogConfig, DialogRef } from "@angular/cdk/dialog";
import type { ComponentType } from "@angular/cdk/portal";

/** Shared defaults for CDK dialogs (backdrop, width, focus handling). */
export function openDialog<R, D, C>(
  dialog: Dialog,
  component: ComponentType<C>,
  config: Partial<DialogConfig<D, DialogRef<R, C>>> = {},
): DialogRef<R, C> {
  return dialog.open<R, D, C>(component, {
    hasBackdrop: true,
    backdropClass: "cdk-overlay-dark-backdrop",
    maxWidth: "95vw",
    width: "480px",
    autoFocus: "first-tabbable",
    restoreFocus: true,
    ariaModal: true,
    ...config,
  });
}
