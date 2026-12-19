// One-time Spotify login for the music panel.
// 1. Put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local
// 2. Run `npm run spotify:auth` and approve in the browser tab it opens
// It saves SPOTIFY_REFRESH_TOKEN to .env.local and prints it for Vercel.
import http from "node:http";
import fs from "node:fs";
import crypto from "node:crypto";
import { exec } from "node:child_process";

const ENV_FILE = ".env.local";
const PORT = 8888;
const REDIRECT = `http://127.0.0.1:${PORT}/callback`; // Spotify allows loopback IPs, not "localhost"
const SCOPES = "user-read-currently-playing user-read-recently-played user-top-read";

const readEnv = () =>
  Object.fromEntries(
    (fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, "utf8") : "")
      .split("\n")
      .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/))
      .filter(Boolean)
      .map(([, k, v]) => [k, v.replace(/^["']|["']$/g, "")])
  );

const env = { ...readEnv(), ...process.env };
const id = env.SPOTIFY_CLIENT_ID?.trim();
const secret = env.SPOTIFY_CLIENT_SECRET?.trim();
if (!id || !secret) {
  console.error(`Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to ${ENV_FILE} first.`);
  process.exit(1);
}

const state = crypto.randomBytes(12).toString("hex");
const authUrl =
  "https://accounts.spotify.com/authorize?" +
  new URLSearchParams({ client_id: id, response_type: "code", redirect_uri: REDIRECT, scope: SCOPES, state });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT);
  if (url.pathname !== "/callback") return res.writeHead(404).end();
  const done = (msg, code = 0) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end(msg);
    server.close();
    process.exitCode = code;
  };
  if (url.searchParams.get("state") !== state) return done("State mismatch. Run the script again.", 1);
  if (url.searchParams.get("error")) return done(`Spotify said: ${url.searchParams.get("error")}`, 1);

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code: url.searchParams.get("code"), redirect_uri: REDIRECT }),
  });
  const data = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !data.refresh_token) {
    console.error("Token exchange failed:", data.error_description || data.error || tokenRes.status);
    return done("Something went wrong. Check the terminal.", 1);
  }

  const lines = (fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, "utf8") : "")
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("SPOTIFY_REFRESH_TOKEN="));
  lines.push(`SPOTIFY_REFRESH_TOKEN=${data.refresh_token}`);
  fs.writeFileSync(ENV_FILE, lines.join("\n") + "\n", { mode: 0o600 });

  console.log(`\nSaved SPOTIFY_REFRESH_TOKEN to ${ENV_FILE}.`);
  console.log("Add it to Vercel (Settings > Environment Variables) as SPOTIFY_REFRESH_TOKEN:\n");
  console.log(data.refresh_token + "\n");
  done("Done! You can close this tab and go back to the terminal.");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("Opening Spotify login. If no tab opens, visit:\n" + authUrl + "\n");
  exec(`${process.platform === "darwin" ? "open" : process.platform === "win32" ? "start" : "xdg-open"} "${authUrl}"`);
});
