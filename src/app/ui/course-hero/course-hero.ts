import { ChangeDetectionStrategy, Component, computed, input, output } from "@angular/core";

import type { KwCourseSummary } from "../course";
import { KwFigmaIcon } from "../figma-icon/figma-icon";
import { KwStatusBar } from "../status-bar/status-bar";

/** Gradient header of the course detail screen. Figma: 02 · Kursdetails (node 3:99). */
@Component({
  selector: "kw-course-hero",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [KwFigmaIcon, KwStatusBar],
  template: `
    <header [style.background-image]="background()">
      @if (statusBar()) {
        <kw-status-bar tone="on-color" />
      }
      <div class="actions">
        <button type="button" class="round" aria-label="Zurück" (click)="back.emit()">
          <kw-figma-icon icon="back" />
        </button>
        <button
          type="button"
          class="round"
          [attr.aria-label]="bookmarked() ? 'Von der Merkliste entfernen' : 'Merken'"
          [attr.aria-pressed]="bookmarked()"
          (click)="bookmarkToggle.emit(!bookmarked())"
        >
          <kw-figma-icon icon="bookmark" />
        </button>
      </div>
      <div class="tags">
        @for (tag of tags(); track tag) {
          <span class="tag">{{ tag }}</span>
        }
      </div>
      <h1>{{ course().title }}</h1>
      <p class="subtitle">{{ course().subtitle }}</p>
      <p class="meta">
        ★ {{ course().rating.toFixed(1) }} ({{ course().reviewCount }} Bewertungen)&nbsp;&nbsp;
        ·&nbsp;&nbsp; {{ course().durationLabel }}
      </p>
    </header>
  `,
  styles: `
    :host {
      display: block;
    }
    header {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 12px 16px 18px;
      color: #fff;
    }
    .actions {
      display: flex;
      justify-content: space-between;
    }
    .round {
      display: inline-flex;
      padding: 8px;
      border: 0;
      border-radius: 99px;
      background: rgb(0 0 0 / 28%);
      cursor: pointer;
    }
    .round:focus-visible {
      outline: 2px solid #fff;
      outline-offset: 2px;
    }
    .round[aria-pressed="false"] {
      opacity: 0.75;
    }
    .tags {
      display: flex;
      gap: 6px;
    }
    .tag {
      padding: 4px 8px;
      border-radius: 8px;
      background: rgb(255 255 255 / 24%);
      font-size: 11px;
      font-weight: 600;
      line-height: normal;
    }
    h1,
    p {
      margin: 0;
      line-height: normal;
    }
    h1 {
      font-size: 20px;
      font-weight: 800;
    }
    .subtitle {
      font-size: 12px;
    }
    .meta {
      font-size: 12px;
      font-weight: 600;
    }
  `,
})
export class KwCourseHero {
  readonly course = input.required<KwCourseSummary>();
  /** Extra tags shown after the first course tag (e.g. the level). */
  readonly level = input<string | undefined>(undefined);
  readonly bookmarked = input(false);
  readonly statusBar = input(true);
  readonly back = output<void>();
  readonly bookmarkToggle = output<boolean>();

  readonly tags = computed(() => {
    const [first, ...rest] = this.course().tags;
    const level = this.level();
    return level ? [first, level, ...rest] : this.course().tags;
  });
  readonly background = computed(() => {
    const [from, to] = this.course().gradient;
    return `linear-gradient(124deg, ${from} 0%, ${to} 83.333%)`;
  });
}
