import { isPlatformBrowser } from "@angular/common";
import { Injectable, PLATFORM_ID, computed, inject, signal } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { MatSnackBar } from "@angular/material/snack-bar";
import { Router } from "@angular/router";

import { API_BASE, Api, NetworkError, enc } from "./api";
import type { AccountOverview, AuthUser, Booking, Course, CourseReview, Result } from "./models";
import { b64uToBuf, bufToB64u, passkeysSupported } from "./passkey";

const AUTH_STORAGE_KEY = "kurswelt_web_auth";
const BOOKMARK_STORAGE_KEY = "kurswelt_web_bookmarks";
const THEME_STORAGE_KEY = "kurswelt_web_theme";

type AuthPayload = { token: string; user: { name: string; email: string } };

export type AuthDialogMode = "login" | "register" | "forgot" | "reset";

/**
 * Global application state (signals). Course data is loaded on the server for SSR and
 * reused on the client via the HTTP transfer cache; anything tied to the signed-in user
 * (token in localStorage) only loads in the browser after `init()`.
 */
@Injectable({ providedIn: "root" })
export class KursweltStore {
  private readonly api = inject(Api);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly courses = signal<Course[]>([]);
  readonly coursesLoaded = signal(false);
  readonly bookings = signal<Booking[]>([]);
  readonly bookmarkedIds = signal<string[]>([]);
  readonly user = signal<AuthUser | null>(null);
  readonly isAdmin = signal(false);
  readonly isInstructor = signal(false);
  readonly darkMode = signal(false);
  /** False on the server and until the browser has read the stored session. */
  readonly authReady = signal(false);

  readonly loading = signal(false);
  readonly syncError = signal<string | null>(null);

  readonly searchQuery = signal("");
  readonly selectedCategory = signal<string>("Alle");
  readonly selectedFormat = signal<string | null>(null);
  readonly onlyAvailable = signal(false);

  private initialized = false;

  readonly token = computed(() => this.user()?.token ?? null);

