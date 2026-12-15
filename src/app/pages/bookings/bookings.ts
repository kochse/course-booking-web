import { Component, afterNextRender, computed, inject, signal } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatButtonToggleModule } from "@angular/material/button-toggle";
import { MatCardModule } from "@angular/material/card";
import { MatDialog } from "@angular/material/dialog";
import { MatDividerModule } from "@angular/material/divider";
import { MatIconModule } from "@angular/material/icon";
import { MatMenuModule } from "@angular/material/menu";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";

import { API_BASE, enc } from "../../core/api";
import { type Booking, seatLabel } from "../../core/models";
import { KursweltStore } from "../../core/store";
import { confirmDialog } from "../../shared/confirm-dialog";
import { LoginRequired } from "../../shared/login-required";
import {
  type BookingFilter,
  RescheduleDialog,
  ReviewDialog,
  TicketDialog,
  bookingFilters,
} from "./booking-dialogs";

@Component({
  selector: "kw-bookings",
  imports: [
    RouterLink,
    MatButtonModule,
    MatButtonToggleModule,
    MatCardModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    LoginRequired,
  ],
  templateUrl: "./bookings.html",
  styleUrl: "./bookings.scss",
})
export class BookingsPage {
  protected readonly store = inject(KursweltStore);
  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly filters = bookingFilters;
  protected readonly filter = signal<BookingFilter>("Alle");
  protected readonly seatLabel = seatLabel;

  protected readonly filteredBookings = computed(() => {
    const all = this.store.bookings();
    switch (this.filter()) {
      case "Bestätigt":
        return all.filter((b) => b.status === "BESTAETIGT");
      case "Storniert":
        return all.filter((b) => b.status === "STORNIERT");
      default:
        return all;
    }
  });

  constructor() {
    afterNextRender(() => {
      this.store.init();
      void this.handleStripeReturn();
    });
  }

  /** Stripe redirects back with ?payment=success&session_id=… or ?payment=cancelled&booking_id=… */
  private async handleStripeReturn() {
    const params = this.route.snapshot.queryParamMap;
    const payment = params.get("payment");
    const sessionId = params.get("session_id");
    const cancelledId = params.get("booking_id");
    if (!payment) return;
    void this.router.navigate([], { queryParams: {}, replaceUrl: true });
    if (payment === "success" && sessionId) {
      await this.store.verifyStripeCheckout(sessionId);
    } else if (payment === "cancelled" && cancelledId) {
      await this.store.cancelBooking(cancelledId);
    }
  }

  protected statusLabel(b: Booking): string {
    if (b.status === "BESTAETIGT") return "Bestätigt";
    if (b.status === "AUSSTEHEND") return "Ausstehend";
    return "Storniert";
  }

  protected paymentLabel(b: Booking): string {
    if (b.paymentStatus === "ERSTATTET") return "Stripe erstattet";
    if (b.paymentStatus === "BEZAHLT") return "Stripe bezahlt";
    return "Zahlung offen";
  }

  protected isPaid(b: Booking): boolean {
    return b.paymentStatus === "BEZAHLT" || b.paymentStatus === "ERSTATTET";
  }

  protected alternativeSessions(b: Booking) {
    const course = this.store.courseById(b.courseId);
    if (!course) return [];
    return course.sessions.filter((s) => s.id !== b.sessionId && s.availableSeats >= b.seatCount);
  }

  protected docUrl(b: Booking, kind: "certificate.pdf" | "invoice.pdf" | "calendar.ics"): string {
    const base = `${API_BASE}/api/bookings/${enc(b.id)}/${kind}`;
    return kind === "calendar.ics" ? base : `${base}?token=${enc(this.store.token() ?? "")}`;
  }

  protected openTicket(b: Booking) {
    this.dialog.open(TicketDialog, { data: b, width: "380px", maxWidth: "95vw" });
  }

  protected openReschedule(b: Booking) {
    this.dialog.open(RescheduleDialog, {
      data: { booking: b, alternatives: this.alternativeSessions(b) },
      width: "460px",
      maxWidth: "95vw",
    });
  }

  protected openReview(b: Booking) {
    this.dialog.open(ReviewDialog, { data: b, width: "460px", maxWidth: "95vw" });
  }

  protected async cancel(b: Booking) {
    const ok = await confirmDialog(this.dialog, {
      title: "Buchung stornieren?",
      message: `Buchung ${b.bookingCode} wirklich stornieren? Die Plätze werden wieder freigegeben.`,
      confirmLabel: "Stornieren",
      danger: true,
    });
    if (ok) await this.store.cancelBooking(b.id);
  }
}
