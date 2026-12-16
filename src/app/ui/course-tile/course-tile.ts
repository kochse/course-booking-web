import { ChangeDetectionStrategy, Component, computed, input, output } from "@angular/core";

import type { KwCourseSummary } from "../course";
import { KwFigmaIcon } from "../figma-icon/figma-icon";
import { euro } from "../format";
import { KwSeatPill } from "../seat-pill/seat-pill";

/**
 * Course card of the catalog and the bookmark list.
 * Figma: 01 · Kurskatalog and 05 · Merkliste (cards 3:27, 3:53).
 */
@Component({
  selector: "kw-course-tile",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [KwFigmaIcon, KwSeatPill],
  host: { class: "kw-course-tile" },
  template: `
    <article>
      <div class="media" [style.background-image]="background()">
        <div class="row">
          <div class="tags">
            @for (tag of course().tags; track tag) {
              <span class="tag">{{ tag }}</span>
            }
          </div>
          <button
            type="button"
            class="bookmark"
            [attr.aria-label]="bookmarked() ? 'Von der Merkliste entfernen' : 'Merken'"
            [attr.aria-pressed]="bookmarked()"
            (click)="bookmarkToggle.emit(!bookmarked())"
          >
            <kw-figma-icon icon="bookmark-sm" />
          </button>
        </div>
        <div class="row">
          <span class="rating">
            <kw-figma-icon icon="star" />
            <span class="cdk-visually-hidden">Bewertung</span>
            {{ ratingLabel() }}
          </span>
          <span class="price">{{ price() }}</span>
        </div>
      </div>
      <div class="body">
        <h3 class="title">{{ course().title }}</h3>
        <p class="subtitle">{{ course().subtitle }}</p>
        <p class="meta">
          {{ course().instructor }}&nbsp;&nbsp;·&nbsp;&nbsp;{{ course().durationLabel }}
        </p>
        <div class="footer">
          <span class="meta">{{ course().dateLabel }}</span>
          <kw-seat-pill [seats]="course().seats" />
        </div>
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
    }
    article {
      overflow: hidden;
      border: 0.75px solid var(--kw-border);
      border-radius: 20px;
      background: var(--kw-surface);
    }
    .media {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 108px;
      padding: 12px 14px;
    }
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .tags {
      display: flex;
      gap: 6px;
    }
    .tag,
    .rating {
      padding: 4px 8px;
      border-radius: 8px;
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      line-height: normal;
    }
    .tag {
      background: rgb(255 255 255 / 24%);
    }
    .rating {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: rgb(0 0 0 / 35%);
    }
    .bookmark {
      display: inline-flex;
      padding: 7px;
      border: 0;
      border-radius: 99px;
      background: rgb(0 0 0 / 28%);
      cursor: pointer;
    }
    .bookmark[aria-pressed="false"] {
      opacity: 0.75;
    }
    .bookmark:focus-visible {
      outline: 2px solid #fff;
      outline-offset: 2px;
    }
    .price {
      padding: 4px 10px;
      border-radius: 10px;
      background: #fff;
      color: #0f172a;
      font-size: 13px;
      font-weight: 700;
      line-height: normal;
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 12px 14px 14px;
    }
    .title,
    .subtitle,
    .meta {
      margin: 0;
      line-height: normal;
    }
    .title {
      font-size: 15px;
      font-weight: 700;
    }
    .subtitle {
      color: var(--kw-text-muted);
      font-size: 12px;
    }
    .meta {
      color: var(--kw-text-muted);
      font-size: 11px;
      font-weight: 500;
    }
    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  `,
})
export class KwCourseTile {
  readonly course = input.required<KwCourseSummary>();
  readonly bookmarked = input(false);
  /** Emits the new bookmark state. */
  readonly bookmarkToggle = output<boolean>();

  readonly background = computed(() => {
    const [from, to] = this.course().gradient;
    return `linear-gradient(143.5deg, ${from} 0%, ${to} 83.333%)`;
  });
  readonly ratingLabel = computed(
    () => `${this.course().rating.toFixed(1)} (${this.course().reviewCount})`,
  );
  readonly price = computed(() => euro(this.course().price));
}
