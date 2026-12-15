import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatSelectModule } from "@angular/material/select";

import { enc } from "../../core/api";
import { type Booking, type CourseSession, seatLabel } from "../../core/models";
import { KursweltStore } from "../../core/store";
import { StarRating } from "../../shared/star-rating";

@Component({
  selector: "kw-ticket-dialog",
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title class="center">QR-Code-Ticket</h2>
    <mat-dialog-content class="center">
      <p class="muted">{{ booking.courseTitle }}</p>
      <div class="qr">
        <img [src]="qrUrl" [alt]="'QR-Code für ' + booking.bookingCode" width="200" height="200" />
      </div>
      <div class="code">{{ booking.bookingCode }}</div>
      <p class="muted">
        {{ booking.participantName }} · {{ seats }}<br />
        {{ booking.sessionDateLabel }}
      </p>
    </mat-dialog-content>
    <mat-dialog-actions align="center">
      <button mat-flat-button type="button" mat-dialog-close cdkFocusInitial>Schließen</button>
    </mat-dialog-actions>
  `,
  styles: `
    .center {
      text-align: center;
    }
    .qr {
      display: inline-block;
      background: #fff;
      padding: 14px;
      border-radius: 16px;
      border: 1px solid var(--mat-sys-outline-variant);
      margin: 6px auto 12px;
      img {
        display: block;
      }
    }
    .code {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: var(--mat-sys-primary);
    }
  `,
})
export class TicketDialog {
  protected readonly booking = inject<Booking>(MAT_DIALOG_DATA);
  protected readonly seats = seatLabel(this.booking.seatCount);
  protected readonly qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${enc(this.booking.bookingCode)}`;
}

@Component({
  selector: "kw-reschedule-dialog",
  imports: [
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title>Termin umbuchen</h2>
    <form (ngSubmit)="submit()">
      <mat-dialog-content>
        <p class="muted">{{ data.booking.courseTitle }} · {{ data.booking.bookingCode }}</p>
        <mat-form-field class="full">
          <mat-label>Neuen Termin auswählen</mat-label>
          <mat-select name="session" required [(ngModel)]="sessionId">
            @for (s of data.alternatives; track s.id) {
              <mat-option [value]="s.id"
                >{{ s.dateLabel }} · {{ s.timeLabel }} ({{ s.availableSeats }} frei)</mat-option
              >
            }
          </mat-select>
        </mat-form-field>
        @if (error()) {
          <div class="status-box error" role="alert">{{ error() }}</div>
        }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close [disabled]="busy()">Abbrechen</button>
        <button mat-flat-button type="submit" [disabled]="busy() || !sessionId()">
          {{ busy() ? "Buche um…" : "Jetzt umbuchen" }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .full {
      width: 100%;
    }
  `,
})
export class RescheduleDialog {
  private readonly store = inject(KursweltStore);
  private readonly ref = inject(MatDialogRef<RescheduleDialog>);
  protected readonly data = inject<{ booking: Booking; alternatives: CourseSession[] }>(
    MAT_DIALOG_DATA,
  );
  protected readonly sessionId = signal(this.data.alternatives[0]?.id ?? "");
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected async submit() {
    if (!this.sessionId() || this.busy()) return;
    this.busy.set(true);
    this.ref.disableClose = true;
    this.error.set(null);
    const res = await this.store.rescheduleBooking(this.data.booking.id, this.sessionId());
    this.busy.set(false);
    this.ref.disableClose = false;
    if (res.ok) this.ref.close(true);
    else this.error.set(res.error ?? "Umbuchung fehlgeschlagen.");
  }
}

@Component({
  selector: "kw-review-dialog",
  imports: [
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    StarRating,
  ],
  template: `
    <h2 mat-dialog-title>Kurs bewerten</h2>
    <form (ngSubmit)="submit()">
      <mat-dialog-content>
        <p class="muted">{{ booking.courseTitle }}</p>
        @if (loading()) {
          <div class="center-spinner"><mat-spinner diameter="32" /></div>
        } @else {
          <kw-star-rating [(value)]="rating" />
          <mat-form-field class="full">
            <mat-label>Wie hat dir der Kurs gefallen? (optional)</mat-label>
            <textarea matInput name="comment" rows="3" [(ngModel)]="comment"></textarea>
          </mat-form-field>
          @if (error()) {
            <div class="status-box error" role="alert">{{ error() }}</div>
          }
        }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close [disabled]="busy()">Abbrechen</button>
        <button mat-flat-button type="submit" [disabled]="busy() || loading()">
          {{ busy() ? "Speichere…" : "Bewertung speichern" }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .full {
      width: 100%;
      margin-top: 12px;
    }
  `,
})
export class ReviewDialog {
  private readonly store = inject(KursweltStore);
  private readonly ref = inject(MatDialogRef<ReviewDialog>);
  protected readonly booking = inject<Booking>(MAT_DIALOG_DATA);

  protected readonly rating = signal(5);
  protected readonly comment = signal("");
  protected readonly loading = signal(true);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  constructor() {
    void this.store.fetchCourseReviews(this.booking.courseId).then((data) => {
      const mine = data.reviews.find((r) => r.isMine);
      if (mine) {
        this.rating.set(mine.rating);
        this.comment.set(mine.comment);
      }
      this.loading.set(false);
    });
  }

  protected async submit() {
    if (this.busy()) return;
    this.busy.set(true);
    this.ref.disableClose = true;
    this.error.set(null);
    try {
      await this.store.submitCourseReview(this.booking.courseId, this.rating(), this.comment());
      this.ref.close(true);
    } catch (err) {
      this.error.set(
        err instanceof Error ? err.message : "Bewertung konnte nicht gespeichert werden.",
      );
    } finally {
      this.busy.set(false);
      this.ref.disableClose = false;
    }
  }
}

export const bookingFilters = ["Alle", "Bestätigt", "Storniert"] as const;
export type BookingFilter = (typeof bookingFilters)[number];
