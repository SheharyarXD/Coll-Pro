import { defineConfig,loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
// export default defineConfig(({mode}) => {
//   const env = loadEnv(mode, process.cwd(), "");
//   const baseUrl = new URL(env.VITE_BASE_URL);
//   const baseUrlHost = baseUrl.hostname;
//   const viciDialerUrl = new URL(env.VITE_VICIDIALER_URL);
//   const viciDialerHost = viciDialerUrl.hostname;
//   return {
//     build: {
//       sourcemap: mode !== "production",
//     },
//     plugins: [react()],
//     base: "/", // Fixed: Set the base public path to root
//     resolve: {
//       alias: {
//         "@": path.resolve(__dirname, "./src"),
//       },
//     },
//     server: {
//       proxy: {
//         "/api": {
//           target: env.VITE_API_BASE_URL || 'http://localhost:3000/api',
//           changeOrigin: true,
//           secure: false,
//         },
//       },
//       allowedHosts: [baseUrlHost,viciDialerHost, "localhost",],
//     },
//   };
// });
export default defineConfig({
  plugins: [react()],
  base: "/", // Fixed: Set the base public path to root
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "https://dev.collpro.uz",
        changeOrigin: true,
        secure: false,
      },
    },
    allowedHosts: ["dev.collpro.uz", "localhost", "pd.collpro.uz"],
  },
});