import { Component, computed, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MAT_DIALOG_DATA, MatDialogModule } from "@angular/material/dialog";
import { MatDividerModule } from "@angular/material/divider";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatTabsModule } from "@angular/material/tabs";

import { AuthDialogMode, KursweltStore } from "../core/store";

@Component({
  selector: "kw-auth-dialog",
  imports: [
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTabsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="head">
      <div>
        <h2 mat-dialog-title>Bei KursWelt anmelden</h2>
        <p class="muted">Wähle deine bevorzugte Anmeldemethode</p>
      </div>
      <button mat-icon-button type="button" mat-dialog-close aria-label="Schließen">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content>
      @if (mode() === "login" || mode() === "register") {
        <div class="quick-methods">
          <button
            mat-stroked-button
            type="button"
            (click)="store.startGoogleLogin()"
            [disabled]="busy()"
          >
            <svg class="g-logo" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            Mit Google fortfahren
          </button>
          <button mat-stroked-button type="button" (click)="passkeyLogin()" [disabled]="busy()">
            <mat-icon>passkey</mat-icon>
            Mit Passkey anmelden
          </button>
        </div>

        <div class="divider"><span>oder mit Benutzername &amp; Passwort</span></div>

        <mat-tab-group
          mat-stretch-tabs
          [selectedIndex]="mode() === 'register' ? 1 : 0"
          (selectedIndexChange)="switchMode($event === 1 ? 'register' : 'login')"
          animationDuration="0ms"
        >
          <mat-tab label="Anmelden" />
          <mat-tab label="Konto erstellen" />
        </mat-tab-group>
      } @else {
        <button mat-button type="button" class="back" (click)="switchMode('login')">
          <mat-icon>arrow_back</mat-icon>
          Zurück zur Anmeldung
        </button>
        <h3 class="sub-title">
          {{ mode() === "forgot" ? "Passwort vergessen" : "Neues Passwort festlegen" }}
        </h3>
      }

      <form #f="ngForm" class="form-stack" (ngSubmit)="submit()">
        @switch (mode()) {
          @case ("login") {
            <mat-form-field>
              <mat-label>Benutzername oder E-Mail</mat-label>
              <input
                matInput
                name="identifier"
                required
                autocomplete="username"
                placeholder="z. B. max.muster"
                [(ngModel)]="identifier"
              />
            </mat-form-field>
          }
          @case ("register") {
            <mat-form-field>
              <mat-label>Benutzername</mat-label>
              <input
                matInput
                name="username"
                required
                minlength="3"
                autocomplete="username"
                placeholder="z. B. max.muster"
                [(ngModel)]="username"
              />
            </mat-form-field>
            <mat-form-field>
              <mat-label>Vollständiger Name</mat-label>
              <input
                matInput
                name="name"
                required
                placeholder="Max Mustermann"
                [(ngModel)]="name"
              />
            </mat-form-field>
            <mat-form-field>
              <mat-label>E-Mail-Adresse</mat-label>
              <input
                matInput
                type="email"
                name="email"
                required
                email
                placeholder="max@beispiel.de"
                [(ngModel)]="email"
              />
              <mat-hint>Für Buchungsbestätigungen</mat-hint>
            </mat-form-field>
          }
          @case ("forgot") {
            <mat-form-field>
              <mat-label>E-Mail-Adresse deines Kontos</mat-label>
              <input
                matInput
                type="email"
                name="email"
                required
                email
                placeholder="max@beispiel.de"
                [(ngModel)]="email"
              />
            </mat-form-field>
          }
          @case ("reset") {
            <mat-form-field>
              <mat-label>Neues Passwort</mat-label>
              <input
                matInput
                type="password"
                name="password"
                required
                minlength="8"
                autocomplete="new-password"
                [(ngModel)]="password"
              />
              <mat-hint>Mindestens 8 Zeichen</mat-hint>
            </mat-form-field>
          }
        }

        @if (mode() === "login" || mode() === "register") {
          <mat-form-field>
            <mat-label>Passwort</mat-label>
            <input
              matInput
              [type]="showPassword() ? 'text' : 'password'"
              name="password"
              required
              minlength="6"
              [autocomplete]="mode() === 'login' ? 'current-password' : 'new-password'"
              [(ngModel)]="password"
            />
            <button
              mat-icon-button
              matSuffix
              type="button"
              (click)="showPassword.set(!showPassword())"
              [attr.aria-label]="showPassword() ? 'Passwort verbergen' : 'Passwort anzeigen'"
            >
              <mat-icon>{{ showPassword() ? "visibility_off" : "visibility" }}</mat-icon>
            </button>
            <mat-hint>Mindestens 6 Zeichen</mat-hint>
          </mat-form-field>
        }

        @if (mode() === "login") {
          <button mat-button type="button" class="forgot" (click)="switchMode('forgot')">
            Passwort vergessen?
          </button>
        }

        @if (info()) {
          <div class="status-box success">{{ info() }}</div>
        }
        @if (error()) {
          <div class="status-box error" role="alert">{{ error() }}</div>
        }

        <button mat-flat-button type="submit" class="submit" [disabled]="busy() || f.invalid">
          @if (busy()) {
            <mat-spinner diameter="18" />
          }
          {{ submitLabel() }}
        </button>
      </form>
    </mat-dialog-content>
  `,
  styles: `
    .head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-right: 8px;
      h2 {
        padding-bottom: 0;
      }
      p {
        margin: 0 24px;
      }
    }
    .quick-methods {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding-top: 8px;
      button {
        height: 44px;
      }
    }
    .g-logo {
      margin-right: 8px;
      vertical-align: middle;
    }
    .divider {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 18px 0 6px;
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-label-medium);
      &::before,
      &::after {
        content: "";
        flex: 1;
        height: 1px;
        background: var(--mat-sys-outline-variant);
      }
    }
    mat-tab-group {
      margin-bottom: 16px;
    }
    .back {
      margin-left: -12px;
    }
    .sub-title {
      margin: 4px 0 16px;
      font: var(--mat-sys-title-medium);
    }
    .forgot {
      align-self: flex-end;
      margin-top: -4px;
    }
    .submit {
      margin-top: 8px;
      height: 44px;
    }
    mat-spinner {
      display: inline-block;
      margin-right: 8px;
      vertical-align: middle;
    }
  `,
})
export class AuthDialog {
  protected readonly store = inject(KursweltStore);
  private readonly data = inject<{ mode?: AuthDialogMode; resetToken?: string }>(MAT_DIALOG_DATA);

  protected readonly mode = signal<AuthDialogMode>(this.data?.mode ?? "login");
  private readonly resetToken = signal(this.data?.resetToken ?? "");

  protected readonly identifier = signal("");
  protected readonly username = signal("");
  protected readonly name = signal("");
  protected readonly email = signal("");
  protected readonly password = signal("");
  protected readonly showPassword = signal(false);

  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly info = signal<string | null>(null);

  protected readonly submitLabel = computed(() => {
    if (this.busy()) return "Bitte warten…";
    switch (this.mode()) {
      case "login":
        return "Mit Passwort anmelden";
      case "register":
        return "Konto erstellen";
      case "forgot":
        return "Reset-Link per E-Mail senden";
      default:
        return "Neues Passwort speichern";
    }
  });

  protected switchMode(mode: AuthDialogMode) {
    this.mode.set(mode);
    this.error.set(null);
    this.info.set(null);
  }

  protected async submit() {
    this.busy.set(true);
    this.error.set(null);
    this.info.set(null);
    try {
      switch (this.mode()) {
        case "login": {
          const res = await this.store.loginWithPassword(this.identifier(), this.password());
          if (!res.ok) this.error.set(res.error ?? "Anmeldung fehlgeschlagen");
          break;
        }
        case "register": {
          const res = await this.store.registerWithPassword({
            username: this.username(),
            password: this.password(),
            name: this.name(),
            email: this.email(),
          });
          if (!res.ok) this.error.set(res.error ?? "Registrierung fehlgeschlagen");
          break;
        }
        case "forgot": {
          const res = await this.store.requestPasswordReset(this.email());
          if (res.ok) this.info.set(res.message ?? null);
          else this.error.set(res.error ?? "Anfrage fehlgeschlagen.");
          break;
        }
        case "reset": {
          const res = await this.store.resetPassword(this.resetToken(), this.password());
          if (res.ok) {
            this.password.set("");
            this.resetToken.set("");
            this.mode.set("login");
            this.info.set("Passwort erfolgreich aktualisiert! Du kannst dich jetzt anmelden.");
          } else {
            this.error.set(res.error ?? "Passwort konnte nicht zurückgesetzt werden.");
          }
          break;
        }
      }
    } finally {
      this.busy.set(false);
    }
  }

  protected async passkeyLogin() {
    this.busy.set(true);
    this.error.set(null);
    const res = await this.store.loginWithPasskey(this.identifier() || undefined);
    this.busy.set(false);
    if (!res.ok) this.error.set(res.error ?? "Passkey-Login fehlgeschlagen");
  }
}