  readonly filteredCourses = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const cat = this.selectedCategory();
    const fmt = this.selectedFormat();
    const onlyAvail = this.onlyAvailable();
    const norm = (f: string) => f.toLowerCase().replace("ä", "ae");
    return this.courses().filter((c) => {
      const matchCat = cat === "Alle" || c.category === cat;
      const matchFormat = !fmt || norm(c.format) === norm(fmt);
      const matchAvail = !onlyAvail || c.sessions.some((s) => s.availableSeats > 0);
      const matchQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return matchCat && matchFormat && matchAvail && matchQuery;
    });
  });

  readonly bookmarkedCourses = computed(() => {
    const ids = this.bookmarkedIds();
    return this.courses().filter((c) => ids.includes(c.id));
  });

  readonly activeBookingCount = computed(
    () => this.bookings().filter((b) => b.status === "BESTAETIGT").length,
  );

  readonly hasActiveFilters = computed(
    () =>
      this.searchQuery().trim().length > 0 ||
      this.selectedCategory() !== "Alle" ||
      this.selectedFormat() !== null ||
      this.onlyAvailable(),
  );

  readonly canSeeInstructorPortal = computed(() => this.isInstructor() || this.isAdmin());

  /** Browser-only: restores theme + session, handles OAuth / reset-link returns. Idempotent. */
  init() {
    if (!this.isBrowser || this.initialized) return;
    this.initialized = true;

    this.darkMode.set(document.documentElement.classList.contains("dark-theme"));
    localStorage.removeItem(BOOKMARK_STORAGE_KEY);

    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const email = params.get("email");
    const name = params.get("name");
    const resetToken = params.get("reset_token")?.trim();

    if (token && email) {
      const authUser: AuthUser = { token, email, name: name || email.split("@")[0] };
      this.user.set(authUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      params.delete("token");
      params.delete("name");
      params.delete("email");
      const qs = params.toString();
      window.history.replaceState({}, "", window.location.pathname + (qs ? `?${qs}` : ""));
      this.showToast(`Angemeldet als ${authUser.name}`);
    } else {
      try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        if (raw) this.user.set(JSON.parse(raw) as AuthUser);
      } catch {
        // ignore corrupt storage
      }
    }
    this.authReady.set(true);

    if (resetToken) {
      window.history.replaceState({}, "", window.location.pathname);
      void this.openAuthDialog("reset", resetToken);
    }

    void this.loadUserData();
  }

  toggleTheme() {
    const dark = !this.darkMode();
    this.darkMode.set(dark);
    if (!this.isBrowser) return;
    document.documentElement.classList.toggle("dark-theme", dark);
    localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
  }

  async openAuthDialog(mode: AuthDialogMode = "login", resetToken?: string) {
    if (!this.isBrowser) return;
    const { AuthDialog } = await import("../shared/auth-dialog");
    if (this.dialog.getDialogById("auth-dialog")) return;
    this.dialog.open(AuthDialog, {
      id: "auth-dialog",
      width: "460px",
      maxWidth: "95vw",
      autoFocus: false,
      data: { mode, resetToken },
    });
  }

  private setAuthenticatedUser(authUser: AuthUser, toastText?: string) {
    this.user.set(authUser);
    this.dialog.getDialogById("auth-dialog")?.close();
    if (this.isBrowser) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
    if (toastText) this.showToast(toastText);
    void this.loadUserData();
  }

  private async authRequest(
    path: string,
    body: unknown,
    fallback: string,
    toast: (name: string) => string,
  ): Promise<Result> {
    try {
      const res = await this.api.post<AuthPayload>(path, body);
      const { token, user } = res.data;
      if (!res.ok || !token || !user) return { ok: false, error: res.data.error || fallback };
      this.setAuthenticatedUser({ token, name: user.name, email: user.email }, toast(user.name));
      return { ok: true };
    } catch {
      return { ok: false, error: "Netzwerkfehler. Bitte versuche es erneut." };
    }
  }

  loginWithPassword(identifier: string, password: string) {
    return this.authRequest(
      "/api/client-auth/login",
      { identifier, password },
      "Anmeldung fehlgeschlagen.",
      (n) => `Angemeldet als ${n}`,
    );
  }

  registerWithPassword(payload: {
    username: string;
    password: string;
    name: string;
    email: string;
  }) {
    return this.authRequest(
      "/api/client-auth/register",
      payload,
      "Registrierung fehlgeschlagen.",
      (n) => `Willkommen, ${n}!`,
    );
  }

  async requestPasswordReset(email: string): Promise<Result & { message?: string }> {
    try {
      const res = await this.api.post<{ message: string }>("/api/client-auth/forgot-password", {
        email,
      });
      if (!res.ok) return { ok: false, error: res.data.error ?? "Anfrage fehlgeschlagen." };
      return { ok: true, message: res.data.message ?? "Reset-Link wurde per E-Mail gesendet." };
    } catch {
      return { ok: false, error: "Netzwerkfehler." };
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<Result> {
    try {
      const res = await this.api.post<{ ok: boolean }>("/api/client-auth/reset-password", {
        token,
        newPassword,
      });
      if (!res.ok || !res.data.ok) {
        return {
          ok: false,
          error: res.data.error ?? "Passwort konnte nicht zurückgesetzt werden.",
        };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: "Netzwerkfehler." };
    }
  }

  async loginWithPasskey(identifier?: string): Promise<Result> {
    if (!passkeysSupported()) {
      return { ok: false, error: "Passkeys werden von diesem Browser nicht unterstützt." };
    }
    try {
      const optRes = await this.api.post<{
        challenge: string;
        rpId: string;
        timeout: number;
        userVerification: UserVerificationRequirement;
        allowCredentials?: { id: string }[];
      }>("/api/client-auth/passkey/login/options", { identifier: identifier?.trim() || undefined });
      const opts = optRes.data;
      if (!optRes.ok || !opts.challenge) {
        return { ok: false, error: opts.error || "Passkey-Optionen fehlgeschlagen." };
      }
      const publicKey: PublicKeyCredentialRequestOptions = {
        challenge: b64uToBuf(opts.challenge),
        rpId: opts.rpId,
        timeout: opts.timeout,
        userVerification: opts.userVerification,
        allowCredentials: (opts.allowCredentials ?? []).map((c) => ({
          type: "public-key" as const,
          id: b64uToBuf(c.id),
        })),
      };
      const cred = (await navigator.credentials.get({ publicKey })) as PublicKeyCredential | null;
      if (!cred) return { ok: false, error: "Passkey-Abfrage abgebrochen." };
      const resp = cred.response as AuthenticatorAssertionResponse;
      return this.authRequest(
        "/api/client-auth/passkey/login/verify",
        {
          credentialId: cred.id,
          clientDataJSON: bufToB64u(resp.clientDataJSON),
          authenticatorData: bufToB64u(resp.authenticatorData),
          signature: bufToB64u(resp.signature),
        },
        "Passkey-Login fehlgeschlagen.",
        (n) => `Mit Passkey angemeldet: ${n}`,
      );
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Passkey-Anmeldung abgebrochen.",
      };
    }
  }

  async registerPasskey(): Promise<Result> {
    const token = this.token();
    if (!token) return { ok: false, error: "Bitte zuerst anmelden." };
    if (!passkeysSupported()) {
      return { ok: false, error: "Passkeys werden von diesem Browser nicht unterstützt." };
    }
    try {
      const optRes = await this.api.post<{
        challenge: string;
        rp: PublicKeyCredentialRpEntity;
        user: { id: string; name: string; displayName: string };
        pubKeyCredParams: PublicKeyCredentialParameters[];
        timeout: number;
        attestation: AttestationConveyancePreference;
        authenticatorSelection: AuthenticatorSelectionCriteria;
        excludeCredentials?: { id: string }[];
      }>("/api/client-auth/passkey/register/options", {}, token);
      const opts = optRes.data;
      if (!optRes.ok || !opts.challenge || !opts.user || !opts.rp || !opts.pubKeyCredParams) {
        return { ok: false, error: opts.error || "Passkey-Optionen fehlgeschlagen." };
      }
      const publicKey: PublicKeyCredentialCreationOptions = {
        challenge: b64uToBuf(opts.challenge),
        rp: opts.rp,
        user: {
          id: b64uToBuf(opts.user.id),
          name: opts.user.name,
          displayName: opts.user.displayName,
        },
        pubKeyCredParams: opts.pubKeyCredParams,
        timeout: opts.timeout,
        attestation: opts.attestation,
        authenticatorSelection: opts.authenticatorSelection,
        excludeCredentials: (opts.excludeCredentials ?? []).map((c) => ({
          type: "public-key" as const,
          id: b64uToBuf(c.id),
        })),
      };
      const cred = (await navigator.credentials.create({
        publicKey,
      })) as PublicKeyCredential | null;
      if (!cred) return { ok: false, error: "Passkey-Erstellung abgebrochen." };
      const resp = cred.response as AuthenticatorAttestationResponse;
      const spki = resp.getPublicKey?.();
      if (!spki) return { ok: false, error: "Browser liefert keinen SPKI-Public-Key." };

      const ver = await this.api.post<{ registered: boolean }>(
        "/api/client-auth/passkey/register/verify",
        {
          credentialId: cred.id,
          clientDataJSON: bufToB64u(resp.clientDataJSON),
          publicKeySpki: bufToB64u(spki),
          algorithm: resp.getPublicKeyAlgorithm?.() ?? -7,
          deviceName: navigator.platform || "Web Browser",
        },
        token,
      );
      if (!ver.ok || !ver.data.registered) {
        return { ok: false, error: ver.data.error || "Passkey konnte nicht gespeichert werden." };
      }
      this.showToast("Passkey erfolgreich eingerichtet!");
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Passkey-Erstellung abgebrochen.",
      };
    }
  }

  async fetchAccountOverview(): Promise<AccountOverview | null> {
    const token = this.token();
    if (!token) return null;
    try {
      const res = await this.api.get<AccountOverview>("/api/client-auth/account", token);
      return res.ok ? (res.data as AccountOverview) : null;
    } catch {
      return null;
    }
  }

  async updateProfile(name: string, username?: string): Promise<Result> {
    const token = this.token();
    if (!token) return { ok: false, error: "Nicht angemeldet." };
    try {
      const res = await this.api.put<{ user: { name: string; email: string } }>(
        "/api/client-auth/account",
        { name, username },
        token,
      );
      const user = res.data.user;
      if (!res.ok || !user) {
        return { ok: false, error: res.data.error || "Profil konnte nicht gespeichert werden." };
      }
      this.setAuthenticatedUser(
        { token, name: user.name, email: user.email },
        "Profil aktualisiert",
      );
      return { ok: true };
    } catch {
      return { ok: false, error: "Netzwerkfehler beim Speichern." };
    }
  }

  async changePassword(payload: {
    currentPassword?: string;
    newPassword: string;
    username?: string;
  }): Promise<Result> {
    const token = this.token();
    if (!token) return { ok: false, error: "Nicht angemeldet." };
    try {
      const res = await this.api.post<{ updated: boolean }>(
        "/api/client-auth/change-password",
        payload,
        token,
      );
      if (!res.ok || !res.data.updated) {
        return { ok: false, error: res.data.error || "Passwort konnte nicht geändert werden." };
      }
      this.showToast("Passwort erfolgreich gespeichert");
      return { ok: true };
    } catch {
      return { ok: false, error: "Netzwerkfehler." };
    }
  }

  async deletePasskey(passkeyId: string): Promise<boolean> {
    const token = this.token();
    if (!token) return false;
    try {
      const res = await this.api.delete(`/api/client-auth/passkeys/${enc(passkeyId)}`, token);
      if (res.ok) this.showToast("Passkey entfernt");
      return res.ok;
    } catch {
      return false;
    }
  }

  async revokeOtherSessions(): Promise<number> {
    const token = this.token();
    if (!token) return 0;
    try {
      const res = await this.api.post<{ revokedCount: number }>(
        "/api/client-auth/logout-all",
        {},
        token,
      );
      const count = res.data.revokedCount ?? 0;
      this.showToast(
        count > 0
          ? `${count} andere Sitzung(en) beendet`
          : "Keine weiteren aktiven Sitzungen gefunden",
      );
      return count;
    } catch {
      return 0;
    }
  }

  startGoogleLogin() {
    if (!this.isBrowser) return;
    const returnTo = window.location.origin + window.location.pathname;
    window.location.href = `${API_BASE}/api/web/google-login?returnTo=${enc(returnTo)}`;
  }

  signOut() {
    this.user.set(null);
    this.bookings.set([]);
    this.bookmarkedIds.set([]);
    this.isAdmin.set(false);
    this.isInstructor.set(false);
    if (this.isBrowser) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(BOOKMARK_STORAGE_KEY);
    }
    this.showToast("Abgemeldet");
  }

  isBookmarked(courseId: string): boolean {
    return this.bookmarkedIds().includes(courseId);
  }

  toggleBookmark(courseId: string) {
    const token = this.token();
    if (!token) {
      this.showToast("Bitte melde dich an, um Kurse zu merken");
      void this.openAuthDialog();
      return;
    }
    const removing = this.isBookmarked(courseId);
    this.bookmarkedIds.update((ids) =>
      removing ? ids.filter((id) => id !== courseId) : [...ids, courseId],
    );
    this.showToast(removing ? "Aus Merkliste entfernt" : "Zur Merkliste hinzugefügt");
    void this.api
      .request(removing ? "DELETE" : "POST", `/api/bookmarks/${enc(courseId)}`, { token })
      .catch(() => undefined);
  }

  async joinWaitlist(courseId: string, sessionId: string): Promise<boolean> {
    const user = this.user();
    if (!user) {
      void this.openAuthDialog();
      return false;
    }
    try {
      const res = await this.api.post(
        "/api/waitlist",
        { courseId, sessionId, participantName: user.name, participantEmail: user.email },
        user.token,
      );
      if (!res.ok) {
        this.showToast(res.data.error || "Warteliste fehlgeschlagen");
        return false;
      }
      this.showToast("Auf der Warteliste eingetragen – du wirst per Mail informiert!");
      return true;
    } catch {
      this.showToast("Warteliste konnte nicht gespeichert werden");
      return false;
    }
  }

  toggleFormat(format: string) {
    this.selectedFormat.update((f) => (f === format ? null : format));
  }

  clearFilters() {
    this.searchQuery.set("");
    this.selectedCategory.set("Alle");
    this.selectedFormat.set(null);
    this.onlyAvailable.set(false);
  }

  courseById(id: string): Course | undefined {
    return this.courses().find((c) => c.id === id);
  }

  /** Public course catalogue. Runs during SSR; the browser reuses the cached response. */
  async loadCourses() {
    this.loading.set(true);
    this.syncError.set(null);
    try {
      const res = await this.api.get<{ courses: Course[] }>("/api/courses");
      if (!res.ok) throw new Error(`Fehler beim Laden (${res.status})`);
      this.courses.set(res.data.courses ?? []);
      this.coursesLoaded.set(true);
    } catch (err) {
      this.syncError.set(
        err instanceof Error && !(err instanceof NetworkError)
          ? err.message
          : "Verbindung zum Backend fehlgeschlagen",
      );
    } finally {
      this.loading.set(false);
    }
  }

  /** Bookings, bookmarks and roles of the signed-in user (browser only). */
  async loadUserData() {
    const token = this.token();
    if (!token) {
      this.bookings.set([]);
      this.bookmarkedIds.set([]);
      this.isAdmin.set(false);
      this.isInstructor.set(false);
      return;
    }
    try {
      const [bookingsRes, bookmarksRes, meRes] = await Promise.all([
        this.api.get<{ bookings: Booking[] }>("/api/bookings", token),
        this.api.get<{ courseIds: string[] }>("/api/bookmarks", token),
        this.api.get<{ isAdmin: boolean; isInstructor: boolean }>("/api/me", token),
      ]);
      this.bookings.set(bookingsRes.ok ? (bookingsRes.data.bookings ?? []) : []);
      const ids = bookmarksRes.data.courseIds;
      this.bookmarkedIds.set(bookmarksRes.ok && Array.isArray(ids) ? ids : []);
      this.isAdmin.set(meRes.ok && Boolean(meRes.data.isAdmin));
      this.isInstructor.set(meRes.ok && Boolean(meRes.data.isInstructor));
    } catch {
      this.syncError.set("Verbindung zum Backend fehlgeschlagen");
    }
  }

  async refresh() {
    await Promise.all([this.loadCourses(), this.loadUserData()]);
  }

  async validateCoupon(
    code: string,
    amountEur: number,
  ): Promise<Result & { code?: string; discountEur?: number; finalAmountEur?: number }> {
    try {
      const res = await this.api.post<{
        valid: boolean;
        code: string;
        discountEur: number;
        finalAmountEur: number;
      }>("/api/coupons/validate", { code, amountEur });
      if (!res.ok || !res.data.valid) {
        return { ok: false, error: res.data.error || "Gutscheincode ungültig." };
      }
      return {
        ok: true,
        code: res.data.code,
        discountEur: res.data.discountEur ?? 0,
        finalAmountEur: res.data.finalAmountEur ?? amountEur,
      };
    } catch {
      return { ok: false, error: "Gutschein konnte nicht geprüft werden." };
    }
  }

  async startStripeCheckout(payload: {
    courseId: string;
    sessionId: string;
    participantName: string;
    participantEmail: string;
    seatCount: number;
    notes: string;
    couponCode?: string;
  }): Promise<Result & { freeBooking?: boolean }> {
    const token = this.token();
    if (!token) return { ok: false, error: "Bitte melde dich zuerst an." };
    try {
      const res = await this.api.post<{
        checkoutUrl: string;
        freeBooking: boolean;
        booking: Booking;
      }>(
        "/api/checkout/session",
        { ...payload, returnOrigin: this.isBrowser ? window.location.origin : undefined },
        token,
      );
      if (!res.ok) return { ok: false, error: res.data.error || "Stripe Checkout fehlgeschlagen." };
      if (res.data.freeBooking) {
        await this.refresh();
        this.showToast(
          `Buchung ${res.data.booking?.bookingCode ?? ""} kostenlos per Gutschein bestätigt!`,
        );
        void this.router.navigateByUrl("/bookings");
        return { ok: true, freeBooking: true };
      }
      if (!res.data.checkoutUrl) {
        return { ok: false, error: res.data.error || "Stripe Checkout fehlgeschlagen." };
      }
      window.location.href = res.data.checkoutUrl;
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Netzwerkfehler bei Stripe Checkout",
      };
    }
  }

  async verifyStripeCheckout(sessionId: string): Promise<void> {
    try {
      const res = await this.api.get<{ paid: boolean; booking: Booking }>(
        `/api/checkout/verify?session_id=${enc(sessionId)}`,
      );
      await this.refresh();
      if (res.data.paid) {
        this.showToast(
          `Zahlung erfolgreich! Buchung ${res.data.booking?.bookingCode ?? ""} bestätigt.`,
        );
      }
    } catch {
      await this.refresh();
    }
  }

  async cancelBooking(bookingId: string): Promise<void> {
    const token = this.token();
    if (!token) {
      this.showToast("Bitte melde dich an, um zu stornieren.");
      return;
    }
    try {
      const res = await this.api.post(`/api/bookings/${enc(bookingId)}/cancel`, {}, token);
      if (!res.ok) {
        this.showToast(res.data.error || "Stornierung fehlgeschlagen");
        return;
      }
      await this.refresh();
      this.showToast("Buchung storniert & Plätze wieder freigegeben");
    } catch {
      this.showToast("Stornierung fehlgeschlagen");
    }
  }

  async rescheduleBooking(bookingId: string, sessionId: string): Promise<Result> {
    const token = this.token();
    if (!token) return { ok: false, error: "Bitte melde dich an." };
    try {
      const res = await this.api.post(
        `/api/bookings/${enc(bookingId)}/reschedule`,
        { sessionId },
        token,
      );
      if (!res.ok) return { ok: false, error: res.data.error || "Umbuchung fehlgeschlagen." };
      await this.refresh();
      this.showToast("Buchung erfolgreich auf neuen Termin umgebucht!");
      return { ok: true };
    } catch {
      return { ok: false, error: "Netzwerkfehler bei der Umbuchung." };
    }
  }

  async fetchCourseReviews(courseId: string): Promise<{
    reviews: CourseReview[];
    averageRating: number;
    reviewCount: number;
    canReview: boolean;
  }> {
    const empty = { reviews: [], averageRating: 0, reviewCount: 0, canReview: false };
    try {
      const res = await this.api.get<typeof empty>(
        `/api/courses/${enc(courseId)}/reviews`,
        this.token(),
      );
      if (!res.ok) return empty;
      return {
        reviews: res.data.reviews ?? [],
        averageRating: res.data.averageRating ?? 0,
        reviewCount: res.data.reviewCount ?? 0,
        canReview: Boolean(res.data.canReview),
      };
    } catch {
      return empty;
    }
  }

  async submitCourseReview(
    courseId: string,
    rating: number,
    comment: string,
  ): Promise<{ reviews: CourseReview[] }> {
    const token = this.token();
    if (!token) throw new Error("Bitte melde dich an, um eine Bewertung abzugeben.");
    const res = await this.api.post<{ reviews: CourseReview[] }>(
      `/api/courses/${enc(courseId)}/reviews`,
      { rating, comment },
      token,
    );
    if (!res.ok) throw new Error(res.data.error || "Bewertung konnte nicht gespeichert werden.");
    void this.loadCourses();
    this.showToast("Vielen Dank für deine Bewertung!");
    return { reviews: res.data.reviews ?? [] };
  }

  showToast(msg: string) {
    if (!this.isBrowser) return;
    this.snackBar.open(msg, undefined, { duration: 3200 });
  }
}
