import { AngularAppEngine, createRequestHandler } from "@angular/ssr";

/**
 * Cloudflare Workers entry point.
 *
 * Static files from `dist/kurswelt-web/browser` are served by the Workers
 * asset binding before this handler runs; everything else is rendered by
 * Angular (SSR for public pages, CSR shell for account-specific pages).
 */
const angularApp = new AngularAppEngine();

export const reqHandler = createRequestHandler(async (request: Request) => {
  const response = await angularApp.handle(request);
  return response ?? new Response("Seite nicht gefunden.", { status: 404 });
});

export default { fetch: reqHandler };
