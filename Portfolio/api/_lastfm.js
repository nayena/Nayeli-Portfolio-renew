// Shared Last.fm helpers. The underscore keeps Vercel from serving this file as an endpoint.
// Last.fm reads your Spotify plays once Spotify scrobbling is connected at last.fm/settings/applications.

const API = "https://ws.audioscrobbler.com/2.0/";
// Last.fm returns this grey star instead of real cover art for most tracks.
const PLACEHOLDER = "2a96cbd8b46e442fc41c2b86b821562f";

export class LastfmError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

export function config() {
  // Trim: a stray space or newline pasted into Vercel breaks the request.
  const key = process.env.LASTFM_API_KEY?.trim();
  const user = process.env.LASTFM_USERNAME?.trim();
  if (!key || !user) {
    throw new LastfmError("LASTFM_API_KEY and LASTFM_USERNAME are not set", 500);
  }
  return { key, user };
}

export async function call(method, params) {
  const { key, user } = config();
  const url = new URL(API);
  url.search = new URLSearchParams({ method, user, api_key: key, format: "json", ...params });
  const res = await fetch(url, { headers: { "User-Agent": "portfolio-music-panel/1.0" } });
  let data = null;
  try {
    data = await res.json();
  } catch {
    // not JSON: handled below
  }
  // Last.fm reports errors in the body, sometimes with a 200 status.
  if (data?.error) {
    const hints = {
      6: "user not found: check LASTFM_USERNAME",
      10: "invalid API key: check LASTFM_API_KEY",
      17: "recent listening is private: turn off 'Hide recent listening' in Last.fm privacy settings",
      26: "API key suspended",
      29: "rate limited by Last.fm",
    };
    throw new LastfmError(hints[data.error] || `Last.fm error ${data.error}: ${data.message}`);
  }
  if (!res.ok || !data) throw new LastfmError(`Last.fm returned ${res.status}`);
  return data;
}

/** Last.fm sends a single object instead of an array when there is one result. */
export const asList = (x) => (Array.isArray(x) ? x : x ? [x] : []);

export function cover(images) {
  const list = asList(images);
  const pick = ["extralarge", "large", "medium", "small"]
    .map((size) => list.find((img) => img.size === size)?.["#text"])
    .find(Boolean);
  return pick && !pick.includes(PLACEHOLDER) ? pick : null;
}

export const artistOf = (a) => (typeof a === "string" ? a : a?.name || a?.["#text"] || "");

export function fail(res, err) {
  console.error("[lastfm]", err.message);
  return res.status(err.status || 502).json({ error: err.message });
}
