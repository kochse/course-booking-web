import { Component, afterNextRender, inject } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { RouterLink } from "@angular/router";

import { KursweltStore } from "../../core/store";
import { CourseCard } from "../../shared/course-card";
import { LoginRequired } from "../../shared/login-required";

@Component({
  selector: "kw-bookmarks",
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    CourseCard,
    LoginRequired,
  ],
  template: `
    <header class="page-header">
      <h1>Merkliste</h1>
      <p>Deine gespeicherten Kurse für später</p>
    </header>

    @if (!store.authReady()) {
      <div class="center-spinner"><mat-spinner diameter="44" /></div>
    } @else if (!store.user()) {
      <kw-login-required
        message="Melde dich an (Google, Benutzername & Passwort oder Passkey), um deine persönliche Merkliste zu sehen und Kurse zu speichern."
      />
    } @else if (store.bookmarkedCourses().length === 0) {
      <div class="empty-state">
        <mat-icon>bookmark_add</mat-icon>
        <h3>Deine Merkliste ist leer</h3>
        <p>Tippe bei einem Kurs auf das Lesezeichen-Symbol, um ihn hier schnell wiederzufinden.</p>
        <a mat-flat-button routerLink="/">Kurse durchstöbern</a>
      </div>
    } @else {
      <div class="card-grid">
        @for (course of store.bookmarkedCourses(); track course.id) {
          <kw-course-card [course]="course" />
        }
      </div>
    }
  `,
})
export class BookmarksPage {
  protected readonly store = inject(KursweltStore);

  constructor() {
    afterNextRender(() => this.store.init());
  }
}
