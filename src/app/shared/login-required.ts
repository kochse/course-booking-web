import { Component, inject, input } from "@angular/core";

import { KursweltStore } from "../core/store";

@Component({
  selector: "kw-login-required",
  template: `
    <div class="empty-state">
      <span class="icon" aria-hidden="true">lock</span>
      <h3>Anmeldung erforderlich</h3>
      <p>{{ message() }}</p>
      <button class="btn primary" type="button" (click)="store.openAuthDialog()">
        <span class="icon" aria-hidden="true">login</span>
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
