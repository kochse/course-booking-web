import { Component, inject, input } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";

import { KursweltStore } from "../core/store";

@Component({
  selector: "kw-login-required",
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="empty-state">
      <mat-icon>lock</mat-icon>
      <h3>Anmeldung erforderlich</h3>
      <p>{{ message() }}</p>
      <button mat-flat-button type="button" (click)="store.openAuthDialog()">
        <mat-icon>login</mat-icon>
        Anmelden
      </button>
    </div>
  `,
})
export class LoginRequired {
  protected readonly store = inject(KursweltStore);
  readonly message = input(
    "Melde dich an (Google, Benutzername & Passwort oder Passkey), um fortzufahren.",
  );
}
