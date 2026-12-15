import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatChipsModule } from "@angular/material/chips";
import { MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatSelectModule } from "@angular/material/select";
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
    FormsModule,
    RouterLink,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="head">
      <div>
        <span class="pill primary ai-badge"
          ><mat-icon>auto_awesome</mat-icon> Cloudflare Workers AI</span
        >
        <h2 mat-dialog-title>KI-Kursberater</h2>
        <p class="muted">
          Beschreibe dein Lernziel — ich finde die passendsten Kurse aus unserem Live-Katalog.
        </p>
      </div>
      <button mat-icon-button type="button" mat-dialog-close aria-label="Schließen">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content>
      <mat-chip-set class="quick-row" aria-label="Beispiel-Ziele">
        @for (prompt of quickPrompts; track prompt) {
          <mat-chip (click)="useQuickPrompt(prompt)" [disabled]="loading()">{{ prompt }}</mat-chip>
        }
      </mat-chip-set>

      <form #f="ngForm" class="form-stack" (ngSubmit)="ask()">
        <mat-form-field>
          <mat-label>Dein Lernziel</mat-label>
          <textarea
            matInput
            name="goal"
            rows="2"
            required
            [(ngModel)]="goal"
            placeholder="z. B. Ich bin Einsteiger und suche einen praxisnahen Online-Workshop zu KI oder Design…"
          ></textarea>
        </mat-form-field>

        <div class="filters">
          <mat-form-field>
            <mat-label>Level</mat-label>
            <mat-select name="level" [(ngModel)]="level">
              @for (l of levels; track l) {
                <mat-option [value]="l">{{ l }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field>
            <mat-label>Max. Budget</mat-label>
            <mat-select name="budget" [(ngModel)]="maxBudget">
              <mat-option [value]="null">Egal</mat-option>
              @for (b of budgets; track b) {
                <mat-option [value]="b">bis {{ b }} €</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>

        <button
          mat-flat-button
          type="submit"
          class="ai-button ask"
          [disabled]="loading() || !goal().trim()"
        >
          @if (loading()) {
            <mat-spinner diameter="18" />
          } @else {
            <mat-icon>auto_awesome</mat-icon>
          }
          {{ loading() ? "KI analysiert Katalog…" : "Kurse empfehlen lassen" }}
        </button>
      </form>

      @if (error()) {
        <div class="status-box error" role="alert">{{ error() }}</div>
      }

      @if (result(); as r) {
        <div class="result">
          <p class="summary">{{ r.summary }}</p>
          @for (rec of r.recommendations; track rec.courseId) {
            <a [routerLink]="['/course', rec.courseId]" (click)="ref.close()" class="rec-link">
              <mat-card appearance="outlined" class="rec">
                <mat-card-content>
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
                </mat-card-content>
              </mat-card>
            </a>
          }
        </div>
      }
    </mat-dialog-content>
  `,
  styles: `
    .head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 20px 8px 0 0;
      h2 {
        padding-top: 4px;
        padding-bottom: 0;
      }
      p {
        margin: 0 24px;
      }
    }
    .ai-badge {
      margin-left: 24px;
      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
    }
    .quick-row {
      margin: 8px 0 16px;
    }
    .filters {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .ask {
      height: 44px;
    }
    mat-spinner {
      display: inline-block;
      margin-right: 8px;
      vertical-align: middle;
      --mat-progress-spinner-active-indicator-color: #fff;
    }
    .result {
      margin-top: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .summary {
      margin: 0 0 4px;
      padding: 12px 14px;
      border-radius: 12px;
      background: var(--mat-sys-surface-container);
    }
    .rec:hover {
      background: var(--mat-sys-surface-container-low);
    }
    .rec-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .rec h3 {
      margin: 8px 0 4px;
      font: var(--mat-sys-title-small);
    }
    .rec p {
      margin: 0 0 6px;
    }
  `,
})
export class AiAdvisorDialog {
  private readonly api = inject(Api);
  protected readonly ref = inject(MatDialogRef<AiAdvisorDialog>);

  protected readonly quickPrompts = [
    "Ich möchte moderne Mobile-Apps entwickeln",
    "KI & Prompts effektiv im Arbeitsalltag nutzen",
    "Design Systeme in Figma lernen",
    "Entspannung & Bewegung nach dem Büroalltag",
  ];
  protected readonly levels = ["Egal", "Einsteiger", "Fortgeschritten", "Profi"];
  protected readonly budgets = [120, 200, 300];

  protected readonly goal = signal("");
  protected readonly level = signal("Egal");
  protected readonly maxBudget = signal<number | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly result = signal<AiResult | null>(null);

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
        maxBudgetEur: this.maxBudget(),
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
