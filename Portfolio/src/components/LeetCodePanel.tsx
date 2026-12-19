import { useEffect, useState, type CSSProperties } from "react";
import type { LeetCodeData } from "../types";
import LeetCodeCalendar from "./LeetCodeCalendar";

interface LeetCodePanelProps {
  /** undefined while loading, null if it failed */
  data: LeetCodeData | null | undefined;
  isDark: boolean;
  expanded?: boolean;
}

const PROFILE = "https://leetcode.com/u/nayena05/";

/** Counts up to the real total once, then stays put. */
function useCountUp(target: number, ms = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!target) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const duration = reduce ? 0 : ms;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      setValue(Math.round(target * (1 - Math.pow(1 - t, 4))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

export default function LeetCodePanel({
  data,
  isDark,
  expanded = false,
}: LeetCodePanelProps) {
  const total = useCountUp(data?.totalSolved ?? 0);

  if (!data?.totalSolved) {
    return (
      <p className="text-sm text-[var(--muted)] p-6 text-center">
        {data === undefined ? (
          "fetching leetcode stats…"
        ) : (
          <>
            stats are offline right now. see my{" "}
            <a href={PROFILE} target="_blank" rel="noopener noreferrer" className="text-link">
              leetcode profile
            </a>
          </>
        )}
      </p>
    );
  }

  const rows = [
    { label: "easy", value: data.easySolved, color: "bg-green-400", ink: "text-green-500" },
    { label: "medium", value: data.mediumSolved, color: "bg-yellow-400", ink: "text-yellow-500" },
    { label: "hard", value: data.hardSolved, color: "bg-red-400", ink: "text-red-500" },
  ];

  return (
    <div className={`px-4 py-3 ${expanded ? "max-w-md mx-auto w-full" : ""}`}>
      <div className="flex items-center gap-4">
        <a
          href={PROFILE}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LeetCode profile"
          className="w-14 h-14 shrink-0 rounded-xl p-2 grid place-items-center bg-gray-100 hover:bg-white transition-colors"
        >
          <img src="/leetcode_color.png" alt="" className="w-full h-full object-contain" />
        </a>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-[var(--muted)]">total solved</p>
          <p className="text-2xl font-bold tabular-nums leading-tight">{total}</p>
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        {rows.map((r, i) => (
          <div key={r.label} className="grid grid-cols-[4.5rem_1fr_2.25rem] items-center gap-2 text-xs">
            <span className={r.ink}>{r.label}</span>
            <span className="h-1.5 rounded-full bg-[var(--track)] overflow-hidden">
              <span
                className={`bar-fill block h-full rounded-full ${r.color}`}
                style={
                  {
                    width: `${Math.max(3, (r.value / data.totalSolved) * 100)}%`,
                    "--d": i,
                  } as CSSProperties
                }
              />
            </span>
            <span className="text-right tabular-nums text-[var(--ink)]">{r.value}</span>
          </div>
        ))}
      </div>

      {data.submissionCalendar && (
        <LeetCodeCalendar
          submissionCalendar={data.submissionCalendar}
          viewMode={expanded ? "month" : "week"}
          isDark={isDark}
        />
      )}
    </div>
  );
}
