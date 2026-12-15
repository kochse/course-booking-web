import { isPlatformBrowser } from "@angular/common";
import { Component, Injectable, PLATFORM_ID, inject } from "@angular/core";
import {
  NgpToast,
  NgpToastManager,
  type NgpToastRef,
  injectToastContext,
} from "ng-primitives/toast";

interface ToastContext {
  message: string;
}

/**
 * A single toast message. ng-primitives renders it inside a `role="status"` live region,
 * so screen readers announce it; F6 moves keyboard focus to the toasts and back.
 */
@Component({
  selector: "kw-toast",
  hostDirectives: [NgpToast],
  host: { class: "kw-toast" },
  template: `
    <span class="message">{{ context.message }}</span>
    <button type="button" class="close" aria-label="Hinweis schließen" (click)="dismiss()">
      <span class="icon sm" aria-hidden="true">close</span>
    </button>
  `,
})
export class KwToast {
  private readonly manager = inject(NgpToastManager);
  private readonly toast = inject(NgpToast);
  protected readonly context = injectToastContext<ToastContext>();

  protected dismiss() {
    void this.manager.dismiss(this.toast);
  }
}

/** Snackbar-like toast messages on top of the ng-primitives toast manager. */
@Injectable({ providedIn: "root" })
export class ToastService {
  private readonly manager = inject(NgpToastManager);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private current: NgpToastRef<ToastContext> | null = null;

  show(message: string, durationMs = 4000) {
    if (!this.isBrowser) return;
    // Keep at most one visible message, like a snackbar.
    void this.current?.dismiss();
    this.current = this.manager.show<ToastContext>(KwToast, {
      context: { message },
      duration: durationMs,
      placement: "bottom-center",
    });
  }
}
