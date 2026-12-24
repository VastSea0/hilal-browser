import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The functions in api/ only run on Vercel, so a local server asks the live site.
const proxy = { "/api": { target: "https://hilal-browser.vercel.app", changeOrigin: true } };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy,
    // The release notes page shows the changelogs of the repository.
    fs: { allow: [".", "../changelog.md", "../android/changelog.md"] },
  },
  preview: { proxy },
  build: {
    // Lightning CSS replaces light-dark(), which older browsers do not know.
    cssMinify: "lightningcss",
    cssTarget: ["chrome111", "firefox128", "safari16.4"],
    rollupOptions: { input: ["index.html", "switch.html"] },
  },
});
