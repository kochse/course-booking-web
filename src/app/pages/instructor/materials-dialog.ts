import { NgpDialog, NgpDialogOverlay, NgpDialogTitle, injectDialogRef } from "ng-primitives/dialog";
import { DecimalPipe } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { Api, enc } from "../../core/api";
import type { Course, CourseMaterial } from "../../core/models";
import { KursweltStore } from "../../core/store";

@Component({
  selector: "kw-materials-dialog",
  imports: [NgpDialog, NgpDialogOverlay, NgpDialogTitle, DecimalPipe, FormsModule],
  template: `
    <div ngpDialogOverlay class="kw-overlay">
      <div ngpDialog class="kw-dialog" style="--kw-dialog-width: 560px">
        <div class="dialog">
          <div class="dialog-head">
            <div>
              <h2 ngpDialogTitle id="kw-materials-title">Kursunterlagen (R2)</h2>
              <p>{{ course.title }}</p>
            </div>
            <button
              class="btn icon-only"
              type="button"
              (click)="ref.close()"
              aria-label="Schließen"
            >
              <span class="icon" aria-hidden="true">close</span>
            </button>
          </div>

          <form class="upload" (ngSubmit)="upload()">
            <label class="field">
              Titel (optional)
              <input class="input" name="title" [(ngModel)]="title" />
            </label>
            <div class="file-row">
              <input
                #fileInput
                id="kw-material-file"
                type="file"
                class="cdk-visually-hidden"
                (change)="onFile(fileInput.files)"
              />
              <label for="kw-material-file" class="btn outline file-btn">
                <span class="icon" aria-hidden="true">attach_file</span>
                <span class="file-name">{{ file()?.name ?? "Datei auswählen" }}</span>
              </label>
              <button class="btn primary" type="submit" [disabled]="busy() || !file()">
                <span class="icon" aria-hidden="true">cloud_upload</span>
                {{ busy() ? "Lade hoch…" : "In R2 hochladen" }}
              </button>
            </div>
          </form>

          @if (loading()) {
            <div class="center-spinner">
              <span class="spinner lg" role="progressbar" aria-label="Lade Unterlagen"></span>
            </div>
          } @else if (materials().length === 0) {
            <p class="muted">Noch keine Unterlagen hochgeladen.</p>
          } @else {
            <ul class="list">
              @for (m of materials(); track m.id) {
                <li>
                  <span class="icon" aria-hidden="true">description</span>
                  <div class="grow">
                    <strong>{{ m.title }}</strong>
                    <small class="muted"
                      >{{ m.fileName }} · {{ m.sizeBytes / 1024 | number: "1.1-1" }} KB</small
                    >
                  </div>
                  <button
                    class="btn icon-only danger"
                    type="button"
                    (click)="remove(m)"
                    [attr.aria-label]="'Unterlage ' + m.title + ' löschen'"
                  >
                    <span class="icon" aria-hidden="true">delete</span>
                  </button>
                </li>
              }
            </ul>
          }

          <div class="dialog-actions">
            <button class="btn" type="button" (click)="ref.close()">Schließen</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    .upload {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 14px;
      border-radius: 16px;
      background: var(--kw-surface-2);
    }
    .file-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: space-between;
    }
    .file-btn {
      max-width: 280px;
    }
    .file-name {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .file-row:has(input:focus-visible) .file-btn {
      outline: 2px solid var(--kw-focus);
      outline-offset: 2px;
    }
    .list {
      list-style: none;
      margin: 0;
      padding: 0;
      li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 4px;
        border-bottom: 1px solid var(--kw-border-soft);
      }
    }
    .grow {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
  `,
})
export class MaterialsDialog {
  private readonly api = inject(Api);
  private readonly store = inject(KursweltStore);
  protected readonly course = injectDialogRef<Course>().data;
  protected readonly ref = injectDialogRef();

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
