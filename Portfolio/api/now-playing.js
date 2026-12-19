// What I'm playing now (or last played), via Last.fm scrobbles of my Spotify.
import { call, asList, cover, artistOf, fail } from "./_lastfm.js";

export default async function handler(req, res) {
  try {
    const data = await call("user.getrecenttracks", { limit: "1", extended: "0" });
    const track = asList(data?.recenttracks?.track)[0];
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=60");
    if (!track) return res.status(200).json({ isPlaying: false, item: null });

    return res.status(200).json({
      isPlaying: track["@attr"]?.nowplaying === "true",
      item: {
        name: track.name,
        artists: [artistOf(track.artist)].filter(Boolean),
        album: track.album?.["#text"] || "",
        album_image: cover(track.image),
        url: track.url,
      },
    });
  } catch (err) {
    return fail(res, err);
  }
}
