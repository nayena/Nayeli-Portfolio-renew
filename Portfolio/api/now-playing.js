// What I'm playing on Spotify right now, or the last song I played.
import { spotify, trackOf, fail } from "./_spotify.js";

export default async function handler(req, res) {
  try {
    const now = await spotify("/me/player/currently-playing");
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=30");

    if (now?.item && now.currently_playing_type === "track") {
      return res.status(200).json({ isPlaying: Boolean(now.is_playing), item: trackOf(now.item) });
    }

    const recent = await spotify("/me/player/recently-played?limit=1");
    const last = recent?.items?.[0]?.track;
    return res.status(200).json({ isPlaying: false, item: last ? trackOf(last) : null });
  } catch (err) {
    return fail(res, err);
  }
}
