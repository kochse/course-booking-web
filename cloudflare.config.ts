import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "kurswelt-web",
    compatibilityDate: "2026-12-05",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: ".svelte-kit/cloudflare/_worker.js",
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
