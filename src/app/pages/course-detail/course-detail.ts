import { DecimalPipe } from "@angular/common";
import {
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatChipsModule } from "@angular/material/chips";
import { MatDialog } from "@angular/material/dialog";
import { MatDividerModule } from "@angular/material/divider";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatListModule } from "@angular/material/list";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatRadioModule } from "@angular/material/radio";
import { Meta, Title } from "@angular/platform-browser";
import { RouterLink } from "@angular/router";

import { API_BASE, Api, enc } from "../../core/api";
import { type CourseMaterial, type CourseReview, initials } from "../../core/models";
import { KursweltStore } from "../../core/store";
import { StarRating } from "../../shared/star-rating";
import { BookingDialog, type BookingDialogData } from "./booking-dialog";

@Component({
  selector: "kw-course-detail",
  imports: [
    DecimalPipe,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatDividerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatProgressSpinnerModule,
    MatRadioModule,
    StarRating,
  ],
  templateUrl: "./course-detail.html",
  styleUrl: "./course-detail.scss",
})
export class CourseDetailPage {
  protected readonly store = inject(KursweltStore);
  private readonly api = inject(Api);
  private readonly dialog = inject(MatDialog);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  /** Route parameter `:id` (bound via withComponentInputBinding). */
  readonly id = input.required<string>();

  protected readonly course = computed(() => this.store.courseById(this.id()));
  protected readonly bookmarked = computed(() => this.store.bookmarkedIds().includes(this.id()));
  protected readonly instructorInitials = computed(() =>
    initials(this.course()?.instructorName ?? ""),
  );

  protected readonly selectedSessionId = linkedSignal(() => {
    const sessions = this.course()?.sessions ?? [];
    return (sessions.find((s) => s.availableSeats > 0) ?? sessions[0])?.id ?? "";
  });
  protected readonly selectedSession = computed(() => {
    const sessions = this.course()?.sessions ?? [];
    return sessions.find((s) => s.id === this.selectedSessionId()) ?? sessions[0];
  });
  protected readonly canBook = computed(() => (this.selectedSession()?.availableSeats ?? 0) > 0);

  protected readonly reviews = signal<CourseReview[]>([]);
  protected readonly canReview = signal(false);
  protected readonly materials = signal<CourseMaterial[]>([]);
  protected readonly canDownloadMaterials = signal(false);
  protected readonly myRating = signal(5);
  protected readonly myComment = signal("");
  protected readonly reviewBusy = signal(false);
  protected readonly reviewError = signal<string | null>(null);

  constructor() {
    // SEO: title + description for each course (rendered on the server).
    effect(() => {
      const c = this.course();
      if (!c) return;
      this.title.setTitle(`${c.title} · KursWelt`);
      this.meta.updateTag({ name: "description", content: `${c.subtitle} — ${c.description}` });
      this.meta.updateTag({ property: "og:title", content: c.title });
      this.meta.updateTag({ property: "og:description", content: c.subtitle });
    });

    // Reviews + materials: anonymous during SSR/hydration, re-fetched once a user token exists.
    effect(() => {
      const id = this.id();
      const token = this.store.token();
      untracked(() => void this.loadExtras(id, token));
    });
  }

  private async loadExtras(id: string, token: string | null) {
    try {
      const [rev, mat] = await Promise.all([
        this.api.get<{ reviews: CourseReview[]; canReview: boolean }>(
          `/api/courses/${enc(id)}/reviews`,
          token,
        ),
        this.api.get<{ materials: CourseMaterial[]; canDownload: boolean }>(
          `/api/courses/${enc(id)}/materials`,
          token,
        ),
      ]);
      if (rev.ok) {
        this.reviews.set(rev.data.reviews ?? []);
        this.canReview.set(Boolean(rev.data.canReview));
        const mine = this.reviews().find((r) => r.isMine);
        if (mine) {
          this.myRating.set(mine.rating);
          this.myComment.set(mine.comment);
        }
      }
      if (mat.ok) {
        this.materials.set(mat.data.materials ?? []);
        this.canDownloadMaterials.set(Boolean(mat.data.canDownload));
      }
    } catch {
      // optional sections – ignore network errors
    }
  }

  protected materialUrl(mat: CourseMaterial): string {
    return `${API_BASE}/api/courses/${enc(this.id())}/materials/${enc(mat.id)}/download?token=${enc(this.store.token() ?? "")}`;
  }

  protected async submitReview() {
    this.reviewBusy.set(true);
    this.reviewError.set(null);
    try {
      const res = await this.store.submitCourseReview(this.id(), this.myRating(), this.myComment());
      this.reviews.set(res.reviews);
    } catch (err) {
      this.reviewError.set(
        err instanceof Error ? err.message : "Bewertung konnte nicht gespeichert werden.",
      );
    } finally {
      this.reviewBusy.set(false);
    }
  }

  protected openBooking() {
    const course = this.course();
    const session = this.selectedSession();
    if (!course || !session) return;
    if (!this.store.user()) {
      void this.store.openAuthDialog();
      return;
    }
    this.dialog.open<BookingDialog, BookingDialogData>(BookingDialog, {
      data: { course, session },
      width: "520px",
      maxWidth: "95vw",
      autoFocus: false,
    });
  }
}
