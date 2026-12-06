import { browser } from "$app/environment";

export const API_BASE = "https://kurswelt-admin.kochsebastian.workers.dev";

export interface CourseSession {
  id: string;
  courseId: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  totalSeats: number;
  bookedSeats: number;
  availableSeats: number;
}

export interface CourseReview {
  id: string;
  courseId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  isMine: boolean;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: string;
  format: string;
  instructorName: string;
  instructorTitle: string;
  priceEur: number;
  durationLabel: string;
  rating: number;
  reviewCount: number;
  accentStartHex: string;
  accentEndHex: string;
  sessions: CourseSession[];
}

export interface Booking {
  id: string;
  bookingCode: string;
  courseId: string;
  courseTitle: string;
  sessionId: string;
  sessionDateLabel: string;
  sessionLocation: string;
  participantName: string;
  participantEmail: string;
  seatCount: number;
  totalPriceEur: number;
  bookedAtLabel: string;
  status: string;
  paymentStatus: string;
  stripeSessionId: string | null;
  notes: string;
}

export interface AuthUser {
  token: string;
  name: string;
  email: string;
}

export interface PasskeyItem {
  id: string;
  deviceName: string;
  createdAt: string;
}

export interface AccountOverview {
  user: {
    id: string;
    name: string;
    email: string;
    username: string | null;
    hasPassword: boolean;
    isAdmin: boolean;
  };
  passkeys: PasskeyItem[];
  activeSessionsCount: number;
}

export const CATEGORIES = [
  "Alle",
  "Entwicklung",
  "Design",
  "Business",
  "Sprachen",
  "Fitness",
  "Kreativ",
] as const;

export const FORMATS = ["Online Live", "Präsenz", "Hybrid"] as const;

const AUTH_STORAGE_KEY = "kurswelt_web_auth";
const BOOKMARK_STORAGE_KEY = "kurswelt_web_bookmarks";
const THEME_STORAGE_KEY = "kurswelt_web_theme";

class KursWeltStore {
  courses = $state<Course[]>([]);
  bookings = $state<Booking[]>([]);
  bookmarkedIds = $state<string[]>([]);
  user = $state<AuthUser | null>(null);
  isAdmin = $state<boolean>(false);
  isInstructor = $state<boolean>(false);
  darkMode = $state<boolean>(false);
  showAuthModal = $state<boolean>(false);

  loading = $state<boolean>(false);
  syncError = $state<string | null>(null);
  toast = $state<string | null>(null);

  searchQuery = $state<string>("");
  selectedCategory = $state<string>("Alle");
  selectedFormat = $state<string | null>(null);
  onlyAvailable = $state<boolean>(false);

  private initialized = false;

  filteredCourses = $derived.by(() => {
    const q = this.searchQuery.trim().toLowerCase();
    return this.courses.filter((c) => {
      const matchCat = this.selectedCategory === "Alle" || c.category === this.selectedCategory;
      const normFormat = (f: string) => f.toLowerCase().replace("ä", "ae");
      const matchFormat =
        !this.selectedFormat || normFormat(c.format) === normFormat(this.selectedFormat);
      const matchAvail = !this.onlyAvailable || c.sessions.some((s) => s.availableSeats > 0);
      const matchQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return matchCat && matchFormat && matchAvail && matchQuery;
    });
  });

  bookmarkedCourses = $derived(this.courses.filter((c) => this.bookmarkedIds.includes(c.id)));

  activeBookingCount = $derived(this.bookings.filter((b) => b.status === "BESTAETIGT").length);

  hasActiveFilters = $derived(
    this.searchQuery.trim().length > 0 ||
      this.selectedCategory !== "Alle" ||
      this.selectedFormat !== null ||
      this.onlyAvailable,
  );

  init() {
    if (!browser || this.initialized) return;
    this.initialized = true;

    // Load theme
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === "dark") {
      this.darkMode = true;
      document.documentElement.setAttribute("data-theme", "dark");
    }

