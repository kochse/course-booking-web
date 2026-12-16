import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";

import { euro } from "../format";

export interface KwAiSuggestion {
  match: number;
  price: number;
  title: string;
  reason: string;
  meta: string;
}

/** Course suggestion of the AI advisor. Figma: 07 · KI-Kursberater (node 13:47). */
@Component({
  selector: "kw-ai-recommendation",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article>
      <div class="row">
        <span class="match">{{ recommendation().match }} % Match</span>
        <span class="price">{{ price() }}</span>
      </div>
      <h3>{{ recommendation().title }}</h3>
      <p class="reason">{{ recommendation().reason }}</p>
      <p class="meta">{{ recommendation().meta }}</p>
    </article>
  `,
  styles: `
    :host {
      display: block;
    }
    article {
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 12px;
      border: 1px solid var(--kw-border);
      border-radius: 14px;
      background: var(--kw-surface);
      line-height: normal;
    }
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .match {
      padding: 3px 8px;
      border-radius: 8px;
      background: var(--kw-success-bg);
      color: var(--kw-success);
      font-size: 11px;
      font-weight: 700;
    }
    .price {
      color: var(--kw-primary);
      font-size: 14px;
      font-weight: 800;
    }
    h3,
    p {
      margin: 0;
    }
    h3 {
      font-size: 13px;
      font-weight: 700;
    }
    .reason {
      color: var(--kw-text-muted);
      font-size: 11px;
    }
    .meta {
      color: var(--kw-text-muted);
      font-size: 10px;
      font-weight: 600;
    }
  `,
})
export class KwAiRecommendation {
  readonly recommendation = input.required<KwAiSuggestion>();
  readonly price = computed(() => euro(this.recommendation().price));
}
