import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";

// Runs the Vercel functions in /api during `npm run dev`, so the chat,
// Spotify and LeetCode windows work locally too. Put keys in .env.local.
function localApi(): Plugin {
  return {
    name: "local-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const match = /^\/api\/([a-z0-9][\w-]*)\/?$/i.exec(url.pathname); // _files are helpers, like on Vercel
        if (!match) return next();

        const file = path.resolve(process.cwd(), "api", `${match[1]}.js`);
        if (!fs.existsSync(file)) return next();

        let raw = "";
        for await (const chunk of req) raw += chunk;
        let body: unknown = undefined;
        try {
          body = raw ? JSON.parse(raw) : undefined;
        } catch {
          body = raw;
        }

        const vreq = Object.assign(req, {
          body,
          query: Object.fromEntries(url.searchParams),
        });
        const vres = Object.assign(res, {
          status(code: number) {
            res.statusCode = code;
            return vres;
          },
          json(data: unknown) {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(data));
            return vres;
          },
          send(data: unknown) {
            res.end(typeof data === "string" ? data : JSON.stringify(data));
            return vres;
          },
        });

        try {
          const mod = await server.ssrLoadModule(file);
          await mod.default(vreq, vres);
        } catch (error) {
          console.error(`[local-api] /api/${match[1]} failed`, error);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Local API error" }));
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Expose every .env value (not only VITE_*) to the local API functions.
  const env = loadEnv(mode, process.cwd(), "");
  for (const [key, value] of Object.entries(env)) {
    process.env[key] ??= value;
  }

  return {
    plugins: [react(), tailwindcss(), localApi()],
  };
});
