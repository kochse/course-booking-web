import { DecimalPipe } from "@angular/common";
import { Component, computed, inject, input } from "@angular/core";
import { RouterLink } from "@angular/router";

import type { Course } from "../core/models";
import { KursweltStore } from "../core/store";

/**
 * Course tile. The title link is stretched over the whole card ("stretched link"),
 * so the bookmark button is a sibling instead of a nested interactive element.
 */
@Component({
  selector: "kw-course-card",
  imports: [RouterLink, DecimalPipe],
  template: `
    @let c = course();
    <article class="card-tile">
      <div
        class="banner"
        [style.background]="
          'linear-gradient(135deg, ' + c.accentStartHex + ', ' + c.accentEndHex + ')'
        "
      >
        <div class="banner-row">
          <div class="pills">
            <span class="banner-pill">{{ c.category }}</span>
            <span class="banner-pill">{{ c.format }}</span>
          </div>
          <button
            type="button"
            class="bm-btn"
            (click)="store.toggleBookmark(c.id)"
            [attr.aria-pressed]="bookmarked()"
            [attr.aria-label]="'„' + c.title + '“ merken'"
            [title]="bookmarked() ? 'Aus Merkliste entfernen' : 'Auf Merkliste setzen'"
          >
            <span class="icon" [class.filled]="bookmarked()" aria-hidden="true">bookmark</span>
          </button>
        </div>
        <div class="banner-row">
          <span class="rating-pill">
            <span class="icon sm filled star" aria-hidden="true">star</span>
            <span aria-hidden="true">{{ c.rating | number: "1.1-1" }} ({{ c.reviewCount }})</span>
            <span class="cdk-visually-hidden"
              >Bewertung {{ c.rating | number: "1.1-1" }} von 5,
              {{ c.reviewCount }} Bewertungen</span
            >
          </span>
          <span class="price-pill"
            ><span class="cdk-visually-hidden">Preis </span>{{ c.priceEur }} €</span
          >
        </div>
      </div>

      <div class="body">
        <h2 class="title">
          <a [routerLink]="['/course', c.id]" class="stretched">{{ c.title }}</a>
        </h2>
        <p class="subtitle">{{ c.subtitle }}</p>
        <p class="meta">
          <span class="icon sm" aria-hidden="true">person</span>{{ c.instructorName }}
          <span aria-hidden="true">·</span>
          <span class="icon sm" aria-hidden="true">schedule</span>{{ c.durationLabel }}
        </p>
        <div class="footer">
          <span class="meta">
            <span class="icon sm" aria-hidden="true">event</span
            >{{ nextSession()?.dateLabel ?? "Termin folgt" }}
          </span>
          @if (totalAvailable() === 0) {
            <span class="pill error">Ausgebucht</span>
          } @else if (totalAvailable() <= 3) {
            <span class="pill warning">Nur noch {{ totalAvailable() }} frei</span>
          } @else {
            <span class="pill success">{{ totalAvailable() }} Plätze frei</span>
          }
        </div>
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
    }
    .card-tile {
      position: relative;
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
      border-radius: var(--kw-radius-lg);
      border: 1px solid var(--kw-border-soft);
      background: var(--kw-surface);
      box-shadow: var(--kw-shadow);
      transition:
        transform 160ms ease,
        box-shadow 160ms ease;
    }
    .card-tile:hover,
    .card-tile:focus-within {
      transform: translateY(-2px);
      box-shadow: 0 10px 24px rgb(15 23 42 / 12%);
    }
    .stretched::after {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 1;
      border-radius: inherit;
    }
    .stretched:focus-visible {
      outline: none;
    }
    .card-tile:has(.stretched:focus-visible) {
      outline: 2px solid var(--kw-focus);
      outline-offset: 2px;
    }
    .banner {
      height: 124px;
      padding: 12px 12px 12px 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .banner-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .pills {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .banner-pill {
      background: rgb(255 255 255 / 24%);
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 8px;
    }
    .bm-btn {
      position: relative;
      z-index: 2;
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border: 0;
      border-radius: 50%;
      background: rgb(0 0 0 / 28%);
      color: #fff;
      cursor: pointer;
    }
    .bm-btn:hover {
      background: rgb(0 0 0 / 45%);
    }
    .rating-pill {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      background: rgb(0 0 0 / 35%);
      color: #fff;
      padding: 3px 8px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
    }
    .star {
      color: var(--kw-star);
    }
    .price-pill {
      background: #fff;
      color: #0f172a;
      padding: 4px 10px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 800;
    }
    .body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 16px;
    }
    .title {
      margin: 0;
      font-size: 16px;
      font-weight: 700;
    }
    .subtitle {
      margin: 0;
      color: var(--kw-text-muted);
    }
    .meta {
      margin: 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: var(--kw-text-muted);
    }
    .footer {
      margin-top: auto;
      padding-top: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
  `,
})
export class CourseCard {
  protected readonly store = inject(KursweltStore);
  readonly course = input.required<Course>();

  protected readonly totalAvailable = computed(() =>
    this.course().sessions.reduce((sum, s) => sum + s.availableSeats, 0),
  );
  protected readonly nextSession = computed(() => {
    const sessions = this.course().sessions;
    return sessions.find((s) => s.availableSeats > 0) ?? sessions[0];
  });
  protected readonly bookmarked = computed(() =>
    this.store.bookmarkedIds().includes(this.course().id),
  );
}
