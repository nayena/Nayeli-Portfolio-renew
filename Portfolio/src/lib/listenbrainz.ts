// Music panel data, fetched in the visitor's browser straight from ListenBrainz
// (its API blocks server-side clients but allows browsers, and needs no key for public listens).
// ListenBrainz records my Spotify plays: https://listenbrainz.org/settings/music-services/details/
import type { NowPlayingData, TopTracksData } from "../types";

/** My ListenBrainz username. VITE_LISTENBRAINZ_USERNAME (in .env.local or Vercel) overrides it. */
const USER =
  (import.meta.env.VITE_LISTENBRAINZ_USERNAME as string | undefined)?.trim() || "heidy.na05";
const API = "https://api.listenbrainz.org/1/user/";
const RECENT = 200; // plays used to rank top tracks; keeps each visit's download small
const DAY = 24 * 60 * 60;

interface Meta {
  track_name: string;
  artist_name: string;
  release_name?: string;
  additional_info?: { spotify_id?: string; origin_url?: string; recording_mbid?: string };
  mbid_mapping?: {
    caa_id?: number;
    caa_release_mbid?: string;
    recording_mbid?: string;
    url_rels?: { url?: string }[];
  };
}

interface Listen {
  listened_at?: number;
  track_metadata?: Meta;
}

async function get(path: string): Promise<{ listens?: Listen[] }> {
  if (!USER) throw new Error("VITE_LISTENBRAINZ_USERNAME is not set");
  const res = await fetch(API + encodeURIComponent(USER) + "/" + path);
  if (res.status === 404) throw new Error(`ListenBrainz user "${USER}" not found`);
  if (!res.ok) throw new Error(`ListenBrainz returned ${res.status}`);
  return (await res.json()).payload ?? {};
}

const keyOf = (m: Meta) => `${m.track_name}\u0000${m.artist_name}`.toLowerCase();

/** Cover art from the Cover Art Archive, when MusicBrainz matched the release. */
function cover(m?: Meta): string | null {
  const map = m?.mbid_mapping;
  return map?.caa_release_mbid && map.caa_id
    ? `https://coverartarchive.org/release/${map.caa_release_mbid}/${map.caa_id}-250.jpg`
    : null;
}

/** Prefer the Spotify link, then any source link, then the MusicBrainz page. */
function linkFor(m?: Meta): string | undefined {
  const info = m?.additional_info ?? {};
  const spotify =
    (info.spotify_id?.startsWith("http") && info.spotify_id) ||
    (info.origin_url?.includes("spotify.com") && info.origin_url) ||
    m?.mbid_mapping?.url_rels?.find((r) => r.url?.includes("open.spotify.com"))?.url;
  if (spotify) return spotify;
  if (info.origin_url) return info.origin_url;
  const mbid = m?.mbid_mapping?.recording_mbid || info.recording_mbid;
  return mbid ? `https://musicbrainz.org/recording/${mbid}` : undefined;
}

let recentPlays: Promise<Listen[]> | null = null;
/** One shared download of recent plays per page load. */
const recent = () =>
  (recentPlays ??= get(`listens?count=${RECENT}`).then((p) => p.listens ?? []));

export async function fetchNowPlaying(): Promise<NowPlayingData> {
  const [now, plays] = await Promise.all([get("playing-now"), recent()]);
  const metas = plays
    .map((l) => l.track_metadata)
    .filter((m): m is Meta => !!m?.track_name);
  const playing = now.listens?.[0]?.track_metadata;
  const meta = playing ?? metas[0];
  if (!meta) return { isPlaying: false, item: null };

  // "Playing now" entries aren't matched to MusicBrainz yet, so borrow art and links from a past play.
  const twin = metas.find((m) => keyOf(m) === keyOf(meta));
  return {
    isPlaying: !!playing,
    item: {
      name: meta.track_name,
      artists: [meta.artist_name].filter(Boolean),
      album: meta.release_name || "",
      album_image: cover(meta) || cover(twin),
      url: linkFor(meta) || linkFor(twin),
    },
  };
}

/** Most played in the last 7 days, widening to 30 days, then all recent plays, so a quiet week isn't empty. */
export async function fetchTopTracks(): Promise<TopTracksData> {
  const plays = await recent();
  const now = Date.now() / 1000;
  let ranked: { meta: Meta; plays: number }[] = [];

  for (const span of [7 * DAY, 30 * DAY, Infinity]) {
    const counts = new Map<string, { meta: Meta; plays: number }>();
    for (const l of plays) {
      const meta = l.track_metadata;
      if (!meta?.track_name || now - (l.listened_at ?? 0) > span) continue;
      const entry = counts.get(keyOf(meta)) ?? { meta, plays: 0 };
      entry.plays += 1;
      if (!entry.meta.mbid_mapping && meta.mbid_mapping) entry.meta = meta; // keep the copy with art
      counts.set(keyOf(meta), entry);
    }
    ranked = [...counts.values()].sort((a, b) => b.plays - a.plays).slice(0, 5);
    if (ranked.length >= 5) break;
  }

  return {
    tracks: ranked.map(({ meta, plays: n }, i) => ({
      id: `${meta.track_name}-${meta.artist_name}`,
      name: meta.track_name,
      artist: meta.artist_name,
      album: meta.release_name || "",
      album_image: cover(meta),
      playcount: String(n),
      url: linkFor(meta),
      rank: i + 1,
    })),
  };
}
