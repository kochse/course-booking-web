import { NgpDialog, NgpDialogOverlay, NgpDialogTitle, injectDialogRef } from "ng-primitives/dialog";
import { Component } from "@angular/core";
import { NgpDialogManager } from "ng-primitives/dialog";
import { firstValueFrom } from "rxjs";

import { openDialog } from "../ui/dialog";

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

@Component({
  imports: [NgpDialog, NgpDialogOverlay, NgpDialogTitle],
  selector: "kw-confirm-dialog",
  template: `
    <div ngpDialogOverlay class="kw-overlay">
      <div ngpDialog class="kw-dialog" ngpDialogRole="alertdialog" style="--kw-dialog-width: 420px">
        <div class="dialog">
          <div class="dialog-head">
            <h2 ngpDialogTitle [id]="titleId">{{ data.title }}</h2>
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
  protected readonly data = injectDialogRef<ConfirmDialogData>().data;
  protected readonly ref = injectDialogRef<unknown, boolean>();
  protected readonly titleId = "kw-confirm-title";
}

export async function confirmDialog(
  dialog: NgpDialogManager,
  data: ConfirmDialogData,
): Promise<boolean> {
  const ref = openDialog<boolean, ConfirmDialogData>(dialog, ConfirmDialog, {
    data,
    role: "alertdialog",
  });
  return Boolean((await firstValueFrom(ref.closed)).result);
}
