import { defineConfig } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import cssInjectedByJsPlugin from "vite-plugin-css-injected-by-js";
import preact from "@preact/preset-vite";

export default defineConfig({
  plugins: [
    preact(),
    tailwindcss(),
    cssInjectedByJsPlugin(),
  ],
  build: {
    outDir: "../extensions/countdown-timer/assets",
    emptyOutDir: true,
    minify: false, 

    lib: {
      entry: path.resolve(__dirname, "src/Timer.jsx"),
      name: "CountdownTimer",
      fileName: () => "timer.js",
      formats: ["iife"],
    },

    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
      external: [],
    },
  },
  
  resolve: {
    alias: {
      'preact': path.resolve(__dirname, 'node_modules/preact')
    }
  }
});