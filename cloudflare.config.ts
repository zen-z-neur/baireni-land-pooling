import { defineConfig, bindings } from "@cloudflare/config";

export default defineConfig({
  worker: {
    name: "baireni-land-pooling",
    compatibilityDate: "2026-12-09",
    entrypoint: "./cf/worker.js",
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "none",
      runWorkerFirst: ["/api/*", "/uploads/d1/*", "/Documents/Baireni*"]
    },
    bindings: {
      DB: bindings.d1({
        name: "baireni-db",
        id: "69af4b24-a652-4990-8a78-15613292828f"
      })
    }
  }
});
