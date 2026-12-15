import { DecimalPipe } from "@angular/common";
import { Component, computed, inject, input } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from "@angular/material/tooltip";
import { RouterLink } from "@angular/router";

import type { Course } from "../core/models";
import { KursweltStore } from "../core/store";

@Component({
  selector: "kw-course-card",
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    DecimalPipe,
  ],
  template: `
    @let c = course();
    <a [routerLink]="['/course', c.id]" class="card-link" [attr.aria-label]="c.title">
      <mat-card appearance="outlined" class="card">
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
              mat-icon-button
              type="button"
              class="bm-btn"
              (click)="onBookmark($event)"
              [matTooltip]="bookmarked() ? 'Aus Merkliste entfernen' : 'Auf Merkliste setzen'"
              [attr.aria-label]="bookmarked() ? 'Aus Merkliste entfernen' : 'Auf Merkliste setzen'"
            >
              <mat-icon [class.filled]="bookmarked()">bookmark</mat-icon>
            </button>
          </div>
          <div class="banner-row">
            <span class="rating-pill">
              <mat-icon class="filled">star</mat-icon>
              {{ c.rating | number: "1.1-1" }} ({{ c.reviewCount }})
            </span>
            <span class="price-pill">{{ c.priceEur }} €</span>
          </div>
        </div>

        <mat-card-content class="body">
          <h3>{{ c.title }}</h3>
          <p class="subtitle">{{ c.subtitle }}</p>
          <p class="meta">
            <mat-icon>person</mat-icon>{{ c.instructorName }}
            <span class="dot">·</span>
            <mat-icon>schedule</mat-icon>{{ c.durationLabel }}
          </p>
          <div class="footer">
            <span class="date">
              <mat-icon>event</mat-icon>{{ nextSession()?.dateLabel ?? "Termin folgt" }}
            </span>
            @if (totalAvailable() === 0) {
              <span class="pill error">Ausgebucht</span>
            } @else if (totalAvailable() <= 3) {
              <span class="pill warning">Nur noch {{ totalAvailable() }} frei</span>
            } @else {
              <span class="pill success">{{ totalAvailable() }} Plätze frei</span>
            }
          </div>
        </mat-card-content>
      </mat-card>
    </a>
  `,
  styles: `
    :host {
      display: block;
    }
    .card-link {
      display: block;
      height: 100%;
      border-radius: 16px;
    }
    .card {
      height: 100%;
      overflow: hidden;
      transition:
        transform 160ms ease,
        box-shadow 160ms ease;
    }
    .card-link:hover .card,
    .card-link:focus-visible .card {
      transform: translateY(-2px);
      box-shadow: var(--mat-sys-level3);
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
      background: rgba(255, 255, 255, 0.24);
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 8px;
    }
    .bm-btn {
      background: rgba(0, 0, 0, 0.28);
      --mat-icon-button-icon-color: #fff;
      color: #fff;
    }
    .rating-pill {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      background: rgba(0, 0, 0, 0.35);
      color: #fff;
      padding: 3px 8px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      mat-icon {
        color: #f59e0b;
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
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
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 16px !important;
    }
    h3 {
      margin: 0;
      font: var(--mat-sys-title-medium);
      font-weight: 700;
      line-height: 1.3;
    }
    .subtitle {
      margin: 0;
      color: var(--mat-sys-on-surface-variant);
      line-height: 1.4;
    }
    .meta,
    .date {
      margin: 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
    }
    .dot {
      margin: 0 4px;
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
  private readonly store = inject(KursweltStore);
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

  protected onBookmark(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.store.toggleBookmark(this.course().id);
  }
}
