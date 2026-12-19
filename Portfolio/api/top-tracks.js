// My most played Spotify tracks over the last ~4 weeks (Spotify's "short_term" range),
// widening to ~6 months if that's empty.
import { spotify, trackOf, fail } from "./_spotify.js";

export default async function handler(req, res) {
  try {
    let items = [];
    let period = "short_term";
    for (period of ["short_term", "medium_term"]) {
      items = (await spotify(`/me/top/tracks?time_range=${period}&limit=5`))?.items || [];
      if (items.length) break;
    }
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).json({
      period,
      tracks: items.map((t, i) => {
        const track = trackOf(t);
        return { id: t.id, ...track, artist: track.artists.join(", "), rank: i + 1 };
      }),
    });
  } catch (err) {
    return fail(res, err);
  }
}
