import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { patientProxy } from "./server/patient-proxy.ts";
import { defineConfig, loadEnv } from "vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "patient-proxy",
      configureServer(server) {
        server.middlewares.use(
          patientProxy(
            loadEnv(server.config.mode, server.config.envDir, "PATIENT_API_"),
          ),
        );
      },
    },
  ],
  resolve: { tsconfigPaths: true },
  server: { host: "127.0.0.1", cors: false },
});
