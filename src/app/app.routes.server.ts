import { RenderMode, ServerRoute } from "@angular/ssr";

/**
 * Public catalogue pages are server-rendered on every request (live seat counts, SEO).
 * Pages that depend on the signed-in user (token lives in localStorage) are rendered
 * in the browser only.
 */
export const serverRoutes: ServerRoute[] = [
  { path: "", renderMode: RenderMode.Server },
  { path: "course/:id", renderMode: RenderMode.Server },
  { path: "bookings", renderMode: RenderMode.Client },
  { path: "bookmarks", renderMode: RenderMode.Client },
  { path: "account", renderMode: RenderMode.Client },
  { path: "instructor", renderMode: RenderMode.Client },
  { path: "**", renderMode: RenderMode.Server, status: 404 },
];
