import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";

// The functions in api/ only run on Vercel, so a local server asks the live site.
const proxy = { "/api": { target: "https://hilal-browser.vercel.app", changeOrigin: true } };

const privacyPolicy: Plugin = {
  name: "privacy-policy",
  transformIndexHtml: html =>
    html.replace(/%policy:(en|tr)%/g, (_, lang) => readFileSync(`src/privacy/${lang}.html`, "utf8")),
};

export default defineConfig({
  plugins: [react(), tailwindcss(), privacyPolicy],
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
    rollupOptions: { input: ["index.html", "switch.html", "privacy.html"] },
  },
});
