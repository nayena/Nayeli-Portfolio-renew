// Shared Spotify helpers. The underscore keeps Vercel from serving this file as an endpoint.
// Needs SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN (get the last one with `npm run spotify:auth`).

export class MusicError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

const env = (name) => process.env[name]?.trim();

// Access tokens last an hour; reuse one while this function instance stays warm.
let cached = { token: null, expires: 0 };

async function accessToken() {
  if (cached.token && Date.now() < cached.expires - 60_000) return cached.token;

  const id = env("SPOTIFY_CLIENT_ID");
  const secret = env("SPOTIFY_CLIENT_SECRET");
  const refresh = env("SPOTIFY_REFRESH_TOKEN");
  if (!id || !secret || !refresh) {
    throw new MusicError("SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN must be set", 500);
  }

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (data.error === "invalid_grant") {
      throw new MusicError("Spotify refresh token is no longer valid: run `npm run spotify:auth` again");
    }
    if (data.error === "invalid_client") {
      throw new MusicError("Spotify rejected the client ID or secret: check SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET");
    }
    throw new MusicError(`Spotify token request failed (${res.status}): ${data.error_description || data.error || ""}`);
  }
  cached = { token: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return cached.token;
}

/** GET a Spotify Web API path. Returns null for 204 No Content (nothing playing). */
export async function spotify(path) {
  const res = await fetch(`https://api.spotify.com/v1${path}`, {
    headers: { Authorization: `Bearer ${await accessToken()}` },
  });
  if (res.status === 204) return null;
  if (res.status === 401) cached = { token: null, expires: 0 };
  if (res.status === 403) {
    throw new MusicError(
      "Spotify refused (403): add your Spotify account under User Management in the developer app, and check the app owner has Premium"
    );
  }
  if (res.status === 429) throw new MusicError("rate limited by Spotify");
  if (!res.ok) throw new MusicError(`Spotify returned ${res.status} for ${path}`);
  return res.json();
}

export function trackOf(t) {
  const images = t?.album?.images || [];
  return {
    name: t.name,
    artists: (t.artists || []).map((a) => a.name),
    album: t.album?.name || "",
    // Spotify lists covers largest first; the middle one (~300px) is plenty here.
    album_image: (images[1] || images[0])?.url || null,
    url: t.external_urls?.spotify,
  };
}

export function fail(res, err) {
  console.error("[spotify]", err.message);
  return res.status(err.status || 502).json({ error: err.message });
}
