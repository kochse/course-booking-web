import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";

/** Course lead card. Figma: 02 · Kursdetails (node 3:121). */
@Component({
  selector: "kw-instructor-card",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="avatar" aria-hidden="true">{{ initials() }}</span>
    <div class="text">
      <span class="role">{{ label() }}</span>
      <strong class="name">{{ name() }}</strong>
      <span class="headline">{{ headline() }}</span>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border: 1px solid var(--kw-border);
      border-radius: 16px;
      background: var(--kw-surface);
      line-height: normal;
    }
    .avatar {
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      flex-shrink: 0;
      border-radius: 99px;
      background: var(--kw-primary-container);
      color: var(--kw-primary);
      font-size: 14px;
      font-weight: 700;
    }
    .text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .role {
      color: var(--kw-text-muted);
      font-size: 10px;
      font-weight: 500;
    }
    .name {
      font-size: 14px;
      font-weight: 700;
    }
    .headline {
      color: var(--kw-text-muted);
      font-size: 12px;
    }
  `,
})
export class KwInstructorCard {
  readonly name = input.required<string>();
  readonly headline = input("");
  readonly label = input("Kursleitung");

  /** "Dr. Lukas Brenner" → "LB": titles ending in a dot are skipped. */
  readonly initials = computed(() => {
    const words = this.name()
      .split(/\s+/)
      .filter((w) => w && !w.endsWith("."));
    const first = words[0]?.[0] ?? "";
    const last = words.length > 1 ? words[words.length - 1][0] : "";
    return (first + last).toUpperCase();
  });
}
