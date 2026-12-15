import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "kurswelt-web",
    compatibilityDate: "2026-12-05",
    compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    entrypoint: "dist/kurswelt-web/server/server.mjs",
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    env: {
      ASSETS: bindings.assets(),
    },
  },
});
