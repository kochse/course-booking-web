import { NgpDialog, NgpDialogOverlay, NgpDialogTitle, injectDialogRef } from "ng-primitives/dialog";
import { Component, computed, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";

import type { Course, CourseSession } from "../../core/models";
import { KursweltStore } from "../../core/store";

export interface BookingDialogData {
  course: Course;
  session: CourseSession;
}

@Component({
  selector: "kw-booking-dialog",
  imports: [NgpDialog, NgpDialogOverlay, NgpDialogTitle, FormsModule],
  template: `
    <div ngpDialogOverlay class="kw-overlay">
      <div ngpDialog class="kw-dialog" style="--kw-dialog-width: 520px">
        <form #f="ngForm" class="dialog" (ngSubmit)="checkout()">
          <div class="dialog-head">
            <h2 ngpDialogTitle id="kw-booking-title">Kursplatz buchen</h2>
            <button
              class="btn icon-only"
              type="button"
              (click)="ref.close()"
              aria-label="Schließen"
              [disabled]="submitting()"
            >
              <span class="icon" aria-hidden="true">close</span>
            </button>
          </div>

          <div class="summary">
            <strong>{{ data.course.title }}</strong>
            <span
              ><span class="icon sm" aria-hidden="true">event</span>{{ data.session.dateLabel }} ·
              {{ data.session.timeLabel }}</span
            >
            <span
              ><span class="icon sm" aria-hidden="true">location_on</span
              >{{ data.session.location }}</span
            >
          </div>

          <label class="field">
            Vollständiger Name
            <input class="input" name="name" required autocomplete="name" [(ngModel)]="name" />
          </label>
          <label class="field">
            E-Mail-Adresse
            <input
              class="input"
              type="email"
              name="email"
              required
              email
              autocomplete="email"
              [(ngModel)]="email"
            />
          </label>

          <div class="stepper-row">
            <div>
              <strong id="kw-seats-label">Anzahl Plätze</strong>
              <small class="muted">Noch {{ data.session.availableSeats }} frei</small>
            </div>
            <div class="stepper" role="group" aria-labelledby="kw-seats-label">
              <button
                class="btn icon-only"
                type="button"
                aria-label="Weniger Plätze"
                [disabled]="seatCount() <= 1"
                (click)="changeSeats(-1)"
              >
                <span class="icon" aria-hidden="true">remove</span>
              </button>
              <span aria-live="polite">{{ seatCount() }}</span>
              <button
                class="btn icon-only"
                type="button"
                aria-label="Mehr Plätze"
                [disabled]="seatCount() >= data.session.availableSeats"
                (click)="changeSeats(1)"
              >
                <span class="icon" aria-hidden="true">add</span>
              </button>
            </div>
          </div>

          <label class="field">
            Notiz an die Kursleitung (optional)
            <input class="input" name="notes" [(ngModel)]="notes" />
          </label>

          <div class="field">
            <label for="kw-coupon">Gutscheincode (optional)</label>
            <div class="coupon">
              <input
                id="kw-coupon"
                class="input upper"
                name="coupon"
                placeholder="z. B. EARLYBIRD20"
                [(ngModel)]="couponInput"
              />
              <button
                class="btn outline"
                type="button"
                (click)="applyCoupon()"
                [disabled]="couponBusy() || !couponInput().trim()"
              >
                {{ couponBusy() ? "…" : "Einlösen" }}
              </button>
            </div>
            @if (couponError()) {
              <small class="coupon-msg error" role="alert">{{ couponError() }}</small>
            } @else if (appliedCoupon(); as c) {
              <small class="coupon-msg ok" role="status">
                <span class="icon sm" aria-hidden="true">check_circle</span> Gutschein
                {{ c.code }} aktiv (−{{ c.discountEur }} €)
              </small>
            }
          </div>

          @if (error()) {
            <div class="status-box error" role="alert">{{ error() }}</div>
          }

          <hr class="divider" />
          <div class="total-row">
            <span>Gesamtbetrag</span>
            <strong>{{ finalTotal() }} €</strong>
          </div>

          <div class="dialog-actions">
            <button class="btn" type="button" (click)="ref.close()" [disabled]="submitting()">
              Abbrechen
            </button>
            <button class="btn stripe lg" type="submit" [disabled]="submitting() || f.invalid">
              @if (submitting()) {
                <span class="spinner" aria-hidden="true"></span>
              } @else {
                <span class="icon" aria-hidden="true">{{
                  finalTotal() === 0 ? "redeem" : "lock"
                }}</span>
              }
              {{
                submitting()
                  ? "Wird verarbeitet…"
                  : finalTotal() === 0
                    ? "Kostenlos per Gutschein buchen"
                    : "Mit Stripe bezahlen (" + finalTotal() + " €)"
              }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: `
    .summary {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 12px 14px;
      border-radius: var(--kw-radius);
      background: var(--kw-surface-2);
      span {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--kw-text-muted);
      }
    }
    .stepper-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      > div:first-child {
        display: flex;
        flex-direction: column;
      }
    }
    .stepper {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 2px;
      border: 1px solid var(--kw-border);
      border-radius: 999px;
      span[aria-live] {
        min-width: 24px;
        text-align: center;
        font-weight: 700;
      }
    }
    .coupon {
      display: flex;
      gap: 8px;
      .input {
        flex: 1;
      }
      .btn {
        min-height: 44px;
        border-radius: var(--kw-radius);
      }
    }
    .upper {
      text-transform: uppercase;
    }
    .coupon-msg {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      &.error {
        color: var(--kw-error);
      }
      &.ok {
        color: var(--kw-success);
      }
    }
    .divider {
      margin: 0;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 16px;
      font-weight: 600;
      strong {
        font-size: 22px;
        color: var(--kw-primary);
      }
    }
  `,
})
export class BookingDialog {
  private readonly store = inject(KursweltStore);
  protected readonly data = injectDialogRef<BookingDialogData>().data;
  protected readonly ref = injectDialogRef();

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
