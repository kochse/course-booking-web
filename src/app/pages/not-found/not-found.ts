import { Component } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { RouterLink } from "@angular/router";

@Component({
  selector: "kw-not-found",
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="empty-state">
      <mat-icon>travel_explore</mat-icon>
      <h3>Seite nicht gefunden</h3>
      <p>Die angeforderte Seite existiert nicht (mehr).</p>
      <a mat-flat-button routerLink="/">Zurück zum Kurskatalog</a>
    </div>
  `,
})
export class NotFoundPage {}
