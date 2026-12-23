import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// En développement, /api est transmis à Django : le navigateur ne voit qu'une seule adresse,
// donc les cookies de session fonctionnent sans réglage supplémentaire.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, proxy: { "/api": process.env.ADRESSE_API || "http://127.0.0.1:8000" } },
});
