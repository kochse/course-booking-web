import { LiveAnnouncer } from "@angular/cdk/a11y";
import { isPlatformBrowser } from "@angular/common";
import { Component, Injectable, PLATFORM_ID, inject, signal } from "@angular/core";

interface Toast {
  id: number;
  message: string;
}

/** Lightweight snackbar replacement; messages are also announced to screen readers. */
@Injectable({ providedIn: "root" })
export class ToastService {
  private readonly announcer = inject(LiveAnnouncer);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private nextId = 0;
  readonly toasts = signal<Toast[]>([]);

  show(message: string, durationMs = 3200) {
    if (!this.isBrowser) return;
    const id = ++this.nextId;
    // Keep at most one visible message, like a snackbar.
    this.toasts.set([{ id, message }]);
    void this.announcer.announce(message, "polite");
    setTimeout(() => this.dismiss(id), durationMs);
  }

  dismiss(id: number) {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}

@Component({
  selector: "kw-toast-host",
  template: `
    @for (t of toast.toasts(); track t.id) {
      <div class="toast" aria-hidden="true">
        <span>{{ t.message }}</span>
        <button type="button" class="close" (click)="toast.dismiss(t.id)" tabindex="-1">
          <span class="icon sm">close</span>
        </button>
      </div>
    }
  `,
  styles: `
    :host {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%);
      z-index: 1100;
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: max-content;
      max-width: calc(100vw - 32px);
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 10px 10px 18px;
      border-radius: 999px;
      background: #0f172a;
      color: #fff;
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 8px 24px rgb(0 0 0 / 25%);
      animation: toast-in 160ms ease-out;
    }
    :host-context(html.dark-theme) .toast {
      background: #e2e8f0;
      color: #0f172a;
    }
    .close {
      display: grid;
      place-items: center;
      width: 26px;
      height: 26px;
      border: 0;
      border-radius: 50%;
      background: rgb(255 255 255 / 15%);
      color: inherit;
      cursor: pointer;
    }
    @keyframes toast-in {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
    }
    @media (max-width: 860px) {
      :host {
        bottom: 96px;
      }
    }
  `,
})
export class ToastHost {
  protected readonly toast = inject(ToastService);
}