    // Bookmarks are strictly loaded per authenticated user from the backend
    localStorage.removeItem(BOOKMARK_STORAGE_KEY);

    // Check URL for Google OAuth return (?token=...&name=...&email=...)
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const email = params.get("email");
    const name = params.get("name");
    if (token && email) {
      const authUser: AuthUser = {
        token,
        email,
        name: name || email.split("@")[0],
      };
      this.user = authUser;
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      params.delete("token");
      params.delete("name");
      params.delete("email");
      const nextUrl = window.location.pathname + (params.toString() ? `?${params.toString()}` : "");
      window.history.replaceState({}, "", nextUrl);
      this.showToast(`Angemeldet als ${authUser.name}`);
    } else {
      try {
        const rawAuth = localStorage.getItem(AUTH_STORAGE_KEY);
        if (rawAuth) this.user = JSON.parse(rawAuth);
      } catch {
        // ignore
      }
    }

    void this.refresh();
  }

  toggleTheme() {
    this.darkMode = !this.darkMode;
    if (browser) {
      if (this.darkMode) {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem(THEME_STORAGE_KEY, "dark");
      } else {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem(THEME_STORAGE_KEY, "light");
      }
    }
  }

  openAuthModal() {
    this.showAuthModal = true;
  }

  closeAuthModal() {
    this.showAuthModal = false;
  }

  private setAuthenticatedUser(authUser: AuthUser, toastText?: string) {
    this.user = authUser;
    this.showAuthModal = false;
    if (browser) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
    }
    if (toastText) this.showToast(toastText);
    void this.refresh();
  }

  async loginWithPassword(
    identifier: string,
    password: string,
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/api/client-auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: { name: string; email: string };
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        return { ok: false, error: data.error || "Anmeldung fehlgeschlagen." };
      }
      this.setAuthenticatedUser(
        { token: data.token, name: data.user.name, email: data.user.email },
        `Angemeldet als ${data.user.name}`,
      );
      return { ok: true };
    } catch {
      return { ok: false, error: "Netzwerkfehler bei der Anmeldung." };
    }
  }

  async registerWithPassword(payload: {
    username: string;
    password: string;
    name: string;
    email: string;
  }): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/api/client-auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: { name: string; email: string };
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        return { ok: false, error: data.error || "Registrierung fehlgeschlagen." };
      }
      this.setAuthenticatedUser(
        { token: data.token, name: data.user.name, email: data.user.email },
        `Willkommen, ${data.user.name}!`,
      );
      return { ok: true };
    } catch {
      return { ok: false, error: "Netzwerkfehler bei der Registrierung." };
    }
  }

  private b64uToBuf(s: string): Uint8Array<ArrayBuffer> {
    const p = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
    const bin = atob(p);
    const buf = new ArrayBuffer(bin.length);
    const arr = new Uint8Array(buf);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  private bufToB64u(buf: ArrayBuffer): string {
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  async loginWithPasskey(identifier?: string): Promise<{ ok: boolean; error?: string }> {
    if (!browser || !window.PublicKeyCredential) {
      return { ok: false, error: "Passkeys werden von diesem Browser nicht unterstützt." };
    }
    try {
      const optRes = await fetch(`${API_BASE}/api/client-auth/passkey/login/options`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier?.trim() || undefined }),
      });
      const opts = await optRes.json();
      if (!optRes.ok) return { ok: false, error: opts.error || "Passkey-Optionen fehlgeschlagen." };

      const publicKey: PublicKeyCredentialRequestOptions = {
        challenge: this.b64uToBuf(opts.challenge),
        rpId: opts.rpId,
        timeout: opts.timeout,
        userVerification: opts.userVerification,
        allowCredentials: (opts.allowCredentials ?? []).map(
          (c: { id: string; type: "public-key" }) => ({
            type: "public-key",
            id: this.b64uToBuf(c.id),
          }),
        ),
      };
      const cred = (await navigator.credentials.get({ publicKey })) as PublicKeyCredential | null;
      if (!cred) return { ok: false, error: "Passkey-Abfrage abgebrochen." };
      const resp = cred.response as AuthenticatorAssertionResponse;

      const verRes = await fetch(`${API_BASE}/api/client-auth/passkey/login/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentialId: cred.id,
          clientDataJSON: this.bufToB64u(resp.clientDataJSON),
          authenticatorData: this.bufToB64u(resp.authenticatorData),
          signature: this.bufToB64u(resp.signature),
        }),
      });
      const data = (await verRes.json()) as {
        token?: string;
        user?: { name: string; email: string };
        error?: string;
      };
      if (!verRes.ok || !data.token || !data.user) {
        return { ok: false, error: data.error || "Passkey-Login fehlgeschlagen." };
      }
      this.setAuthenticatedUser(
        { token: data.token, name: data.user.name, email: data.user.email },
        `Mit Passkey angemeldet: ${data.user.name}`,
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Passkey-Anmeldung abgebrochen.",
      };
    }
  }

  async registerPasskey(): Promise<{ ok: boolean; error?: string }> {
    if (!this.user?.token) return { ok: false, error: "Bitte zuerst anmelden." };
    if (!browser || !window.PublicKeyCredential) {
      return { ok: false, error: "Passkeys werden von diesem Browser nicht unterstützt." };
    }
    try {
      const optRes = await fetch(`${API_BASE}/api/client-auth/passkey/register/options`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.user.token}`,
        },
        body: "{}",
      });
      const opts = await optRes.json();
      if (!optRes.ok) return { ok: false, error: opts.error || "Passkey-Optionen fehlgeschlagen." };

      const publicKey: PublicKeyCredentialCreationOptions = {
        challenge: this.b64uToBuf(opts.challenge),
        rp: opts.rp,
        user: {
          id: this.b64uToBuf(opts.user.id),
          name: opts.user.name,
          displayName: opts.user.displayName,
        },
        pubKeyCredParams: opts.pubKeyCredParams,
        timeout: opts.timeout,
        attestation: opts.attestation,
        authenticatorSelection: opts.authenticatorSelection,
        excludeCredentials: (opts.excludeCredentials ?? []).map((c: { id: string }) => ({
          type: "public-key",
          id: this.b64uToBuf(c.id),
        })),
      };
      const cred = (await navigator.credentials.create({
        publicKey,
      })) as PublicKeyCredential | null;
      if (!cred) return { ok: false, error: "Passkey-Erstellung abgebrochen." };
      const resp = cred.response as AuthenticatorAttestationResponse;
      const spki = resp.getPublicKey?.();
      if (!spki) return { ok: false, error: "Browser liefert keinen SPKI-Public-Key." };
      const alg = resp.getPublicKeyAlgorithm?.() ?? -7;

      const verRes = await fetch(`${API_BASE}/api/client-auth/passkey/register/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.user.token}`,
        },
        body: JSON.stringify({
          credentialId: cred.id,
          clientDataJSON: this.bufToB64u(resp.clientDataJSON),
          publicKeySpki: this.bufToB64u(spki),
          algorithm: alg,
          deviceName: navigator.platform || "Web Browser",
        }),
      });
      const ver = (await verRes.json()) as { registered?: boolean; error?: string };
      if (!verRes.ok || !ver.registered) {
        return { ok: false, error: ver.error || "Passkey konnte nicht gespeichert werden." };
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
    if (!this.user?.token) return null;
    try {
      const res = await fetch(`${API_BASE}/api/client-auth/account`, {
        headers: { Authorization: `Bearer ${this.user.token}` },
      });
      if (!res.ok) return null;
      return (await res.json()) as AccountOverview;
    } catch {
      return null;
    }
  }

  async updateProfile(name: string, username?: string): Promise<{ ok: boolean; error?: string }> {
    if (!this.user?.token) return { ok: false, error: "Nicht angemeldet." };
    try {
      const res = await fetch(`${API_BASE}/api/client-auth/account`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.user.token}`,
        },
        body: JSON.stringify({ name, username }),
      });
      const data = (await res.json()) as { user?: { name: string; email: string }; error?: string };
      if (!res.ok || !data.user) {
        return { ok: false, error: data.error || "Profil konnte nicht gespeichert werden." };
      }
      this.setAuthenticatedUser(
        { token: this.user.token, name: data.user.name, email: data.user.email },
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
  }): Promise<{ ok: boolean; error?: string }> {
    if (!this.user?.token) return { ok: false, error: "Nicht angemeldet." };
    try {
      const res = await fetch(`${API_BASE}/api/client-auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.user.token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { updated?: boolean; error?: string };
      if (!res.ok || !data.updated) {
        return { ok: false, error: data.error || "Passwort konnte nicht geändert werden." };
      }
      this.showToast("Passwort erfolgreich gespeichert");
      return { ok: true };
    } catch {
      return { ok: false, error: "Netzwerkfehler." };
    }
  }

  async deletePasskey(passkeyId: string): Promise<boolean> {
    if (!this.user?.token) return false;
    try {
      const res = await fetch(
        `${API_BASE}/api/client-auth/passkeys/${encodeURIComponent(passkeyId)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${this.user.token}` },
        },
      );
      if (res.ok) {
        this.showToast("Passkey entfernt");
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async revokeOtherSessions(): Promise<number> {
    if (!this.user?.token) return 0;
    try {
      const res = await fetch(`${API_BASE}/api/client-auth/logout-all`, {
        method: "POST",
        headers: { Authorization: `Bearer ${this.user.token}` },
      });
      const data = (await res.json()) as { revokedCount?: number };
      const count = data.revokedCount ?? 0;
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
    if (!browser) return;
    const returnTo = window.location.origin + window.location.pathname;
    window.location.href = `${API_BASE}/api/web/google-login?returnTo=${encodeURIComponent(returnTo)}`;
  }

  signOut() {
    this.user = null;
    this.bookings = [];
    this.bookmarkedIds = [];
    if (browser) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(BOOKMARK_STORAGE_KEY);
    }
    this.showToast("Abgemeldet");
  }

  toggleBookmark(courseId: string) {
    if (!this.user?.token) {
      this.showToast("Bitte melde dich an, um Kurse zu merken");
      this.openAuthModal();
      return;
    }
    const removing = this.bookmarkedIds.includes(courseId);
    if (removing) {
      this.bookmarkedIds = this.bookmarkedIds.filter((id) => id !== courseId);
      this.showToast("Aus Merkliste entfernt");
    } else {
      this.bookmarkedIds = [...this.bookmarkedIds, courseId];
      this.showToast("Zur Merkliste hinzugefügt");
    }
    void fetch(`${API_BASE}/api/bookmarks/${encodeURIComponent(courseId)}`, {
      method: removing ? "DELETE" : "POST",
      headers: { Authorization: `Bearer ${this.user.token}` },
    });
  }

  async joinWaitlist(courseId: string, sessionId: string): Promise<boolean> {
    if (!this.user?.token) {
      this.openAuthModal();
      return false;
    }
    try {
      const res = await fetch(`${API_BASE}/api/waitlist`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.user.token}`,
        },
        body: JSON.stringify({
          courseId,
          sessionId,
          participantName: this.user.name,
          participantEmail: this.user.email,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        this.showToast(err.error || "Warteliste fehlgeschlagen");
        return false;
      }
      this.showToast("Auf der Warteliste eingetragen – du wirst per Mail informiert!");
      return true;
    } catch {
      this.showToast("Warteliste konnte nicht gespeichert werden");
      return false;
    }
  }

  isBookmarked(courseId: string): boolean {
    return this.bookmarkedIds.includes(courseId);
  }

  toggleFormat(format: string) {
    this.selectedFormat = this.selectedFormat === format ? null : format;
  }

  clearFilters() {
    this.searchQuery = "";
    this.selectedCategory = "Alle";
    this.selectedFormat = null;
    this.onlyAvailable = false;
  }

  courseById(id: string): Course | undefined {
    return this.courses.find((c) => c.id === id);
  }

  async refresh() {
    this.loading = true;
    this.syncError = null;
    try {
      const coursesRes = await fetch(`${API_BASE}/api/courses`);
      if (!coursesRes.ok) throw new Error(`Fehler beim Laden (${coursesRes.status})`);
      const cData = (await coursesRes.json()) as { courses: Course[] };
      this.courses = cData.courses ?? [];

      if (this.user?.token) {
        const [bookingsRes, bookmarksRes, meRes] = await Promise.all([
          fetch(`${API_BASE}/api/bookings`, {
            headers: { Authorization: `Bearer ${this.user.token}` },
          }),
          fetch(`${API_BASE}/api/bookmarks`, {
            headers: { Authorization: `Bearer ${this.user.token}` },
          }),
          fetch(`${API_BASE}/api/me`, {
            headers: { Authorization: `Bearer ${this.user.token}` },
          }),
        ]);
        if (bookingsRes.ok) {
          const bData = (await bookingsRes.json()) as { bookings: Booking[] };
          this.bookings = bData.bookings ?? [];
        } else {
          this.bookings = [];
        }
        if (bookmarksRes.ok) {
          const bmData = (await bookmarksRes.json()) as { courseIds: string[] };
          this.bookmarkedIds = Array.isArray(bmData.courseIds) ? bmData.courseIds : [];
        } else {
          this.bookmarkedIds = [];
        }
        if (meRes.ok) {
          const meData = (await meRes.json()) as { isAdmin?: boolean; isInstructor?: boolean };
          this.isAdmin = Boolean(meData.isAdmin);
          this.isInstructor = Boolean(meData.isInstructor);
        } else {
          this.isAdmin = false;
          this.isInstructor = false;
        }
      } else {
        this.bookings = [];
        this.bookmarkedIds = [];
        this.isAdmin = false;
        this.isInstructor = false;
      }
    } catch (err) {
      this.syncError = err instanceof Error ? err.message : "Verbindung zum Backend fehlgeschlagen";
    } finally {
      this.loading = false;
    }
  }

  async validateCoupon(
    code: string,
    amountEur: number,
  ): Promise<{
    ok: boolean;
    code?: string;
    discountEur?: number;
    finalAmountEur?: number;
    error?: string;
  }> {
    try {
      const res = await fetch(`${API_BASE}/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, amountEur }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        valid?: boolean;
        code?: string;
        discountEur?: number;
        finalAmountEur?: number;
        error?: string;
      };
      if (!res.ok || !data.valid) {
        return { ok: false, error: data.error || "Gutscheincode ungültig." };
      }
      return {
        ok: true,
        code: data.code,
        discountEur: data.discountEur ?? 0,
        finalAmountEur: data.finalAmountEur ?? amountEur,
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
  }): Promise<{ ok: boolean; freeBooking?: boolean; error?: string }> {
    if (!this.user) {
      return { ok: false, error: "Bitte melde dich zuerst an." };
    }
    try {
      const res = await fetch(`${API_BASE}/api/checkout/session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.user.token}`,
        },
        body: JSON.stringify({
          ...payload,
          returnOrigin: browser ? window.location.origin : undefined,
        }),
      });
      const data = (await res.json()) as {
        checkoutUrl?: string;
        freeBooking?: boolean;
        booking?: Booking;
        error?: string;
      };
      if (!res.ok) {
        return { ok: false, error: data.error || "Stripe Checkout fehlgeschlagen." };
      }
      if (data.freeBooking) {
        await this.refresh();
        this.showToast(
          `Buchung ${data.booking?.bookingCode ?? ""} kostenlos per Gutschein bestätigt!`,
        );
        if (browser) window.location.href = "/bookings";
        return { ok: true, freeBooking: true };
      }
      if (!data.checkoutUrl) {
        return { ok: false, error: data.error || "Stripe Checkout fehlgeschlagen." };
      }
      window.location.href = data.checkoutUrl;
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
      const res = await fetch(
        `${API_BASE}/api/checkout/verify?session_id=${encodeURIComponent(sessionId)}`,
      );
      const data = (await res.json()) as { paid?: boolean; booking?: Booking };
      await this.refresh();
      if (data.paid) {
        this.showToast(
          `Zahlung erfolgreich! Buchung ${data.booking?.bookingCode ?? ""} bestätigt.`,
        );
      }
    } catch {
      await this.refresh();
    }
  }

  async cancelBooking(bookingId: string): Promise<void> {
    if (!this.user) {
      this.showToast("Bitte melde dich an, um zu stornieren.");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/bookings/${encodeURIComponent(bookingId)}/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.user.token}`,
        },
        body: "{}",
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        this.showToast(err.error || "Stornierung fehlgeschlagen");
        return;
      }
      await this.refresh();
      this.showToast("Buchung storniert & Plätze wieder freigegeben");
    } catch {
      this.showToast("Stornierung fehlgeschlagen");
    }
  }

  async rescheduleBooking(
    bookingId: string,
    sessionId: string,
  ): Promise<{ ok: boolean; error?: string }> {
    if (!this.user?.token) {
      return { ok: false, error: "Bitte melde dich an." };
    }
    try {
      const res = await fetch(
        `${API_BASE}/api/bookings/${encodeURIComponent(bookingId)}/reschedule`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.user.token}`,
          },
          body: JSON.stringify({ sessionId }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        return { ok: false, error: data.error || "Umbuchung fehlgeschlagen." };
      }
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
    try {
      const headers: Record<string, string> = {};
      if (this.user?.token) {
        headers.Authorization = `Bearer ${this.user.token}`;
      }
      const res = await fetch(`${API_BASE}/api/courses/${encodeURIComponent(courseId)}/reviews`, {
        headers,
      });
      if (!res.ok) {
        return { reviews: [], averageRating: 0, reviewCount: 0, canReview: false };
      }
      return (await res.json()) as {
        reviews: CourseReview[];
        averageRating: number;
        reviewCount: number;
        canReview: boolean;
      };
    } catch {
      return { reviews: [], averageRating: 0, reviewCount: 0, canReview: false };
    }
  }

  async submitCourseReview(
    courseId: string,
    rating: number,
    comment: string,
  ): Promise<{ reviews: CourseReview[]; averageRating: number; reviewCount: number }> {
    if (!this.user?.token) {
      throw new Error("Bitte melde dich an, um eine Bewertung abzugeben.");
    }
    const res = await fetch(`${API_BASE}/api/courses/${encodeURIComponent(courseId)}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.user.token}`,
      },
      body: JSON.stringify({ rating, comment }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      reviews?: CourseReview[];
      averageRating?: number;
      reviewCount?: number;
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || "Bewertung konnte nicht gespeichert werden.");
    }
    await this.refresh();
    this.showToast("Vielen Dank für deine Bewertung!");
    return {
      reviews: data.reviews ?? [],
      averageRating: data.averageRating ?? 0,
      reviewCount: data.reviewCount ?? 0,
    };
  }

  showToast(msg: string) {
    this.toast = msg;
    setTimeout(() => {
      if (this.toast === msg) this.toast = null;
    }, 3200);
  }
}

export const store = new KursWeltStore();
