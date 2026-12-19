// My most played tracks, via Last.fm scrobbles of my Spotify.
// Falls back from the last 7 days to the last month, then all time, so a quiet week isn't empty.
import { call, asList, cover, artistOf, fail } from "./_lastfm.js";

const PERIODS = ["7day", "1month", "overall"];

export default async function handler(req, res) {
  try {
    let tracks = [];
    let period = PERIODS[0];
    for (period of PERIODS) {
      const data = await call("user.gettoptracks", { period, limit: "5" });
      tracks = asList(data?.toptracks?.track);
      if (tracks.length) break;
    }

    // Top-track results never carry album art; borrow it from recent plays when the same song is there.
    const recent = tracks.length
      ? asList((await call("user.getrecenttracks", { limit: "50" }).catch(() => null))?.recenttracks?.track)
      : [];
    const artFor = (name, artist) =>
      cover(recent.find((r) => r.name === name && artistOf(r.artist) === artist)?.image);

    res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=3600");
    return res.status(200).json({
      period,
      tracks: tracks.map((t, i) => {
        const artist = artistOf(t.artist);
        return {
          id: `${t.name}-${artist}`,
          name: t.name,
          artist,
          album: "",
          album_image: cover(t.image) || artFor(t.name, artist),
          playcount: t.playcount,
          url: t.url,
          rank: i + 1,
        };
      }),
    });
  } catch (err) {
    return fail(res, err);
  }
}
