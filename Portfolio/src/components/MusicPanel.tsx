import { HeadphoneOff } from "lucide-react";
import type { NowPlayingData, TopTracksData } from "../types";

interface MusicPanelProps {
  nowPlaying: NowPlayingData | null;
  /** undefined while loading, null if it failed */
  topTracks: TopTracksData | null | undefined;
  expanded?: boolean;
}

const SPOTIFY = "https://open.spotify.com/user/31woog7sqi7ucr5py2adkh4eczea";

export default function MusicPanel({
  nowPlaying,
  topTracks,
  expanded = false,
}: MusicPanelProps) {
  const item = nowPlaying?.item;

  return (
    <div className={`px-4 py-3 ${expanded ? "max-w-2xl mx-auto" : ""}`}>
      {item ? (
        <div className="flex items-center gap-4">
          {item.album_image ? (
            <img
              src={item.album_image}
              alt={item.album}
              className="fade-img w-16 h-16 rounded-md shrink-0 object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-md shrink-0 grid place-items-center bg-[var(--track)] text-2xl">
              ♪
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs text-[var(--muted)] flex items-center gap-2">
              {nowPlaying?.isPlaying !== false ? (
                <>
                  <span className="eq" aria-hidden>
                    <i />
                    <i />
                    <i />
                  </span>
                  now playing
                </>
              ) : (
                "last played"
              )}
            </p>
            <a
              href={item.url || SPOTIFY}
              target="_blank"
              rel="noopener noreferrer"
              className="block font-bold truncate hover:text-[var(--accent)] transition-colors"
            >
              {item.name}
            </a>
            <p className="text-sm text-[var(--muted)] truncate">
              {item.artists.join(", ")}
            </p>
            {expanded && (
              <p className="text-sm text-[var(--faint)] truncate">{item.album}</p>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <HeadphoneOff
            aria-hidden
            className="w-16 h-16 p-4 rounded-md shrink-0 bg-[var(--track)]"
          />
          <div>
            <p className="text-xs lg:text-sm">
              not listening right now {"("}or spotify rate-limited me ˙◠˙{")"}
            </p>
            <p className="text-xs text-[var(--muted)] mt-1">
              visit my{" "}
              <a
                href={SPOTIFY}
                className="text-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                spotify
              </a>
            </p>
          </div>
        </div>
      )}

      {topTracks?.tracks?.length ? (
        <div className="mt-4">
          <p className="text-sm text-[var(--ink)]">top tracks</p>
          <ol className="mt-1">
            {topTracks.tracks.map((track, i) => {
              const row = (
                <>
                  <span className="w-4 text-xs text-[var(--faint)] tabular-nums">
                    {i + 1}
                  </span>
                  {track.album_image ? (
                    <img
                      src={track.album_image}
                      alt=""
                      loading="lazy"
                      className="fade-img w-8 h-8 rounded shrink-0 object-cover"
                    />
                  ) : (
                    <span className="w-8 h-8 rounded shrink-0 grid place-items-center bg-[var(--track)] text-xs">
                      ♪
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm truncate text-[var(--ink)]">
                      {track.name}
                    </span>
                    {expanded && (
                      <span className="block text-xs truncate text-[var(--muted)]">
                        {track.artist}
                      </span>
                    )}
                  </span>
                </>
              );
              return (
                <li key={track.id}>
                  {track.url ? (
                    <a
                      href={track.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 py-1 -mx-1.5 px-1.5 rounded-md hover:bg-[var(--chip-hover)] transition-colors"
                    >
                      {row}
                    </a>
                  ) : (
                    <div className="flex items-center gap-3 py-1">{row}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <p className="text-sm text-[var(--muted)] mt-4">
          {topTracks === undefined ? "fetching top tracks…" : "top tracks are taking a break."}
        </p>
      )}
    </div>
  );
}
