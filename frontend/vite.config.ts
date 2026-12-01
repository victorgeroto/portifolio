import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      // Mesmo arquivo de conteúdo que o backend serve — usado como fallback
      "@content": path.resolve(import.meta.dirname, "../backend/app/data"),
    },
  },
  // A cena 3D (Three.js) fica num arquivo próprio, carregado só perto da seção 360°
  build: { chunkSizeWarningLimit: 1000 },
  server: {
    fs: { allow: [".."] },
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
});
