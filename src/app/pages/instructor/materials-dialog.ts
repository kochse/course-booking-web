import { DecimalPipe } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MAT_DIALOG_DATA, MatDialogModule } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatListModule } from "@angular/material/list";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

import { Api, enc } from "../../core/api";
import type { Course, CourseMaterial } from "../../core/models";
import { KursweltStore } from "../../core/store";

@Component({
  selector: "kw-materials-dialog",
  imports: [
    DecimalPipe,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title>Kursunterlagen (R2)</h2>
    <mat-dialog-content>
      <p class="muted">{{ course.title }}</p>

      <form class="upload" (ngSubmit)="upload()">
        <mat-form-field subscriptSizing="dynamic">
          <mat-label>Titel (optional)</mat-label>
          <input matInput name="title" [(ngModel)]="title" />
        </mat-form-field>
        <div class="file-row">
          <input #fileInput type="file" hidden (change)="onFile(fileInput.files)" />
          <button mat-stroked-button type="button" (click)="fileInput.click()">
            <mat-icon>attach_file</mat-icon>
            {{ file()?.name ?? "Datei auswählen" }}
          </button>
          <button mat-flat-button type="submit" [disabled]="busy() || !file()">
            <mat-icon>cloud_upload</mat-icon>
            {{ busy() ? "Lade hoch…" : "In R2 hochladen" }}
          </button>
        </div>
      </form>

      @if (loading()) {
        <div class="center-spinner"><mat-spinner diameter="32" /></div>
      } @else if (materials().length === 0) {
        <p class="muted">Noch keine Unterlagen hochgeladen.</p>
      } @else {
        <mat-list>
          @for (m of materials(); track m.id) {
            <mat-list-item>
              <mat-icon matListItemIcon>description</mat-icon>
              <span matListItemTitle>{{ m.title }}</span>
              <span matListItemLine
                >{{ m.fileName }} · {{ m.sizeBytes / 1024 | number: "1.1-1" }} KB</span
              >
              <button
                mat-icon-button
                matListItemMeta
                type="button"
                class="danger"
                (click)="remove(m)"
                aria-label="Unterlage löschen"
              >
                <mat-icon>delete</mat-icon>
              </button>
            </mat-list-item>
          }
        </mat-list>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" mat-dialog-close>Schließen</button>
    </mat-dialog-actions>
  `,
  styles: `
    .upload {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 12px;
      margin-bottom: 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface-container-low);
    }
    .file-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: space-between;
    }
    .file-row button:first-of-type {
      max-width: 260px;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .danger {
      color: var(--mat-sys-error);
    }
  `,
})
export class MaterialsDialog {
  private readonly api = inject(Api);
  private readonly store = inject(KursweltStore);
  protected readonly course = inject<Course>(MAT_DIALOG_DATA);

  protected readonly materials = signal<CourseMaterial[]>([]);
  protected readonly loading = signal(true);
  protected readonly title = signal("");
  protected readonly file = signal<File | null>(null);
  protected readonly busy = signal(false);

  constructor() {
    void this.load();
  }

  private async load() {
    try {
      const res = await this.api.get<{ materials: CourseMaterial[] }>(
        `/api/courses/${enc(this.course.id)}/materials`,
        this.store.token(),
      );
      if (res.ok) this.materials.set(res.data.materials ?? []);
    } catch {
      this.store.showToast("Unterlagen konnten nicht geladen werden.");
    } finally {
      this.loading.set(false);
    }
  }

  protected onFile(files: FileList | null) {
    this.file.set(files?.[0] ?? null);
  }

  protected async upload() {
    const file = this.file();
    const token = this.store.token();
    if (!file || !token || this.busy()) return;
    this.busy.set(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (this.title().trim()) fd.append("title", this.title().trim());
      const res = await this.api.post<{ material: CourseMaterial }>(
        `/api/admin/courses/${enc(this.course.id)}/materials`,
        fd,
        token,
      );
      const material = res.data.material;
      if (!res.ok || !material) {
        this.store.showToast(res.data.error || "Upload fehlgeschlagen.");
        return;
      }
      this.materials.update((list) => [material, ...list]);
      this.title.set("");
      this.file.set(null);
      this.store.showToast(`Unterlage "${material.title}" hochgeladen!`);
    } catch {
      this.store.showToast("Upload fehlgeschlagen (Netzwerkfehler).");
    } finally {
      this.busy.set(false);
    }
  }

  protected async remove(m: CourseMaterial) {
    const token = this.store.token();
    if (!token) return;
    try {
      const res = await this.api.delete(
        `/api/admin/courses/${enc(this.course.id)}/materials/${enc(m.id)}`,
        token,
      );
      if (res.ok) {
        this.materials.update((list) => list.filter((x) => x.id !== m.id));
        this.store.showToast("Kursunterlage gelöscht");
      } else {
        this.store.showToast(res.data.error || "Löschen fehlgeschlagen.");
      }
    } catch {
      this.store.showToast("Löschen fehlgeschlagen (Netzwerkfehler).");
    }
  }
}
