import { NgpSwitch, NgpSwitchThumb } from "ng-primitives/switch";
import { NgpToggleGroup, NgpToggleGroupItem } from "ng-primitives/toggle-group";
import { Component, inject } from "@angular/core";
import { NgpDialogManager } from "ng-primitives/dialog";
import { FormsModule } from "@angular/forms";

import { CATEGORIES, FORMATS } from "../../core/models";
import { KursweltStore } from "../../core/store";
import { CourseCard } from "../../shared/course-card";
import { openDialog } from "../../ui/dialog";

@Component({
  selector: "kw-home",
  imports: [FormsModule, NgpToggleGroup, NgpToggleGroupItem, NgpSwitch, NgpSwitchThumb, CourseCard],
  templateUrl: "./home.html",
  styleUrl: "./home.scss",
})
export class HomePage {
  protected readonly store = inject(KursweltStore);
  private readonly dialog = inject(NgpDialogManager);

  protected readonly categories = CATEGORIES;
  /** "" = all formats (CDK single-select listboxes cannot be deselected). */
  protected readonly formats: string[] = ["", ...FORMATS];

  protected onCategoryChange(values: readonly unknown[]) {
    this.store.selectedCategory.set((values[0] as string | undefined) ?? "Alle");
  }

  protected onFormatChange(values: readonly unknown[]) {
    this.store.selectedFormat.set((values[0] as string | undefined) || null);
  }

  protected async openAdvisor() {
    const { AiAdvisorDialog } = await import("../../shared/ai-advisor-dialog");
    openDialog(this.dialog, AiAdvisorDialog);
  }
}
