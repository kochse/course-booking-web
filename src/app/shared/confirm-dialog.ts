import { DIALOG_DATA, Dialog, DialogRef } from "@angular/cdk/dialog";
import { Component, inject } from "@angular/core";
import { firstValueFrom } from "rxjs";

import { openDialog } from "../ui/dialog";

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

@Component({
  selector: "kw-confirm-dialog",
  host: { role: "alertdialog" },
  template: `
    <div class="dialog">
      <div class="dialog-head">
        <h2 [id]="titleId">{{ data.title }}</h2>
      </div>
      <p class="message">{{ data.message }}</p>
      <div class="dialog-actions">
        <button class="btn" type="button" (click)="ref.close(false)">Abbrechen</button>
        <button
          class="btn"
          [class.primary]="!data.danger"
          [class.danger]="data.danger"
          [class.solid]="data.danger"
          type="button"
          (click)="ref.close(true)"
        >
          {{ data.confirmLabel ?? "Bestätigen" }}
        </button>
      </div>
    </div>
  `,
  styles: `
    .message {
      margin: 0;
    }
  `,
})
export class ConfirmDialog {
  protected readonly data = inject<ConfirmDialogData>(DIALOG_DATA);
  protected readonly ref = inject<DialogRef<boolean>>(DialogRef);
  protected readonly titleId = "kw-confirm-title";
}

export async function confirmDialog(dialog: Dialog, data: ConfirmDialogData): Promise<boolean> {
  const ref = openDialog<boolean, ConfirmDialogData, ConfirmDialog>(dialog, ConfirmDialog, {
    data,
    width: "420px",
    ariaLabelledBy: "kw-confirm-title",
    role: "alertdialog",
  });
  return Boolean(await firstValueFrom(ref.closed));
}
