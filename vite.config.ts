import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const serverEnv = loadEnv(mode, process.cwd(), "");
  Object.assign(process.env, serverEnv);

  return {
    resolve: {
      tsconfigPaths: true,
      dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start"],
      alias: [
        {
          find: "entities/lib/decode.js",
          replacement: path.resolve(__dirname, "node_modules/entities/lib/decode.js"),
        },
        {
          find: "entities/lib/encode.js",
          replacement: path.resolve(__dirname, "node_modules/entities/lib/encode.js"),
        },
        { find: /^entities$/, replacement: path.resolve(__dirname, "node_modules/entities") },
      ],
    },
    // The published server has no Node module loader: packages must resolve to their Worker builds,
    // otherwise the bundle calls createRequire at start-up and every request answers 500.
    ssr:
      command === "build"
        ? {
            noExternal: true,
            resolve: { conditions: ["workerd", "edge-light", "module", "node", "production"] },
          }
        : {},
    server: {
      host: "::",
      port: 8080,
    },
    preview: {
      host: "127.0.0.1",
    },
    plugins: [
      tailwindcss(),
      tanstackStart({
        pages: [
          { path: "/" },
          { path: "/tickets" },
          { path: "/shop" },
          { path: "/blog" },
          { path: "/contacts" },
        ],
        prerender: {
          enabled: false,
          crawlLinks: false,
          failOnError: true,
        },
        importProtection: {
          behavior: "error",
          client: {
            files: ["**/server/**"],
            specifiers: ["server-only"],
          },
        },
        server: { entry: "server" },
      }),
      react(),
    ],
    css: {
      transformer: "lightningcss",
    },
    define: Object.fromEntries(
      Object.entries(env).map(([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)]),
    ),
  };
});
