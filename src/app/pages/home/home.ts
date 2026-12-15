import { Component, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatChipListboxChange, MatChipsModule } from "@angular/material/chips";
import { MatDialog } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatSlideToggleModule } from "@angular/material/slide-toggle";

import { CATEGORIES, FORMATS } from "../../core/models";
import { KursweltStore } from "../../core/store";
import { CourseCard } from "../../shared/course-card";

@Component({
  selector: "kw-home",
  imports: [
    FormsModule,
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSlideToggleModule,
    CourseCard,
  ],
  templateUrl: "./home.html",
  styleUrl: "./home.scss",
})
export class HomePage {
  protected readonly store = inject(KursweltStore);
  private readonly dialog = inject(MatDialog);

  protected readonly categories = CATEGORIES;
  protected readonly formats = FORMATS;

  protected onCategoryChange(event: MatChipListboxChange) {
    this.store.selectedCategory.set((event.value as string | undefined) ?? "Alle");
  }

  protected onFormatChange(event: MatChipListboxChange) {
    this.store.selectedFormat.set((event.value as string | undefined) ?? null);
  }

  protected async openAdvisor() {
    const { AiAdvisorDialog } = await import("../../shared/ai-advisor-dialog");
    this.dialog.open(AiAdvisorDialog, { width: "640px", maxWidth: "95vw", autoFocus: false });
  }
}
