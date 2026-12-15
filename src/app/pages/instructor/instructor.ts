import {
  Component,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatDialog } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatTabsModule } from "@angular/material/tabs";

import { Api, enc } from "../../core/api";
import { type Booking, type Course, type InstructorReview, seatLabel } from "../../core/models";
import { KursweltStore } from "../../core/store";
import { LoginRequired } from "../../shared/login-required";
import { StarRating } from "../../shared/star-rating";
import { MaterialsDialog } from "./materials-dialog";

@Component({
  selector: "kw-instructor",
  imports: [
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    LoginRequired,
    StarRating,
  ],
  templateUrl: "./instructor.html",
  styleUrl: "./instructor.scss",
})
export class InstructorPage {
  protected readonly store = inject(KursweltStore);
  private readonly api = inject(Api);
  private readonly dialog = inject(MatDialog);

  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly courses = signal<Course[]>([]);
  protected readonly bookings = signal<Booking[]>([]);
  protected readonly reviews = signal<InstructorReview[]>([]);
  protected readonly checkInCode = signal("");
  protected readonly checkInBusy = signal(false);
  protected readonly seatLabel = seatLabel;

  protected readonly checkedInCount = computed(
    () => this.bookings().filter((b) => Boolean(b.checkedInAt)).length,
  );

  constructor() {
    afterNextRender(() => this.store.init());
    effect(() => {
      const token = this.store.token();
      untracked(() => {
        if (token) void this.load(token);
        else this.loading.set(false);
      });
    });
  }

  private async load(token: string) {
    this.loading.set(true);
    this.error.set(null);
    try {
      const res = await this.api.get<{
        courses: Course[];
        bookings: Booking[];
        reviews: InstructorReview[];
      }>("/api/instructor/dashboard", token);
      if (!res.ok) {
        this.error.set(res.data.error || "Kein Zugriff auf das Dozenten-Portal.");
        this.courses.set([]);
        this.bookings.set([]);
        this.reviews.set([]);
      } else {
        this.courses.set(res.data.courses ?? []);
        this.bookings.set(res.data.bookings ?? []);
        this.reviews.set(res.data.reviews ?? []);
      }
    } catch {
      this.error.set("Netzwerkfehler beim Laden des Dozenten-Portals.");
    } finally {
      this.loading.set(false);
    }
  }

  protected bookingCount(courseId: string): number {
    return this.bookings().filter((b) => b.courseId === courseId).length;
  }

  protected async checkIn(idOrCode: string, checkedIn = true) {
    const token = this.store.token();
    if (!token || !idOrCode.trim()) return;
    this.checkInBusy.set(true);
    try {
      const res = await this.api.post<{ booking: Booking }>(
        `/api/instructor/bookings/${enc(idOrCode.trim())}/checkin`,
        { checkedIn },
        token,
      );
      const booking = res.data.booking;
      if (!res.ok || !booking) {
        this.store.showToast(res.data.error || "Check-in fehlgeschlagen.");
        return;
      }
      this.bookings.update((list) => list.map((b) => (b.id === booking.id ? booking : b)));
      this.checkInCode.set("");
      this.store.showToast(
        checkedIn
          ? `Ticket ${booking.bookingCode} (${booking.participantName}) eingecheckt!`
          : `Check-in für ${booking.bookingCode} entfernt`,
      );
    } catch {
      this.store.showToast("Check-in fehlgeschlagen (Netzwerkfehler).");
    } finally {
      this.checkInBusy.set(false);
    }
  }

  protected exportCsv(course: Course) {
    const rows = this.bookings().filter((b) => b.courseId === course.id);
    if (rows.length === 0) {
      this.store.showToast(`Noch keine Teilnehmenden für "${course.title}".`);
      return;
    }
    const header = ["Buchungscode", "Termin", "Teilnehmer", "E-Mail", "Plaetze", "Check-in"];
    const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = rows.map((b) =>
      [
        b.bookingCode,
        b.sessionDateLabel,
        b.participantName,
        b.participantEmail,
        b.seatCount,
        b.checkedInAt ? "Eingecheckt" : "Offen",
      ]
        .map(esc)
        .join(";"),
    );
    const csv = "﻿" + [header.map(esc).join(";"), ...lines].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `kurswelt-teilnehmer-${course.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    this.store.showToast(`CSV für "${course.title}" (${rows.length}) exportiert`);
  }

  protected openMaterials(course: Course) {
    this.dialog.open(MaterialsDialog, { data: course, width: "560px", maxWidth: "95vw" });
  }
}
