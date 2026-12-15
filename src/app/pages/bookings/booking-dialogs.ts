import { NgpDialog, NgpDialogOverlay, NgpDialogTitle, injectDialogRef } from "ng-primitives/dialog";
import { NgpRadioGroup, NgpRadioItem } from "ng-primitives/radio";
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { enc } from "../../core/api";
import { type Booking, type CourseSession, seatLabel } from "../../core/models";
import { KursweltStore } from "../../core/store";
import { StarRating } from "../../shared/star-rating";

@Component({
  imports: [NgpDialog, NgpDialogOverlay, NgpDialogTitle],
  selector: "kw-ticket-dialog",
  template: `
    <div ngpDialogOverlay class="kw-overlay">
      <div ngpDialog class="kw-dialog" style="--kw-dialog-width: 380px">
        <div class="dialog center">
          <h2 ngpDialogTitle id="kw-ticket-title">QR-Code-Ticket</h2>
          <p class="muted">{{ booking.courseTitle }}</p>
          <div class="qr">
            <img
              [src]="qrUrl"
              [alt]="'QR-Code für ' + booking.bookingCode"
              width="200"
              height="200"
            />
          </div>
          <div class="code">{{ booking.bookingCode }}</div>
          <p class="muted">
            {{ booking.participantName }} · {{ seats }}<br />
            {{ booking.sessionDateLabel }}
          </p>
          <div class="dialog-actions centered">
            <button class="btn primary" type="button" (click)="ref.close()">Schließen</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    .center {
      text-align: center;
      align-items: center;
    }
    p {
      margin: 0;
    }
    .qr {
      background: #fff;
      padding: 14px;
      border-radius: 16px;
      border: 1px solid var(--kw-border-soft);
      img {
        display: block;
      }
    }
    .code {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: var(--kw-primary);
    }
    .centered {
      justify-content: center;
    }
  `,
})
export class TicketDialog {
  protected readonly booking = injectDialogRef<Booking>().data;
  protected readonly ref = injectDialogRef();
  protected readonly seats = seatLabel(this.booking.seatCount);
  protected readonly qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${enc(this.booking.bookingCode)}`;
}

@Component({
  selector: "kw-reschedule-dialog",
  imports: [NgpDialog, NgpDialogOverlay, NgpDialogTitle, NgpRadioGroup, NgpRadioItem],
  template: `
    <div ngpDialogOverlay class="kw-overlay">
      <div ngpDialog class="kw-dialog" style="--kw-dialog-width: 460px">
        <div class="dialog">
          <div class="dialog-head">
            <div>
              <h2 ngpDialogTitle id="kw-reschedule-title">Termin umbuchen</h2>
              <p>{{ data.booking.courseTitle }} · {{ data.booking.bookingCode }}</p>
            </div>
          </div>

          <span id="kw-reschedule-label" class="label">Neuen Termin auswählen</span>
          <div
            class="options"
            ngpRadioGroup
            aria-labelledby="kw-reschedule-label"
            [ngpRadioGroupValue]="sessionId()"
            (ngpRadioGroupValueChange)="sessionId.set($event)"
          >
            @for (s of data.alternatives; track s.id) {
              <div class="option" ngpRadioItem [ngpRadioItemValue]="s.id">
                <span class="icon" aria-hidden="true">event</span>
                <div class="grow">
                  <strong>{{ s.dateLabel }}</strong>
                  <small class="muted">{{ s.timeLabel }}</small>
                </div>
                <span class="pill success">{{ s.availableSeats }} frei</span>
              </div>
            }
          </div>

          @if (error()) {
            <div class="status-box error" role="alert">{{ error() }}</div>
          }

          <div class="dialog-actions">
            <button class="btn" type="button" (click)="ref.close()" [disabled]="busy()">
              Abbrechen
            </button>
            <button
              class="btn primary"
              type="button"
              (click)="submit()"
              [disabled]="busy() || !sessionId()"
            >
              @if (busy()) {
                <span class="spinner" aria-hidden="true"></span>
              }
              {{ busy() ? "Buche um…" : "Jetzt umbuchen" }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    .label {
      font-weight: 600;
      font-size: 13px;
    }
    .options {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .option {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border-radius: var(--kw-radius);
      border: 1px solid var(--kw-border);
      cursor: pointer;
      &:hover {
        background: var(--kw-surface-2);
      }
      &:focus-visible {
        outline: 2px solid var(--kw-focus);
        outline-offset: 2px;
      }
      &[data-checked] {
        border-color: var(--kw-primary);
        background: var(--kw-primary-soft);
        color: var(--kw-on-primary-soft);
      }
    }
    .grow {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
  `,
})
export class RescheduleDialog {
  private readonly store = inject(KursweltStore);
  protected readonly ref = injectDialogRef<unknown, boolean>();
  protected readonly data = injectDialogRef<{
    booking: Booking;
    alternatives: CourseSession[];
  }>().data;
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
  imports: [NgpDialog, NgpDialogOverlay, NgpDialogTitle, FormsModule, StarRating],
  template: `
    <div ngpDialogOverlay class="kw-overlay">
      <div ngpDialog class="kw-dialog" style="--kw-dialog-width: 460px">
        <form class="dialog" (ngSubmit)="submit()">
          <div class="dialog-head">
            <div>
              <h2 ngpDialogTitle id="kw-review-title">Kurs bewerten</h2>
              <p>{{ booking.courseTitle }}</p>
            </div>
          </div>
          @if (loading()) {
            <div class="center-spinner">
              <span class="spinner lg" role="progressbar" aria-label="Lade"></span>
            </div>
          } @else {
            <kw-star-rating [(value)]="rating" />
            <label class="field">
              Wie hat dir der Kurs gefallen? (optional)
              <textarea class="input" name="comment" rows="3" [(ngModel)]="comment"></textarea>
            </label>
            @if (error()) {
              <div class="status-box error" role="alert">{{ error() }}</div>
            }
          }
          <div class="dialog-actions">
            <button class="btn" type="button" (click)="ref.close()" [disabled]="busy()">
              Abbrechen
            </button>
            <button class="btn primary" type="submit" [disabled]="busy() || loading()">
              {{ busy() ? "Speichere…" : "Bewertung speichern" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class ReviewDialog {
  private readonly store = inject(KursweltStore);
  protected readonly ref = injectDialogRef<unknown, boolean>();
  protected readonly booking = injectDialogRef<Booking>().data;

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
