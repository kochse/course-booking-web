import { NgpDialog, NgpDialogOverlay, NgpDialogTitle, injectDialogRef } from "ng-primitives/dialog";
import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { AuthDialogMode, KursweltStore } from "../core/store";
import { NgpPassword, NgpPasswordInput, NgpPasswordToggle } from "ng-primitives/password";
import { NgpTabButton, NgpTabList, NgpTabPanel, NgpTabset } from "ng-primitives/tabs";

@Component({
  selector: "kw-auth-dialog",
  imports: [
    NgpDialog,
    NgpDialogOverlay,
    NgpDialogTitle,
    FormsModule,
    NgTemplateOutlet,
    NgpTabset,
    NgpTabList,
    NgpTabButton,
    NgpTabPanel,
    NgpPassword,
    NgpPasswordInput,
    NgpPasswordToggle,
  ],
  template: `
    <div ngpDialogOverlay class="kw-overlay">
      <div ngpDialog class="kw-dialog" style="--kw-dialog-width: 460px">
        <div class="dialog">
          <div class="dialog-head">
            <div>
              <h2 ngpDialogTitle id="kw-auth-title">Bei KursWelt anmelden</h2>
              <p>Wähle deine bevorzugte Anmeldemethode</p>
            </div>
            <button
              class="btn icon-only"
              type="button"
              (click)="ref.close()"
              aria-label="Schließen"
            >
              <span class="icon" aria-hidden="true">close</span>
            </button>
          </div>

          @if (mode() === "login" || mode() === "register") {
            <div class="quick-methods">
              <button
                class="btn outline lg"
                type="button"
                (click)="store.startGoogleLogin()"
                [disabled]="busy()"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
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
              <button
                class="btn outline lg"
                type="button"
                (click)="passkeyLogin()"
                [disabled]="busy()"
              >
                <span class="icon" aria-hidden="true">passkey</span>
                Mit Passkey anmelden
              </button>
            </div>

            <div class="or"><span>oder mit Benutzername &amp; Passwort</span></div>

            <div
              ngpTabset
              id="kw-auth-tabs"
              [ngpTabsetValue]="mode()"
              (ngpTabsetValueChange)="onTabChange($event)"
            >
              <div ngpTabList class="tablist stretch" aria-label="Anmeldeart">
                <button ngpTabButton ngpTabButtonValue="login" type="button" class="tab">
                  Anmelden
                </button>
                <button ngpTabButton ngpTabButtonValue="register" type="button" class="tab">
                  Konto erstellen
                </button>
              </div>
              <div ngpTabPanel ngpTabPanelValue="login" class="tab-panel">
                @if (mode() === "login") {
                  <ng-container [ngTemplateOutlet]="authForm" />
                }
              </div>
              <div ngpTabPanel ngpTabPanelValue="register" class="tab-panel">
                @if (mode() === "register") {
                  <ng-container [ngTemplateOutlet]="authForm" />
                }
              </div>
            </div>
          } @else {
            <div>
              <button class="btn sm back" type="button" (click)="switchMode('login')">
                <span class="icon sm" aria-hidden="true">arrow_back</span>
                Zurück zur Anmeldung
              </button>
              <h3 class="sub-title">
                {{ mode() === "forgot" ? "Passwort vergessen" : "Neues Passwort festlegen" }}
              </h3>
            </div>
            <ng-container [ngTemplateOutlet]="authForm" />
          }

          <ng-template #authForm>
            <form #f="ngForm" class="form-stack" (ngSubmit)="submit()">
              @switch (mode()) {
                @case ("login") {
                  <label class="field">
                    Benutzername oder E-Mail
                    <input
                      class="input"
                      name="identifier"
                      required
                      autocomplete="username"
                      placeholder="z. B. max.muster"
                      [(ngModel)]="identifier"
                    />
                  </label>
                }
                @case ("register") {
                  <label class="field">
                    Benutzername
                    <input
                      class="input"
                      name="username"
                      required
                      minlength="3"
                      autocomplete="username"
                      placeholder="z. B. max.muster"
                      [(ngModel)]="username"
                    />
                  </label>
                  <label class="field">
                    Vollständiger Name
                    <input
                      class="input"
                      name="name"
                      required
                      autocomplete="name"
                      placeholder="Max Mustermann"
                      [(ngModel)]="name"
                    />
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
                      placeholder="max@beispiel.de"
                      [(ngModel)]="email"
                    />
                    <span class="hint">Für Buchungsbestätigungen</span>
                  </label>
                }
                @case ("forgot") {
                  <label class="field">
                    E-Mail-Adresse deines Kontos
                    <input
                      class="input"
                      type="email"
                      name="email"
                      required
                      email
                      autocomplete="email"
                      placeholder="max@beispiel.de"
                      [(ngModel)]="email"
                    />
                  </label>
                }
                @case ("reset") {
                  <label class="field">
                    Neues Passwort
                    <input
                      class="input"
                      type="password"
                      name="password"
                      required
                      minlength="8"
                      autocomplete="new-password"
                      [(ngModel)]="password"
                    />
                    <span class="hint">Mindestens 8 Zeichen</span>
                  </label>
                }
              }

              @if (mode() === "login" || mode() === "register") {
                <div class="field">
                  <label for="kw-auth-password">Passwort</label>
                  <div class="input-group" ngpPassword>
                    <input
                      ngpPasswordInput
                      id="kw-auth-password"
                      class="input"
                      name="password"
                      required
                      minlength="6"
                      [autocomplete]="mode() === 'login' ? 'current-password' : 'new-password'"
                      [(ngModel)]="password"
                      aria-describedby="kw-auth-password-hint"
                    />
                    <button
                      ngpPasswordToggle
                      class="btn icon-only suffix"
                      ngpPasswordToggleShownAnnouncement="Passwort wird angezeigt"
                      ngpPasswordToggleHiddenAnnouncement="Passwort ist verborgen"
                    >
                      <!-- ngpPasswordToggle only labels text-less buttons, and the icon
                           ligature counts as text, so the label comes as hidden text. -->
                      <span class="visible-on">
                        <span class="icon" aria-hidden="true">visibility_off</span>
                        <span class="cdk-visually-hidden">Passwort verbergen</span>
                      </span>
                      <span class="visible-off">
                        <span class="icon" aria-hidden="true">visibility</span>
                        <span class="cdk-visually-hidden">Passwort anzeigen</span>
                      </span>
                    </button>
                  </div>
                  <span class="hint" id="kw-auth-password-hint">Mindestens 6 Zeichen</span>
                </div>
              }

              @if (mode() === "login") {
                <button class="btn sm forgot" type="button" (click)="switchMode('forgot')">
                  Passwort vergessen?
                </button>
              }

              @if (info()) {
                <div class="status-box success" role="status">{{ info() }}</div>
              }
              @if (error()) {
                <div class="status-box error" role="alert">{{ error() }}</div>
              }

              <button class="btn primary lg" type="submit" [disabled]="busy() || f.invalid">
                @if (busy()) {
                  <span class="spinner" aria-hidden="true"></span>
                }
                {{ submitLabel() }}
              </button>
            </form>
          </ng-template>
        </div>
      </div>
    </div>
  `,
  styles: `
    [ngpPasswordToggle] .visible-on,
    [ngpPasswordToggle][data-visible] .visible-off {
      display: none;
    }
    [ngpPasswordToggle][data-visible] .visible-on {
      display: inline-flex;
    }
    .tab-panel {
      padding-top: 20px;
    }
    .tab-panel:not([data-active]) {
      display: none;
    }
    .quick-methods {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .or {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--kw-text-muted);
      font-size: 12px;
      font-weight: 600;
      &::before,
      &::after {
        content: "";
        flex: 1;
        height: 1px;
        background: var(--kw-border-soft);
      }
    }
    .back {
      margin-left: -12px;
    }
    .sub-title {
      margin-top: 8px;
      font-size: 16px;
    }
    .forgot {
      align-self: flex-end;
      margin-top: -6px;
      color: var(--kw-primary);
    }
    .input-group .input {
      padding-left: 14px;
      padding-right: 48px;
    }
  `,
})
export class AuthDialog {
  protected readonly store = inject(KursweltStore);
  private readonly data = injectDialogRef<{ mode?: AuthDialogMode; resetToken?: string }>().data;
  protected readonly ref = injectDialogRef();

  protected readonly mode = signal<AuthDialogMode>(this.data?.mode ?? "login");
  private readonly resetToken = signal(this.data?.resetToken ?? "");

  protected readonly identifier = signal("");
  protected readonly username = signal("");
  protected readonly name = signal("");
  protected readonly email = signal("");
  protected readonly password = signal("");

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

  protected onTabChange(value: string | undefined) {
    this.switchMode(value === "register" ? "register" : "login");
  }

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
