import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

// POLIS v0.5.0: Tailwind v4 (CSS-first, tokens in src/styles/global.css) via
// the official Vite plugin. "@" aliases src/ so `cn` is importable as
// "@/services/utils" (tsconfig paths mirror this; Vite resolves at build).
export default defineConfig({
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./code", import.meta.url)),
      },
    },
  },
});
