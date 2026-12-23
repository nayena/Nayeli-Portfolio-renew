import { BookOpen, FileUser, Timer, Linkedin, Github, Film, Sun, Moon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";
import Tooltip from "./Tooltip";

type Item =
  | { label: string; icon: LucideIcon; event: string }
  | { label: string; icon: LucideIcon; href: string };

const ITEMS: Item[] = [
  { label: "Blog", icon: BookOpen, event: "openBlog" },
  { label: "Media Player", icon: Film, event: "openMedia" },
  { label: "Pomodoro Timer", icon: Timer, event: "openTimer" },
  { label: "GitHub", icon: Github, href: "https://github.com/nayena" },
  { label: "LinkedIn", icon: Linkedin, href: "https://www.linkedin.com/in/nayeli-naranjo/" },
  { label: "Resume", icon: FileUser, event: "openResume" },
];

export const Taskbar = ({ theme }: { theme: "dark" | "light" }) => {
  const isDark = theme === "dark";
  const ThemeIcon = isDark ? Sun : Moon;
  const iconClass = "w-6 h-6 lg:w-[1.4rem] lg:h-[1.4rem]";

  return (
    <nav
      aria-label="Dock"
      className="win fixed bottom-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 p-1.5 rounded-xl"
      style={{ "--i": 8 } as CSSProperties}
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <Tooltip key={item.label} text={item.label}>
            {"href" in item ? (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className="dock-btn"
              >
                <Icon className={iconClass} strokeWidth={1.75} />
              </a>
            ) : (
              <button
                type="button"
                aria-label={item.label}
                className="dock-btn"
                onClick={() => window.dispatchEvent(new CustomEvent(item.event))}
              >
                <Icon className={iconClass} strokeWidth={1.75} />
              </button>
            )}
          </Tooltip>
        );
      })}
      <span className="w-px self-stretch my-1 bg-[var(--line)]" aria-hidden />
      <Tooltip text={isDark ? "Light Mode" : "Dark Mode"}>
        <button
          type="button"
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="dock-btn"
          onClick={() => window.dispatchEvent(new CustomEvent("toggleTheme"))}
        >
          <ThemeIcon key={theme} className={`${iconClass} msg-in`} strokeWidth={1.75} />
        </button>
      </Tooltip>
    </nav>
  );
};
