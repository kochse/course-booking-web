import { HttpClient, HttpErrorResponse, HttpHeaders } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { firstValueFrom } from "rxjs";

export const API_BASE = "https://kurswelt-admin.kochsebastian.workers.dev";

export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data: Partial<T> & { error?: string };
}

/** Thrown when the backend cannot be reached at all (status 0). */
export class NetworkError extends Error {}

/**
 * Thin wrapper around HttpClient for the KursWelt admin worker.
 *
 * - Never throws for HTTP error statuses: returns `{ ok: false, data }` with the parsed error body.
 * - Throws `NetworkError` when the request did not reach the server.
 * - Public GET requests (no Authorization header) are cached by Angular's
 *   HTTP transfer cache, so data fetched during SSR is reused on hydration.
 */
@Injectable({ providedIn: "root" })
export class Api {
  private readonly http = inject(HttpClient);

  async request<T>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    options: { body?: unknown; token?: string | null } = {},
  ): Promise<ApiResponse<T>> {
    let headers = new HttpHeaders();
    if (options.token) headers = headers.set("Authorization", `Bearer ${options.token}`);
    try {
      const res = await firstValueFrom(
        this.http.request<T>(method, `${API_BASE}${path}`, {
          body: options.body,
          headers,
          observe: "response",
        }),
      );
      return { ok: true, status: res.status, data: (res.body ?? {}) as ApiResponse<T>["data"] };
    } catch (err) {
      if (err instanceof HttpErrorResponse) {
        if (err.status === 0) throw new NetworkError(err.message);
        const body = err.error && typeof err.error === "object" ? err.error : {};
        return { ok: false, status: err.status, data: body };
      }
      throw err;
    }
  }

  get<T>(path: string, token?: string | null) {
    return this.request<T>("GET", path, { token });
  }

  post<T>(path: string, body: unknown = {}, token?: string | null) {
    return this.request<T>("POST", path, { body, token });
  }

  put<T>(path: string, body: unknown, token?: string | null) {
    return this.request<T>("PUT", path, { body, token });
  }

  delete<T>(path: string, token?: string | null) {
    return this.request<T>("DELETE", path, { token });
  }
}

export const enc = encodeURIComponent;
