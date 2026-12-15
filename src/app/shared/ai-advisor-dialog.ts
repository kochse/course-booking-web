import { NgpDialog, NgpDialogOverlay, NgpDialogTitle, injectDialogRef } from "ng-primitives/dialog";
import { NgpToggleGroup, NgpToggleGroupItem } from "ng-primitives/toggle-group";
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";

import { Api, NetworkError } from "../core/api";

interface AiRec {
  courseId: string;
  title: string;
  subtitle: string;
  priceEur: number;
  level: string;
  format: string;
  category: string;
  availableSeats: number;
  matchScore: number;
  reason: string;
}

interface AiResult {
  provider: string;
  model: string;
  summary: string;
  recommendations: AiRec[];
}

@Component({
  selector: "kw-ai-advisor-dialog",
  imports: [
    NgpDialog,
    NgpDialogOverlay,
    NgpDialogTitle,
    FormsModule,
    RouterLink,
    NgpToggleGroup,
    NgpToggleGroupItem,
  ],
  template: `
    <div ngpDialogOverlay class="kw-overlay">
      <div ngpDialog class="kw-dialog" style="--kw-dialog-width: 640px">
        <div class="dialog">
          <div class="dialog-head">
            <div>
              <span class="pill primary"
                ><span class="icon sm" aria-hidden="true">auto_awesome</span> Cloudflare Workers
                AI</span
              >
              <h2 ngpDialogTitle id="kw-ai-title">KI-Kursberater</h2>
              <p>
                Beschreibe dein Lernziel — ich finde die passendsten Kurse aus unserem Live-Katalog.
              </p>
            </div>
            <button
              class="btn icon-only"
              type="button"
              (click)="ref.close()"
              aria-label="Schließen"
            >
              <span class="icon" aria-hidden="true">close</span>
            </button>
          </div>

          <div class="quick-row" role="group" aria-label="Beispiel-Ziele">
            @for (prompt of quickPrompts; track prompt) {
              <button
                class="chip"
                type="button"
                (click)="useQuickPrompt(prompt)"
                [disabled]="loading()"
              >
                {{ prompt }}
              </button>
            }
          </div>

          <form class="form-stack" (ngSubmit)="ask()">
            <label class="field">
              Dein Lernziel
              <textarea
                class="input"
                name="goal"
                rows="2"
                required
                [(ngModel)]="goal"
                placeholder="z. B. Ich bin Einsteiger und suche einen praxisnahen Online-Workshop zu KI oder Design…"
              ></textarea>
            </label>

            <div class="field">
              <span id="kw-ai-level">Level</span>
              <div
                class="chip-row"
                ngpToggleGroup
                [ngpToggleGroupAllowDeselection]="false"
                aria-labelledby="kw-ai-level"
                [ngpToggleGroupValue]="[level()]"
                (ngpToggleGroupValueChange)="level.set($any($event[0]))"
              >
                @for (l of levels; track l) {
                  <button
                    type="button"
                    class="chip"
                    ngpToggleGroupItem
                    [ngpToggleGroupItemValue]="l"
                  >
                    {{ l }}
                  </button>
                }
              </div>
            </div>

            <div class="field">
              <span id="kw-ai-budget">Max. Budget</span>
              <div
                class="chip-row"
                ngpToggleGroup
                [ngpToggleGroupAllowDeselection]="false"
                aria-labelledby="kw-ai-budget"
                [ngpToggleGroupValue]="[maxBudget()]"
                (ngpToggleGroupValueChange)="maxBudget.set($any($event[0]))"
              >
                @for (b of budgets; track b) {
                  <button
                    type="button"
                    class="chip"
                    ngpToggleGroupItem
                    [ngpToggleGroupItemValue]="b"
                  >
                    {{ budgetLabel(b) }}
                  </button>
                }
              </div>
            </div>

            <button class="btn ai lg" type="submit" [disabled]="loading() || !goal().trim()">
              @if (loading()) {
                <span class="spinner" aria-hidden="true"></span>
              } @else {
                <span class="icon" aria-hidden="true">auto_awesome</span>
              }
              {{ loading() ? "KI analysiert Katalog…" : "Kurse empfehlen lassen" }}
            </button>
          </form>

          @if (error()) {
            <div class="status-box error" role="alert">{{ error() }}</div>
          }

          @if (result(); as r) {
            <section class="result" aria-live="polite" aria-label="Empfehlungen">
              <p class="summary">{{ r.summary }}</p>
              @for (rec of r.recommendations; track rec.courseId) {
                <a class="rec" [routerLink]="['/course', rec.courseId]" (click)="ref.close()">
                  <div class="rec-top">
                    <span class="pill success">{{ rec.matchScore }} % Match</span>
                    <strong>{{ rec.priceEur }} €</strong>
                  </div>
                  <h3>{{ rec.title }}</h3>
                  <p class="muted">{{ rec.reason }}</p>
                  <small class="muted">
                    {{ rec.category }} · {{ rec.level }} ·
                    {{
                      rec.availableSeats > 0 ? rec.availableSeats + " Plätze frei" : "Ausgebucht"
                    }}
                  </small>
                </a>
              }
            </section>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    h2 {
      margin-top: 8px;
    }
    .quick-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .result {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .summary {
      margin: 0;
      padding: 12px 14px;
      border-radius: var(--kw-radius);
      background: var(--kw-surface-2);
    }
    .rec {
      display: block;
      padding: 14px;
      border-radius: var(--kw-radius);
      border: 1px solid var(--kw-border-soft);
    }
    .rec:hover {
      background: var(--kw-surface-2);
    }
    .rec-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .rec h3 {
      margin: 8px 0 4px;
      font-size: 15px;
    }
    .rec p {
      margin: 0 0 6px;
    }
  `,
})
export class AiAdvisorDialog {
  private readonly api = inject(Api);
  protected readonly ref = injectDialogRef();

  protected readonly quickPrompts = [
    "Ich möchte moderne Mobile-Apps entwickeln",
    "KI & Prompts effektiv im Arbeitsalltag nutzen",
    "Design Systeme in Figma lernen",
    "Entspannung & Bewegung nach dem Büroalltag",
  ];
  protected readonly levels = ["Egal", "Einsteiger", "Fortgeschritten", "Profi"];
  /** 0 = no budget limit. */
  protected readonly budgets = [0, 120, 200, 300];

  protected readonly goal = signal("");
  protected readonly level = signal("Egal");
  protected readonly maxBudget = signal(0);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly result = signal<AiResult | null>(null);

  protected budgetLabel(b: number) {
    return b === 0 ? "Egal" : `bis ${b} €`;
  }

  protected useQuickPrompt(prompt: string) {
    this.goal.set(prompt);
    void this.ask();
  }

  protected async ask() {
    const goal = this.goal().trim();
    if (!goal) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      const res = await this.api.post<AiResult>("/api/ai/recommend", {
        goal,
        level: this.level() === "Egal" ? undefined : this.level(),
        maxBudgetEur: this.maxBudget() || null,
      });
      if (!res.ok) throw new Error(res.data.error ?? `Fehler (${res.status})`);
      this.result.set(res.data as AiResult);
    } catch (err) {
      this.error.set(
        err instanceof NetworkError
          ? "Netzwerkfehler – bitte später erneut versuchen."
          : err instanceof Error
            ? err.message
            : "KI-Beratung fehlgeschlagen",
      );
    } finally {
      this.loading.set(false);
    }
  }
}
