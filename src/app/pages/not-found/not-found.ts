import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";

@Component({
  selector: "kw-not-found",
  imports: [RouterLink],
  template: `
    <div class="empty-state">
      <span class="icon" aria-hidden="true">travel_explore</span>
      <h3>Seite nicht gefunden</h3>
      <p>Die angeforderte Seite existiert nicht (mehr).</p>
      <a class="btn primary" routerLink="/">Zurück zum Kurskatalog</a>
    </div>
  `,
})
export class NotFoundPage {}
