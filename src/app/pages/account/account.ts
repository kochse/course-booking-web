import { Component, afterNextRender, effect, inject, signal, untracked } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatDialog } from "@angular/material/dialog";
import { MatDividerModule } from "@angular/material/divider";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatListModule } from "@angular/material/list";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { ActivatedRoute, Router } from "@angular/router";

import { Api } from "../../core/api";
import type { AccountOverview, UserNotification } from "../../core/models";
import { KursweltStore } from "../../core/store";
import { confirmDialog } from "../../shared/confirm-dialog";
import { LoginRequired } from "../../shared/login-required";

@Component({
  selector: "kw-account",
  imports: [
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatProgressSpinnerModule,
    LoginRequired,
  ],
  templateUrl: "./account.html",
  styleUrl: "./account.scss",
})
export class AccountPage {
  protected readonly store = inject(KursweltStore);
  private readonly api = inject(Api);
  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly overview = signal<AccountOverview | null>(null);
  protected readonly notifications = signal<UserNotification[]>([]);
  protected readonly unreadCount = signal(0);
  protected readonly loading = signal(true);
  protected readonly verifyBusy = signal(false);

  protected readonly name = signal("");
  protected readonly username = signal("");
  protected readonly profileBusy = signal(false);
  protected readonly profileError = signal<string | null>(null);

  protected readonly currentPassword = signal("");
  protected readonly newPassword = signal("");
  protected readonly newUsername = signal("");
  protected readonly pwBusy = signal(false);
  protected readonly pwError = signal<string | null>(null);

  protected readonly passkeyBusy = signal(false);

  constructor() {
    afterNextRender(() => {
      this.store.init();
      if (this.route.snapshot.queryParamMap.get("verified") === "1") {
        this.store.showToast("E-Mail-Adresse erfolgreich bestätigt!");
        void this.router.navigate([], { queryParams: {}, replaceUrl: true });
      }
    });

    effect(() => {
      const token = this.store.token();
      untracked(() => {
        if (token) void this.load();
        else {
          this.overview.set(null);
          this.loading.set(false);
        }
      });
    });
  }

  private async load() {
    const token = this.store.token();
    if (!token) return;
    this.loading.set(true);
    const [data] = await Promise.all([
      this.store.fetchAccountOverview(),
      this.loadNotifications(token),
    ]);
    this.overview.set(data);
    if (data) {
      this.name.set(data.user.name);
      this.username.set(data.user.username ?? "");
    }
    this.loading.set(false);
  }

  private async loadNotifications(token: string) {
    try {
      const res = await this.api.get<{ notifications: UserNotification[]; unreadCount: number }>(
        "/api/notifications",
        token,
      );
      if (res.ok) {
        this.notifications.set(res.data.notifications ?? []);
        this.unreadCount.set(res.data.unreadCount ?? 0);
      }
    } catch {
      // optional
    }
  }

  protected async requestEmailVerification() {
    const token = this.store.token();
    if (!token || this.verifyBusy()) return;
    this.verifyBusy.set(true);
    try {
      const res = await this.api.post("/api/client-auth/request-verification", {}, token);
      this.store.showToast(
        res.ok
          ? "Bestätigungs-E-Mail wurde in die Queue gestellt!"
          : (res.data.error ?? "Bestätigungs-E-Mail konnte nicht gesendet werden."),
      );
    } catch {
      this.store.showToast("Netzwerkfehler.");
    } finally {
      this.verifyBusy.set(false);
    }
  }

  protected async markNotificationsRead() {
    const token = this.store.token();
    if (!token) return;
    try {
      await this.api.post("/api/notifications/read-all", {}, token);
      this.notifications.update((list) => list.map((n) => ({ ...n, read: true })));
      this.unreadCount.set(0);
    } catch {
      this.store.showToast("Netzwerkfehler.");
    }
  }

  protected async saveProfile() {
    this.profileBusy.set(true);
    this.profileError.set(null);
    const res = await this.store.updateProfile(this.name(), this.username() || undefined);
    this.profileBusy.set(false);
    if (!res.ok) this.profileError.set(res.error ?? "Fehler beim Speichern");
  }

  protected async savePassword() {
    const hasPassword = this.overview()?.user.hasPassword;
    this.pwBusy.set(true);
    this.pwError.set(null);
    const res = await this.store.changePassword({
      currentPassword: hasPassword ? this.currentPassword() : undefined,
      newPassword: this.newPassword(),
      username: !hasPassword ? this.newUsername() || undefined : undefined,
    });
    this.pwBusy.set(false);
    if (!res.ok) {
      this.pwError.set(res.error ?? "Passwort konnte nicht gespeichert werden");
      return;
    }
    this.currentPassword.set("");
    this.newPassword.set("");
    this.newUsername.set("");
    await this.load();
  }

  protected async addPasskey() {
    this.passkeyBusy.set(true);
    const res = await this.store.registerPasskey();
    this.passkeyBusy.set(false);
    if (!res.ok) {
      if (res.error) this.store.showToast(res.error);
      return;
    }
    await this.load();
  }

  protected async removePasskey(id: string) {
    const ok = await confirmDialog(this.dialog, {
      title: "Passkey entfernen?",
      message: "Mit diesem Passkey kannst du dich danach nicht mehr anmelden.",
      confirmLabel: "Entfernen",
      danger: true,
    });
    if (ok && (await this.store.deletePasskey(id))) await this.load();
  }

  protected async logoutOthers() {
    await this.store.revokeOtherSessions();
    await this.load();
  }
}
