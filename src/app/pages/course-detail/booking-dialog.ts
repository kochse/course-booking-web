import { Component, computed, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MAT_DIALOG_DATA, MatDialogModule } from "@angular/material/dialog";
import { MatDividerModule } from "@angular/material/divider";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

import type { Course, CourseSession } from "../../core/models";
import { KursweltStore } from "../../core/store";

export interface BookingDialogData {
  course: Course;
  session: CourseSession;
}

@Component({
  selector: "kw-booking-dialog",
  imports: [
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title>Kursplatz buchen</h2>
    <form #f="ngForm" (ngSubmit)="checkout()">
      <mat-dialog-content>
        <div class="summary">
          <strong>{{ data.course.title }}</strong>
          <span
            ><mat-icon>event</mat-icon>{{ data.session.dateLabel }} ·
            {{ data.session.timeLabel }}</span
          >
          <span><mat-icon>location_on</mat-icon>{{ data.session.location }}</span>
        </div>

        <div class="form-stack">
          <mat-form-field>
            <mat-label>Vollständiger Name</mat-label>
            <input matInput name="name" required [(ngModel)]="name" />
          </mat-form-field>
          <mat-form-field>
            <mat-label>E-Mail-Adresse</mat-label>
            <input matInput type="email" name="email" required email [(ngModel)]="email" />
          </mat-form-field>

          <div class="stepper-row">
            <div>
              <strong>Anzahl Plätze</strong>
              <small class="muted">Noch {{ data.session.availableSeats }} frei</small>
            </div>
            <div class="stepper">
              <button
                mat-icon-button
                type="button"
                aria-label="Weniger Plätze"
                [disabled]="seatCount() <= 1"
                (click)="changeSeats(-1)"
              >
                <mat-icon>remove</mat-icon>
              </button>
              <span aria-live="polite">{{ seatCount() }}</span>
              <button
                mat-icon-button
                type="button"
                aria-label="Mehr Plätze"
                [disabled]="seatCount() >= data.session.availableSeats"
                (click)="changeSeats(1)"
              >
                <mat-icon>add</mat-icon>
              </button>
            </div>
          </div>

          <mat-form-field>
            <mat-label>Notiz an die Kursleitung (optional)</mat-label>
            <input matInput name="notes" [(ngModel)]="notes" />
          </mat-form-field>

          <div class="coupon">
            <mat-form-field subscriptSizing="dynamic">
              <mat-label>Gutscheincode (optional)</mat-label>
              <input
                matInput
                name="coupon"
                class="upper"
                placeholder="z. B. EARLYBIRD20"
                [(ngModel)]="couponInput"
              />
            </mat-form-field>
            <button
              mat-stroked-button
              type="button"
              (click)="applyCoupon()"
              [disabled]="couponBusy() || !couponInput().trim()"
            >
              {{ couponBusy() ? "…" : "Einlösen" }}
            </button>
          </div>
          @if (couponError()) {
            <small class="coupon-msg error">{{ couponError() }}</small>
          } @else if (appliedCoupon(); as c) {
            <small class="coupon-msg ok">
              <mat-icon>check_circle</mat-icon> Gutschein {{ c.code }} aktiv (−{{ c.discountEur }}
              €)
            </small>
          }

          @if (error()) {
            <div class="status-box error" role="alert">{{ error() }}</div>
          }

          <mat-divider />
          <div class="total-row">
            <span>Gesamtbetrag</span>
            <strong>{{ finalTotal() }} €</strong>
          </div>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions>
        <button mat-button type="button" mat-dialog-close [disabled]="submitting()">
          Abbrechen
        </button>
        <button
          mat-flat-button
          type="submit"
          class="stripe-button"
          [disabled]="submitting() || f.invalid"
        >
          @if (submitting()) {
            <mat-spinner diameter="18" />
          } @else {
            <mat-icon>{{ finalTotal() === 0 ? "redeem" : "lock" }}</mat-icon>
          }
          {{
            submitting()
              ? "Wird verarbeitet…"
              : finalTotal() === 0
                ? "Kostenlos per Gutschein buchen"
                : "Mit Stripe bezahlen (" + finalTotal() + " €)"
          }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .summary {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 12px 14px;
      margin-bottom: 16px;
      border-radius: 12px;
      background: var(--mat-sys-surface-container);
      span {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--mat-sys-on-surface-variant);
      }
      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    }
    .stepper-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 0 20px;
      div:first-child {
        display: flex;
        flex-direction: column;
      }
    }
    .stepper {
      display: flex;
      align-items: center;
      gap: 6px;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 999px;
      span {
        min-width: 24px;
        text-align: center;
        font-weight: 700;
      }
    }
    .coupon {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      mat-form-field {
        flex: 1;
      }
      button {
        height: 56px;
      }
    }
    .upper {
      text-transform: uppercase;
    }
    .coupon-msg {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin: 6px 0 10px;
      font-weight: 600;
      &.error {
        color: var(--mat-sys-error);
      }
      &.ok {
        color: var(--kw-success);
      }
      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 12px;
      font: var(--mat-sys-title-medium);
      strong {
        font-size: 22px;
        color: var(--mat-sys-primary);
      }
    }
    mat-spinner {
      display: inline-block;
      margin-right: 8px;
      vertical-align: middle;
    }
  `,
})
export class BookingDialog {
  private readonly store = inject(KursweltStore);
  protected readonly data = inject<BookingDialogData>(MAT_DIALOG_DATA);

  protected readonly name = signal(this.store.user()?.name ?? "");
  protected readonly email = signal(this.store.user()?.email ?? "");
  protected readonly seatCount = signal(1);
  protected readonly notes = signal("");
  protected readonly couponInput = signal("");
  protected readonly appliedCoupon = signal<{ code: string; discountEur: number } | null>(null);
  protected readonly couponError = signal<string | null>(null);
  protected readonly couponBusy = signal(false);
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly rawTotal = computed(() => this.data.course.priceEur * this.seatCount());
  protected readonly finalTotal = computed(() =>
    Math.max(0, this.rawTotal() - (this.appliedCoupon()?.discountEur ?? 0)),
  );

  protected changeSeats(delta: number) {
    const max = this.data.session.availableSeats;
    this.seatCount.update((n) => Math.min(max, Math.max(1, n + delta)));
    // The discount was validated for the previous amount; ask for re-validation.
    if (this.appliedCoupon()) void this.applyCoupon();
  }

  protected async applyCoupon() {
    const code = this.couponInput().trim();
    if (!code) return;
    this.couponBusy.set(true);
    this.couponError.set(null);
    const res = await this.store.validateCoupon(code, this.rawTotal());
    this.couponBusy.set(false);
    if (!res.ok || !res.code) {
      this.appliedCoupon.set(null);
      this.couponError.set(res.error ?? "Gutscheincode ungültig.");
    } else {
      this.appliedCoupon.set({ code: res.code, discountEur: res.discountEur ?? 0 });
    }
  }

  protected async checkout() {
    this.submitting.set(true);
    this.error.set(null);
    const res = await this.store.startStripeCheckout({
      courseId: this.data.course.id,
      sessionId: this.data.session.id,
      participantName: this.name(),
      participantEmail: this.email(),
      seatCount: this.seatCount(),
      notes: this.notes(),
      couponCode: this.appliedCoupon()?.code,
    });
    this.submitting.set(false);
    if (!res.ok) this.error.set(res.error ?? "Checkout fehlgeschlagen");
  }
}
