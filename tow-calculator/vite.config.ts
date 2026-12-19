/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Optional markup (e.g. analytics or site-verification tags) supplied by the
// hosting environment at build time. Nothing is added when it isn't set.
const headSnippet = (): Plugin => ({
  name: "head-snippet",
  apply: "build",
  transformIndexHtml(html) {
    const snippet = process.env.HTML_HEAD_SNIPPET;
    return snippet ? html.replace("</head>", `${snippet}\n  </head>`) : html;
  },
});

export default defineConfig({
  plugins: [react(), headSnippet()],
  build: {
    // Keep CRA's output folder so the existing Vercel project settings keep working.
    outDir: "build",
    rolldownOptions: {
      output: {
        postBanner:
          "/*! Tow Calculator (c) 2023-2026 Abrom Douglas III. All rights reserved. Unlicensed use prohibited. https://towcalculator.app */",
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/setupTests.ts"],
  },
});
