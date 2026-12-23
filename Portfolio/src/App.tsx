import { useState, useEffect, useRef, useCallback } from "react";
import type { NowPlayingData, TopTracksData, LeetCodeData, Photo } from "./types/index";
import { experiencesData, projectsData, asciiList, videos } from "./data/info";
import { Taskbar } from "./components/Taskbar";
import { Play, Pause, RotateCcw, Pencil, X, ArrowUpRight } from "lucide-react";
import Window from "./components/Window";
import Terminal from "./components/Terminal";
import MusicPanel from "./components/MusicPanel";
import LeetCodePanel from "./components/LeetCodePanel";
import AsciiSky from "./components/AsciiSky";
import { BlogWindow, BlogList, BlogPost } from "./components/BlogPanel";
import { posts } from "./data/posts";
import { resolve, routeOf, type Target } from "./data/routes";
import Related from "./components/Related";
import ScenePage from "./components/ScenePage";
import { useChat } from "./hooks/useChat";

type WindowId = "me" | "experience" | "projects" | "blog" | "music" | "leetcode" | "timer" | "cli";
type Entry = (typeof experiencesData)[number] | (typeof projectsData)[number];

const TRAVEL_PHOTOS: Photo[] = [
  {
    src: "/travel-shanghai.jpg",
    thumb: "/travel-shanghai-thumb.jpg",
    alt: "Nayeli smiling in sunglasses at night in front of traditional buildings lit in red and gold",
    caption: "shanghai",
  },
  {
    src: "/travel-taipei.jpg",
    thumb: "/travel-taipei-thumb.jpg",
    alt: "Nayeli holding a boba drink and pointing at the sign of a boba shop hung with red lanterns",
    caption: "boba in taipei",
  },
];

const CUSTOM_TIMES = [5, 15, 30, 45, 60];

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Placeholder links ("#") stay out of the UI until they point somewhere. */
const linksOf = (entry: Entry) => entry.links.filter((l) => l.url && l.url !== "#");

/** The page named in the URL hash, or null for the home grid. */
const targetFromHash = () => resolve(decodeURIComponent(window.location.hash.slice(1)));
const START = targetFromHash();
const startAt = (section: string) => (START?.section === section ? START.index : -1);

function loadReadPosts(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem("readPosts") ?? "[]");
    return Array.isArray(saved) ? saved.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

/** A photo on its own sits centered and larger; sets fill the row. */
const galleryGrid = (count: number, columns: 2 | 3) =>
  count === 1
    ? "max-w-md mx-auto"
    : `grid gap-2 ${count === 2 || columns === 2 ? "grid-cols-2" : "grid-cols-3"}`;

/** After an arrow key, bring the newly selected row of an index page into view. */
const revealActive = () =>
  requestAnimationFrame(() =>
    document
      .querySelector('.scene-page [data-active="true"]')
      ?.scrollIntoView({ block: "nearest" })
  );

/** Keys typed into a text field belong to that field, not the window manager. */
function isTypingTarget(e: KeyboardEvent) {
  const el = e.target as HTMLElement | null;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
}

const App = () => {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "dark";
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const [time, setTime] = useState(() => new Date());
  const [selectedAscii] = useState(
    () => asciiList[Math.floor(Math.random() * asciiList.length)]
  );

  const [expandWindow, setExpandWindow] = useState<WindowId | "">(START?.section ?? "");
  const [selectedWindow, setSelectedWindow] = useState<WindowId>(START?.section ?? "me");

  // undefined = still loading, null = request failed
  const [nowPlaying, setNowPlaying] = useState<NowPlayingData | null>(null);
  const [topTracks, setTopTracks] = useState<TopTracksData | null | undefined>(undefined);
  const [leetCode, setLeetCode] = useState<LeetCodeData | null | undefined>(undefined);

  const [experienceIndex, setExperienceIndex] = useState(Math.max(0, startAt("experience")));
  const [projectIndex, setProjectIndex] = useState(Math.max(0, startAt("projects")));
  const [selectProject, setSelectProject] = useState(projectsData[startAt("projects")]?.title ?? "");
  const [selectExperience, setSelectExperience] = useState(
    experiencesData[startAt("experience")]?.title ?? ""
  );
  const [selectedLinkIndex, setSelectedLinkIndex] = useState(0);
  const [selectedExperienceLinkIndex, setSelectedExperienceLinkIndex] = useState(0);

  const [blogIndex, setBlogIndex] = useState(Math.max(0, startAt("blog")));
  const [openSlug, setOpenSlug] = useState(posts[startAt("blog")]?.slug ?? "");
  const [readPosts, setReadPosts] = useState(loadReadPosts);
  const [hops, setHops] = useState(0);

  const chat = useChat();
  const meWindowRef = useRef<HTMLDivElement>(null);

  // timer
  const [timerMinutes, setTimerMinutes] = useState(30);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerMode, setTimerMode] = useState<"work" | "break" | "longBreak">("work");
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [customMinutes, setCustomMinutes] = useState(30);
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [selectedTimerButton, setSelectedTimerButton] = useState(0); // start/pause, reset, edit
  const [selectedExpandedTimerButton, setSelectedExpandedTimerButton] = useState(0);
  // 0-2: start/pause, reset, exit · 3-7: custom times

  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isMediaPlayerOpen, setIsMediaPlayerOpen] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [lightbox, setLightbox] = useState<{ photos: Photo[]; index: number; noun: string } | null>(null);

  const isDark = theme === "dark";
  const overlayOpen = isResumeOpen || isMediaPlayerOpen || !!lightbox;

  const closeExpanded = useCallback(() => {
    setExpandWindow("");
    setSelectProject("");
    setSelectExperience("");
    setOpenSlug("");
  }, []);

  const openWindow = (id: WindowId) => {
    setSelectedWindow(id);
    setExpandWindow(id);
  };

  const openExperience = (index: number) => {
    setSelectedWindow("experience");
    setExperienceIndex(index);
    setSelectExperience(experiencesData[index].title);
    setExpandWindow("experience");
  };

  const openProject = (index: number) => {
    setSelectedWindow("projects");
    setProjectIndex(index);
    setSelectProject(projectsData[index].title);
    setExpandWindow("projects");
  };

  const openPost = (index: number) => {
    setSelectedWindow("blog");
    setBlogIndex(index);
    setOpenSlug(posts[index].slug);
    setExpandWindow("blog");
  };

  /** Every link between pages goes through here. */
  const go = useCallback(
    (target: Target | null) => {
      setIsResumeOpen(false);
      setIsMediaPlayerOpen(false);
      setLightbox(null);
      closeExpanded();
      if (!target) return;
      const { section, index } = target;
      setSelectedWindow(section);
      setExpandWindow(section);
      if (index < 0) return;
      if (section === "projects") {
        setProjectIndex(index);
        setSelectProject(projectsData[index].title);
      } else if (section === "experience") {
        setExperienceIndex(index);
        setSelectExperience(experiencesData[index].title);
      } else if (section === "blog") {
        setBlogIndex(index);
        setOpenSlug(posts[index].slug);
      }
    },
    [closeExpanded]
  );
  const goTo = (route: string) => go(resolve(route));

  const askAbout = (topic: string) => {
    goTo("chat");
    chat.setDraft(`tell me more about ${topic}`);
  };

  // what's open is always in the URL, so pages can be shared and Back works
  const route = !expandWindow
    ? ""
    : routeOf(
        expandWindow,
        expandWindow === "projects"
          ? projectsData.findIndex((p) => p.title === selectProject)
          : expandWindow === "experience"
          ? experiencesData.findIndex((x) => x.title === selectExperience)
          : expandWindow === "blog"
          ? posts.findIndex((p) => p.slug === openSlug)
          : -1
      );

  useEffect(() => {
    if (route === window.location.hash.slice(1)) return;
    const { pathname, search } = window.location;
    window.history.pushState(null, "", route ? `#${route}` : pathname + search);
  }, [route]);

  useEffect(() => {
    const onPop = () => go(targetFromHash());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [go]);

  // reading a post lights its lantern for good
  useEffect(() => {
    const post = posts.find((p) => p.slug === openSlug);
    if (!post || post.soon) return;
    setReadPosts((prev) => (prev.includes(openSlug) ? prev : [...prev, openSlug]));
  }, [openSlug]);

  useEffect(() => {
    try {
      localStorage.setItem("readPosts", JSON.stringify(readPosts));
    } catch {
      /* private mode */
    }
  }, [readPosts]);

  // ---------- data ----------
  useEffect(() => {
    const loadNowPlaying = () =>
      getJson<NowPlayingData>("/api/now-playing").then(setNowPlaying);
    loadNowPlaying();
    getJson<LeetCodeData>("/api/leetcode").then(setLeetCode);
    getJson<TopTracksData>("/api/top-tracks").then(setTopTracks);
    const interval = setInterval(loadNowPlaying, 60_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // ---------- theme ----------
  useEffect(() => {
    const handler = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));
    window.addEventListener("toggleTheme", handler);
    return () => window.removeEventListener("toggleTheme", handler);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* private mode */
    }
    document.documentElement.style.background = isDark ? "#05070d" : "#f4f1ea";
  }, [theme, isDark]);

  // ---------- taskbar events ----------
  useEffect(() => {
    const openTimer = () => {
      setIsTimerOpen(true);
      setSelectedWindow("timer");
    };
    const openResume = () => {
      setIsMediaPlayerOpen(false);
      setIsResumeOpen(true);
    };
    const openMedia = () => {
      setIsResumeOpen(false);
      setIsMediaPlayerOpen(true);
    };
    const openBlog = () => go({ section: "blog", index: -1 });
    window.addEventListener("openBlog", openBlog);
    window.addEventListener("openTimer", openTimer);
    window.addEventListener("openResume", openResume);
    window.addEventListener("openMedia", openMedia);
    return () => {
      window.removeEventListener("openBlog", openBlog);
      window.removeEventListener("openTimer", openTimer);
      window.removeEventListener("openResume", openResume);
      window.removeEventListener("openMedia", openMedia);
    };
  }, [go]);

  // the desktop grid can be taller than the screen: follow the selection
  useEffect(() => {
    if (expandWindow || !window.matchMedia("(min-width: 1024px)").matches) return;
    document
      .querySelector('main > .win[data-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedWindow, expandWindow]);

  // reset link focus to the "back" row whenever a detail view opens
  useEffect(() => {
    const p = projectsData.find((x) => x.title === selectProject);
    setSelectedLinkIndex(p ? linksOf(p).length : 0);
  }, [selectProject]);

  useEffect(() => {
    const x = experiencesData.find((e) => e.title === selectExperience);
    setSelectedExperienceLinkIndex(x ? linksOf(x).length : 0);
  }, [selectExperience]);

  // ---------- keyboard: window manager ----------
  useEffect(() => {
    if (overlayOpen) return;

    const order: WindowId[] = isTimerOpen
      ? ["me", "music", "timer", "experience", "projects", "blog", "cli"]
      : ["me", "music", "leetcode", "experience", "projects", "blog", "cli"];

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && expandWindow) {
        e.preventDefault();
        closeExpanded();
        return;
      }
      if (isTypingTarget(e)) return;
      // Enter on a focused button or link belongs to that control
      if (
        expandWindow &&
        e.key === "Enter" &&
        (e.target as HTMLElement | null)?.closest?.("button, a")
      )
        return;

      if (selectedWindow === "blog" && posts.length) {
        const n = posts.length;
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key] ?? 0;
        const onControl = (e.target as HTMLElement | null)?.closest?.("button, a");
        if (openSlug) {
          // ↑ ↓ keep scrolling the post
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            openPost((blogIndex + step + n) % n);
          }
          return;
        }
        if (e.key === " " && !onControl && !expandWindow) {
          e.preventDefault();
          setHops((h) => h + 1);
          return;
        }
        if (e.key === "Enter") {
          if (onControl) return; // the focused button handles it
          e.preventDefault();
          openPost(blogIndex);
          return;
        }
        // walk the path; stepping off either end moves to the next window
        const next = blogIndex + step;
        if (step && next >= 0 && next < n) {
          e.preventDefault();
          setBlogIndex(next);
          if (expandWindow) revealActive();
          return;
        }
        if (expandWindow || e.key === "ArrowUp" || e.key === "ArrowDown") return;
      }

      // move between windows
      if (!expandWindow && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        const i = order.indexOf(selectedWindow);
        const step = e.key === "ArrowRight" ? 1 : -1;
        setSelectedWindow(order[(i + step + order.length) % order.length]);
        return;
      }

      if (selectedWindow === "me" || selectedWindow === "music" || selectedWindow === "leetcode") {
        if (e.key === "Enter") {
          e.preventDefault();
          if (expandWindow) closeExpanded();
          else setExpandWindow(selectedWindow);
        }
        if (expandWindow === "me" && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
          e.preventDefault();
          meWindowRef.current?.scrollBy({ top: e.key === "ArrowUp" ? -60 : 60 });
        }
        return;
      }

      if (selectedWindow === "cli" && e.key === "Enter" && !expandWindow) {
        e.preventDefault();
        setExpandWindow("cli");
        return;
      }

      const lists = {
        experience: {
          data: experiencesData,
          index: experienceIndex,
          setIndex: setExperienceIndex,
          selected: selectExperience,
          linkIndex: selectedExperienceLinkIndex,
          setLinkIndex: setSelectedExperienceLinkIndex,
          open: openExperience,
        },
        projects: {
          data: projectsData,
          index: projectIndex,
          setIndex: setProjectIndex,
          selected: selectProject,
          linkIndex: selectedLinkIndex,
          setLinkIndex: setSelectedLinkIndex,
          open: openProject,
        },
      } as const;

      if (selectedWindow !== "experience" && selectedWindow !== "projects") return;
      const list = lists[selectedWindow];
      const n = list.data.length;

      if (list.selected) {
        const entry = list.data.find((d) => d.title === list.selected);
        if (!entry) return;
        const links = linksOf(entry);
        const total = links.length + 1; // + "back"
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          const step = e.key === "ArrowDown" ? 1 : -1;
          list.setLinkIndex((list.linkIndex + step + total) % total);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const i = list.data.indexOf(entry as never);
          list.open((i + (e.key === "ArrowRight" ? 1 : -1) + n) % n);
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (list.linkIndex < links.length) {
            window.open(links[list.linkIndex].url, "_blank", "noopener");
          } else {
            closeExpanded();
          }
        }
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        list.setIndex((list.index + step + n) % n);
        revealActive();
      } else if (e.key === "Enter") {
        e.preventDefault();
        list.open(list.index);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // ---------- timer ----------
  useEffect(() => {
    if (!isTimerOpen && selectedWindow === "timer") {
      setSelectedWindow("music");
      if (expandWindow === "timer") setExpandWindow("");
    }
  }, [isTimerOpen, selectedWindow, expandWindow]);

  const playNotificationSound = () => {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.setValueAtTime(600, ctx.currentTime + 0.1);
      osc.frequency.setValueAtTime(800, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
    } catch {
      /* audio blocked */
    }
  };

  const handleTimerComplete = () => {
    if (timerMode === "work") {
      const done = pomodoroCount + 1;
      if (done >= 4) {
        setTimerMode("longBreak");
        setTimerMinutes(15);
        setPomodoroCount(0);
      } else {
        setPomodoroCount(done);
        setTimerMode("break");
        setTimerMinutes(5);
      }
    } else {
      setTimerMode("work");
      setTimerMinutes(customMinutes);
    }
    setTimerSeconds(0);
  };

  useEffect(() => {
    if (!isTimerRunning) return;
    if (timerMinutes === 0 && timerSeconds === 0) {
      setIsTimerRunning(false);
      playNotificationSound();
      handleTimerComplete();
      return;
    }
    const t = setTimeout(() => {
      if (timerSeconds > 0) setTimerSeconds(timerSeconds - 1);
      else {
        setTimerMinutes(timerMinutes - 1);
        setTimerSeconds(59);
      }
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTimerRunning, timerMinutes, timerSeconds]);

  const startTimer = () => setIsTimerRunning(true);
  const pauseTimer = () => setIsTimerRunning(false);
  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerMinutes(customMinutes);
    setTimerSeconds(0);
    setTimerMode("work");
    setPomodoroCount(0);
  };
  const setCustomTimer = (minutes: number) => {
    setCustomMinutes(minutes);
    setTimerMinutes(minutes);
    setTimerSeconds(0);
    setIsTimerRunning(false);
    setTimerMode("work");
  };

  const timerTotal =
    (timerMode === "work" ? customMinutes : timerMode === "break" ? 5 : 15) * 60;
  const timerLeft = timerMinutes * 60 + timerSeconds;
  const timerProgress = Math.min(1, Math.max(0, 1 - timerLeft / timerTotal));
  const timerLabel = timerMode === "work" ? "focus" : timerMode === "break" ? "short break" : "long break";
  const clock = `${String(timerMinutes).padStart(2, "0")}:${String(timerSeconds).padStart(2, "0")}`;

  useEffect(() => {
    if (selectedWindow !== "timer" || overlayOpen) return;

    const handleTimerKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e)) return;
      if (expandWindow === "timer") {
        const b = selectedExpandedTimerButton;
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          setSelectedExpandedTimerButton(b >= 3 ? 0 : 3);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setSelectedExpandedTimerButton(b <= 2 ? (b + 2) % 3 : Math.max(3, b - 1));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setSelectedExpandedTimerButton(b <= 2 ? (b + 1) % 3 : Math.min(7, b + 1));
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (b === 0) (isTimerRunning ? pauseTimer : startTimer)();
          else if (b === 1) resetTimer();
          else if (b === 2) setExpandWindow("");
          else setCustomTimer(CUSTOM_TIMES[b - 3]);
        }
      } else if (!expandWindow) {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          const step = e.key === "ArrowDown" ? 1 : 2;
          setSelectedTimerButton((prev) => (prev + step) % 3);
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (selectedTimerButton === 0) (isTimerRunning ? pauseTimer : startTimer)();
          else if (selectedTimerButton === 1) resetTimer();
          else setExpandWindow("timer");
        }
      }
    };

    window.addEventListener("keydown", handleTimerKeyDown);
    return () => window.removeEventListener("keydown", handleTimerKeyDown);
  });

  // ---------- overlays ----------
  useEffect(() => {
    if (!isResumeOpen && !isMediaPlayerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsResumeOpen(false);
        setIsMediaPlayerOpen(false);
      } else if (isMediaPlayerOpen && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        const step = e.key === "ArrowRight" ? 1 : -1;
        setCurrentVideoIndex((prev) => (prev + step + videos.length) % videos.length);
      } else if (isMediaPlayerOpen && e.key >= "1" && e.key <= "9") {
        const i = parseInt(e.key) - 1;
        if (i < videos.length) setCurrentVideoIndex(i);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isResumeOpen, isMediaPlayerOpen]);

  // photo viewer: ← → to browse, Escape to close
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      const n = lightbox.photos.length;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        setLightbox(null);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const step = e.key === "ArrowRight" ? 1 : -1;
        setLightbox({ ...lightbox, index: (lightbox.index + step + n) % n });
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [lightbox]);

  // lock page scroll behind an expanded window on phones
  useEffect(() => {
    const lock = !!expandWindow && window.matchMedia("(max-width: 1023px)").matches;
    document.body.style.overflow = lock ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [expandWindow]);

  useEffect(() => {
    if (expandWindow === "me") meWindowRef.current?.focus({ preventScroll: true });
  }, [expandWindow]);

  // follow the OS theme until someone picks one
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem("theme")) setTheme(e.matches ? "dark" : "light");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const pathProps = {
    index: blogIndex,
    read: readPosts,
    theme,
    hops,
    onSelect: setBlogIndex,
    onOpen: openPost,
    onHop: () => setHops((h) => h + 1),
  };
  // ---------- pieces ----------
  const hidden = !!expandWindow;
  const expandedClass =
    "w-full h-full max-h-[calc(100dvh-6.5rem)] lg:max-h-none overflow-y-auto overscroll-contain";

  const details = (
    <dl className="text-xs lg:text-sm grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 pl-1">
      <dt className="text-[var(--faint)]">role</dt>
      <dd>Full-Stack</dd>
      <dt className="text-[var(--faint)]">study</dt>
      <dd>CS @ Brandeis</dd>
      <dt className="text-[var(--faint)]">grad</dt>
      <dd>May 2028</dd>
      <dt className="text-[var(--faint)]">home</dt>
      <dd>Waltham, MA</dd>
      <dt className="text-[var(--faint)]">time</dt>
      <dd className="tabular-nums">{time.toLocaleTimeString()}</dd>
    </dl>
  );

  const identity = (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:gap-6 px-4 py-4">
      <img
        src="/heidy.jpg"
        alt="Heidy (Nayeli) Naranjo"
        width={400}
        height={400}
        className="fade-img w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44 rounded-xl object-cover border border-[var(--line)] shadow-sm"
      />
      <div className="min-w-0 space-y-0.5">
        <p className="font-bold text-[var(--ink)] text-sm sm:text-base lg:text-xl leading-tight">
          Heidy (Nayeli) Naranjo
        </p>
        <p className="text-[var(--accent)] text-[10px] sm:text-xs lg:text-sm break-all">
          heidynayeli<span className="text-[var(--faint)]">@</span>MacBookPro
        </p>
        <a
          href="mailto:heidynayeli8@gmail.com"
          className="block text-[10px] lg:text-sm mb-2 truncate hover:text-[var(--accent)] transition-colors"
        >
          heidynayeli8@gmail.com
        </a>
        {details}
      </div>
    </div>
  );

  const renderList = (kind: "experience" | "projects") => {
    const data: readonly Entry[] = kind === "experience" ? experiencesData : projectsData;
    const active = kind === "experience" ? experienceIndex : projectIndex;
    const open = kind === "experience" ? openExperience : openProject;
    return (
      <ul className="px-4 py-3 space-y-2.5 lg:space-y-2">
        {data.map((item, index) => (
          <li key={item.title}>
            <button
              type="button"
              className="row-link text-sm lg:text-[0.95rem] leading-snug"
              data-active={index === active}
              onMouseEnter={() =>
                kind === "experience" ? setExperienceIndex(index) : setProjectIndex(index)
              }
              onClick={(e) => {
                e.stopPropagation();
                open(index);
              }}
            >
              <span className="label">{item.title}</span>
              {index === active && (
                <span className="caret" aria-hidden>
                  ❮
                </span>
              )}
            </button>
          </li>
        ))}
        <li className="pt-1">
          <button
            type="button"
            className="chip px-2 py-0.5 text-xs"
            onClick={(e) => {
              e.stopPropagation();
              openWindow(kind);
            }}
          >
            see them all
          </button>
        </li>
      </ul>
    );
  };

  /** The full page behind each list: a scene beside every entry. */
  const renderIndex = (kind: "experience" | "projects") => {
    const isExperience = kind === "experience";
    const data: readonly Entry[] = isExperience ? experiencesData : projectsData;
    const active = isExperience ? experienceIndex : projectIndex;
    const open = isExperience ? openExperience : openProject;
    return (
      <ScenePage
        title={kind}
        scene={isExperience ? "harbor" : "desk"}
        label={
          isExperience
            ? "The Boston skyline at sunset, with a sailboat on the river, drawn in colored characters"
            : "A desk at night with code on a monitor, a cup of boba and a small mochi, drawn in colored characters"
        }
        next={
          isExperience
            ? { text: "next up: some of my projects →", onClick: () => goTo("projects") }
            : { text: "next up: my blog →", onClick: () => goTo("blog") }
        }
      >
        <ul>
          {data.map((item, index) => {
            // "role @ place" for jobs, "name — context" for projects
            const [first, rest = ""] = item.title.split(isExperience ? / @ (.*)/ : / — (.*)/);
            return (
              <li key={item.title}>
                <button
                  type="button"
                  className="entry-row"
                  data-active={index === active}
                  onMouseEnter={() =>
                    isExperience ? setExperienceIndex(index) : setProjectIndex(index)
                  }
                  onClick={() => open(index)}
                >
                  <span className="entry-date">{item.date.split(" · ")[0]}</span>
                  <span className="min-w-0">
                    <span className="entry-name">{isExperience ? rest : first}</span>
                    {(isExperience || rest) && (
                      <span className="entry-role">{isExperience ? first : rest}</span>
                    )}
                    <span className="entry-blurb">{item.blurb}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </ScenePage>
    );
  };

  const renderDetail = (kind: "experience" | "projects") => {
    const data: readonly Entry[] = kind === "experience" ? experiencesData : projectsData;
    const title = kind === "experience" ? selectExperience : selectProject;
    const linkIndex = kind === "experience" ? selectedExperienceLinkIndex : selectedLinkIndex;
    const open = kind === "experience" ? openExperience : openProject;
    const i = data.findIndex((d) => d.title === title);
    const entry = data[i];
    if (!entry) return <p className="p-4">not found.</p>;
    const prev = (i - 1 + data.length) % data.length;
    const next = (i + 1) % data.length;
    const slides = "galleryKind" in entry && entry.galleryKind === "slides";
    const backLabel = kind === "experience" ? "back to experiences" : "back to projects";

    return (
      <article key={entry.title} className="msg-in max-w-2xl mx-auto px-4 py-5 lg:py-8">
        <div className="overflow-hidden rounded-lg bg-[var(--track)]">
          <img
            src={entry.image}
            alt={entry.title}
            className={`fade-img w-full h-48 lg:h-60 ${
              kind === "experience" ? "object-cover" : "object-contain"
            }`}
          />
        </div>
        <p className="mt-5 text-xs text-[var(--muted)]">{entry.date}</p>
        <h2 className="mt-1 text-lg lg:text-xl font-bold leading-snug text-balance">
          {entry.title}
        </h2>
        {"summary" in entry && entry.summary ? (
          <p className="mt-2 text-sm lg:text-[0.95rem] leading-relaxed text-[var(--accent)]">
            {entry.summary}
          </p>
        ) : null}
        <div className="mt-3 space-y-3 text-sm lg:text-[0.95rem] leading-relaxed text-[var(--ink)]">
          {entry.description.split(/\n\s*\n/).map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
        </div>

        {"clients" in entry && entry.clients?.length ? (
          <section className="mt-8">
            <h3 className="text-xs text-[var(--muted)]">projects i worked on</h3>
            <ul className="mt-2 divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {entry.clients.map((client) => (
                <li key={client.name} className="py-5">
                  <h4 className="pixel text-xl leading-tight">{client.name}</h4>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {[client.role, client.date, client.location].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-2 text-sm lg:text-[0.95rem] leading-relaxed">
                    {client.description}
                  </p>
                  {client.photos.length > 0 && (
                    <ul className={`mt-3 ${galleryGrid(client.photos.length, 3)}`}>
                      {client.photos.map((photo, index) => (
                        <li key={photo.src}>
                          <button
                            type="button"
                            aria-label={`View photo: ${photo.caption}`}
                            className="group block w-full overflow-hidden rounded-md border border-[var(--line)] hover:border-[var(--line-strong)] transition-colors"
                            onClick={() =>
                              setLightbox({ photos: client.photos, index, noun: "photo" })
                            }
                          >
                            <img
                              src={photo.thumb}
                              alt={photo.alt}
                              loading="lazy"
                              className="fade-img w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {client.skills.length > 0 && (
                    <p className="mt-3 text-sm">
                      <span className="text-[var(--muted)]">skills:</span>{" "}
                      {client.skills.join(", ")}
                    </p>
                  )}
                  <a
                    href={client.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chip mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-sm"
                  >
                    visit {client.name}
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {"gallery" in entry && entry.gallery?.length ? (
          <div className="mt-6">
            <h3 className="text-xs text-[var(--muted)]">{slides ? "slides" : "photos"}</h3>
            <ul className={`mt-2 ${galleryGrid(entry.gallery.length, slides ? 2 : 3)}`}>
              {entry.gallery.map((photo: Photo, i: number, photos: Photo[]) => (
                <li key={photo.src}>
                  <button
                    type="button"
                    aria-label={`View ${slides ? "slide" : "photo"}: ${photo.caption}`}
                    className="group block w-full overflow-hidden rounded-md border border-[var(--line)] hover:border-[var(--line-strong)] transition-colors"
                    onClick={() => setLightbox({ photos, index: i, noun: slides ? "slide" : "photo" })}
                  >
                    <img
                      src={photo.thumb}
                      alt={photo.alt}
                      loading="lazy"
                      className={`fade-img w-full object-cover transition-transform ${slides ? "aspect-video" : "aspect-[4/3]"} duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]`}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {"stack" in entry && entry.stack?.length ? (
          <div className="mt-5">
            <h3 className="text-xs text-[var(--muted)]">tech stack</h3>
            <ul className="mt-1.5 space-y-0.5 text-sm">
              {entry.stack.map((tech: string) => (
                <li key={tech} className="flex gap-2">
                  <span className="text-[var(--accent)]" aria-hidden>
                    -
                  </span>
                  <span>
                    {tech.includes(": ") ? (
                      <>
                        <span className="text-[var(--muted)]">{tech.split(": ")[0]}:</span>{" "}
                        {tech.slice(tech.indexOf(": ") + 2)}
                      </>
                    ) : (
                      tech
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-2 empty:hidden">
          {linksOf(entry).map((link, index) => (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                data-active={index === linkIndex}
                className="chip inline-flex items-center gap-1.5 px-2.5 py-1 text-sm"
              >
                {link.name}
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden />
              </a>
            ))}
        </div>

        <Related route={routeOf(kind, i)} onGo={goTo} onAsk={() => askAbout(entry.window)} />

        <div className="mt-8 flex items-center justify-between gap-4 text-sm border-t border-[var(--line)] pt-4">
          <button
            type="button"
            className="row-link w-auto text-[var(--muted)]"
            data-active={linkIndex === linksOf(entry).length}
            onClick={closeExpanded}
          >
            <span className="label">{backLabel}</span>
            {linkIndex === linksOf(entry).length && (
              <span className="caret" aria-hidden>
                ❮
              </span>
            )}
          </button>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              className="chip px-2 py-0.5"
              aria-label={`Previous: ${data[prev].title}`}
              onClick={() => open(prev)}
            >
              ←
            </button>
            <button
              type="button"
              className="chip px-2 py-0.5"
              aria-label={`Next: ${data[next].title}`}
              onClick={() => open(next)}
            >
              →
            </button>
          </div>
        </div>
      </article>
    );
  };

  const timerButtons = (expanded: boolean) => {
    const sel = expanded ? selectedExpandedTimerButton : selectedTimerButton;
    const items = [
      {
        label: isTimerRunning ? "pause" : "start",
        icon: isTimerRunning ? Pause : Play,
        run: isTimerRunning ? pauseTimer : startTimer,
      },
      { label: "reset", icon: RotateCcw, run: resetTimer },
      expanded
        ? { label: "exit", icon: X, run: () => setExpandWindow("") }
        : { label: "edit", icon: Pencil, run: () => openWindow("timer") },
    ];
    return items.map(({ label, icon: Icon, run }, i) => (
      <button
        key={label}
        type="button"
        data-active={sel === i}
        className={`chip flex items-center gap-2 ${expanded ? "px-4 py-2" : "px-2.5 py-1 text-sm"}`}
        onClick={(e) => {
          e.stopPropagation();
          run();
        }}
      >
        <Icon className={expanded ? "w-4 h-4" : "w-3.5 h-3.5"} aria-hidden />
        {label}
      </button>
    ));
  };

  return (
    <div
      className={`theme-${theme} ${
        isDark ? "bg-[#05070d] text-white" : "bg-[#f4f1ea] text-black"
      } relative min-h-dvh w-full flex items-center justify-center px-2 pt-4 pb-24 lg:px-6 lg:py-8 lg:pb-20 overscroll-none`}
    >
      <AsciiSky theme={theme} />

      <main
        aria-label="Heidy Nayeli Naranjo's portfolio"
        className={`relative z-10 grid grid-cols-2 lg:grid-cols-4 w-full gap-2 rounded-2xl p-1.5 max-w-6xl border border-[var(--line)] bg-[var(--chip)] lg:backdrop-blur-[2px] ${
          // an open window fits the screen, clear of the dock
          hidden ? "lg:h-[calc(100dvh-7rem)] lg:overflow-hidden" : "lg:min-h-[72vh]"
        }`}
      >
        <h1 className="sr-only">Heidy (Nayeli) Naranjo, full-stack developer</h1>

        {/* me */}
        <Window
          title="me - zsh"
          index={0}
          selected={selectedWindow === "me"}
          hidden={hidden}
          className="col-span-2 flex flex-col order-1 lg:row-start-1 lg:col-start-1"
          bodyClassName="my-auto"
          onSelect={() => setSelectedWindow("me")}
          onMinimize={closeExpanded}
          onExpand={() => openWindow("me")}
        >
          {identity}
          <div className="px-4 pb-3 flex items-center gap-4 text-xs text-[var(--muted)]">
            <button
              type="button"
              className="text-link"
              onClick={(e) => {
                e.stopPropagation();
                openWindow("me");
              }}
            >
              about me
            </button>
            <span className="hidden lg:inline">☆ try arrow keys & enter</span>
          </div>
        </Window>

        {/* music */}
        <Window
          title="music - zsh"
          index={1}
          selected={selectedWindow === "music"}
          hidden={hidden}
          className="col-span-2 lg:col-span-1 order-2 lg:row-start-1 lg:col-start-3"
          onSelect={() => setSelectedWindow("music")}
          onExpand={() => openWindow("music")}
        >
          <MusicPanel nowPlaying={nowPlaying} topTracks={topTracks} />
        </Window>

        {/* leetcode */}
        {!isTimerOpen && (
          <Window
            title="leetcode - zsh"
            index={5}
            selected={selectedWindow === "leetcode"}
            hidden={hidden}
            className="col-span-2 lg:col-span-1 order-7 row-start-7 lg:row-start-1 lg:col-start-4"
            onSelect={() => setSelectedWindow("leetcode")}
            onExpand={() => openWindow("leetcode")}
          >
            <LeetCodePanel data={leetCode} isDark={isDark} />
          </Window>
        )}

        {/* chat */}
        <Window
          title="naye-code - zsh"
          index={2}
          selected={selectedWindow === "cli"}
          hidden={hidden}
          className="col-span-2 order-3 lg:row-start-2 lg:col-start-3 flex flex-col min-h-0"
          bodyClassName="flex-1 min-h-[14rem] lg:min-h-0 lg:h-0"
          onSelect={() => setSelectedWindow("cli")}
          onMinimize={closeExpanded}
          onExpand={() => openWindow("cli")}
        >
          <Terminal chat={chat} onGo={goTo} focused={selectedWindow === "cli" && !expandWindow && !overlayOpen} />
        </Window>

        {/* experience */}
        <Window
          title="experience - zsh"
          index={3}
          selected={selectedWindow === "experience"}
          hidden={hidden}
          className="col-span-2 lg:col-span-1 order-4 row-start-2 lg:col-start-1"
          onSelect={() => setSelectedWindow("experience")}
          onExpand={() => openWindow("experience")}
        >
          {renderList("experience")}
        </Window>

        {/* projects */}
        <Window
          title="projects - zsh"
          index={4}
          selected={selectedWindow === "projects"}
          hidden={hidden}
          className="col-span-2 lg:col-span-1 order-5 row-start-3 lg:row-start-2 lg:col-start-2"
          onSelect={() => setSelectedWindow("projects")}
          onExpand={() => openWindow("projects")}
        >
          {renderList("projects")}
        </Window>

        {/* blog */}
        <Window
          title="blog - zsh"
          index={6}
          selected={selectedWindow === "blog"}
          hidden={hidden}
          className={`col-span-2 lg:col-span-4 order-8 row-start-4 lg:row-start-3 overflow-hidden ${
            hidden ? "lg:hidden" : ""
          }`}
          onSelect={() => setSelectedWindow("blog")}
          onExpand={() => openWindow("blog")}
        >
          <BlogWindow {...pathProps} paused={hidden} />
        </Window>

        {/* timer */}
        {isTimerOpen && (
          <Window
            title="pomodoro timer - zsh"
            index={0}
            selected={selectedWindow === "timer"}
            hidden={hidden}
            className="col-span-2 lg:col-span-1 order-6 lg:row-start-1 lg:col-start-4"
            bodyClassName="px-4 py-4 flex flex-col items-center"
            onSelect={() => setSelectedWindow("timer")}
            onClose={() => setIsTimerOpen(false)}
            onExpand={() => openWindow("timer")}
          >
            <p className="text-xs text-[var(--muted)]">{timerLabel}</p>
            <p className="text-4xl font-bold tabular-nums tracking-tight mt-1">{clock}</p>
            <div className="w-full max-w-[12rem] h-1 rounded-full bg-[var(--track)] mt-3 overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] rounded-full transition-[width] duration-1000 ease-linear"
                style={{ width: `${timerProgress * 100}%` }}
              />
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 mt-4">{timerButtons(false)}</div>
          </Window>
        )}

        {/* expanded window */}
        {expandWindow && (
          <div className="fixed inset-x-2 top-3 bottom-[4.75rem] lg:absolute lg:inset-1.5 z-20 flex">
            {expandWindow === "me" && (
              <Window
                title="me - zsh"
                expanded
                solid
                stickyBar
                selected
                windowRef={meWindowRef}
                tabIndex={-1}
                className={`${expandedClass} focus:outline-none`}
                onClose={closeExpanded}
                onMinimize={closeExpanded}
              >
                <div className="max-w-5xl mx-auto px-4 lg:px-8 py-6 lg:py-10 grid gap-8 lg:gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] items-start">
                  <aside className="lg:sticky lg:top-16">
                    <img
                      src="/heidy.jpg"
                      alt="Heidy (Nayeli) Naranjo"
                      width={400}
                      height={400}
                      className="fade-img w-full max-w-xs lg:max-w-none mx-auto aspect-square rounded-xl object-cover border border-[var(--line)]"
                    />
                    <h2 className="mt-4 text-xl font-bold leading-tight">Heidy (Nayeli) Naranjo</h2>
                    <a
                      href="mailto:heidynayeli8@gmail.com"
                      className="block mt-1 mb-3 text-sm hover:text-[var(--accent)] transition-colors"
                    >
                      heidynayeli8@gmail.com
                    </a>
                    {details}
                  </aside>
                  <div className="flex flex-col gap-4 text-sm lg:text-[0.95rem] leading-relaxed">
                    <p>hello! welcome to my portfolio, i hope you like it.</p>
                    <p>
                      i didn’t grow up coding. i got my first computer at sixteen, and my interest
                      in computer science really took off during the IB program, when i started
                      noticing how fast AI tools were evolving. curiosity pushed me to take computer
                      science seriously, even before fully knowing what that meant.
                    </p>
                    <p>
                      once i got to brandeis, i fell in love with building things that actually help
                      people. from working on student-facing apps like{" "}
                      <button type="button" className="text-link" onClick={() => goTo("projects/branda")}>
                        branda
                      </button>
                      , to building full-stack platforms at{" "}
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => goTo("projects/repair-triage")}
                      >
                        hackathons
                      </button>{" "}
                      and consulting projects through tamid, coding became
                      both a creative outlet and a way to make impact.
                    </p>
                    <p>
                      i’m currently a computer science and business student at brandeis university,
                      maintaining a 4.0 gpa. i’ve worked as a software developer and consulting leader
                      in{" "}
                      <a
                        href="https://tamidgroup.org/"
                        className="text-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        TAMID
                      </a>
                      , led technical workshops for 200+ students through{" "}
                      <a
                        href="https://www.instagram.com/gwc_brandeis/"
                        className="text-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Girls Who Code
                      </a>
                      , and explored ai and machine learning through programs like ai4all and
                      applied projects.
                    </p>
                    <p>
                      around campus, i’m the founder, president and CTO of{" "}
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => goTo("experience/colorstack")}
                      >
                        colorstack at brandeis
                      </button>
                      . i also
                      work at the IT help desk, serve as an ISSO ambassador, and train jiu-jitsu.
                    </p>
                    <p>
                      outside of school, i love traveling: 13 countries so far and counting! i also love
                      boba and matcha so much, and trying yummy food around boston. you’ll find me
                      teaching, mentoring, working out, listening to music, and building ideas late at
                      night just to see if they work.
                    </p>
                    <ul className="grid grid-cols-2 gap-3">
                      {TRAVEL_PHOTOS.map((photo, index) => (
                        <li key={photo.src}>
                          <button
                            type="button"
                            aria-label={`View photo: ${photo.caption}`}
                            className="group block w-full overflow-hidden rounded-md border border-[var(--line)] hover:border-[var(--line-strong)] transition-colors"
                            onClick={() =>
                              setLightbox({ photos: TRAVEL_PHOTOS, index, noun: "photo" })
                            }
                          >
                            <img
                              src={photo.thumb}
                              alt={photo.alt}
                              loading="lazy"
                              className="fade-img w-full aspect-[3/4] object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </button>
                          <p className="mt-1 text-center text-xs text-[var(--muted)]">{photo.caption}</p>
                        </li>
                      ))}
                    </ul>
                    <p>
                      right now, i’m focused on sharpening my software engineering skills, learning
                      more about ai systems, and getting ready to join{" "}
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => goTo("experience/capital-one")}
                      >
                        capital one
                      </button>{" "}
                      in summer 2027.
                    </p>
                    <p>
                      if you want to chat about any of these things, or about job opportunities, i’d
                      love to connect.{" "}
                      <a href="mailto:heidynayeli8@gmail.com" className="text-link">
                        hit me up
                      </a>
                      !
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <button
                        type="button"
                        className="chip px-2.5 py-1"
                        onClick={() => setIsResumeOpen(true)}
                      >
                        view resume
                      </button>
                      <a className="chip px-2.5 py-1" href="mailto:heidynayeli8@gmail.com">
                        email me
                      </a>
                      {["projects", "experience", "blog"].map((r) => (
                        <button
                          key={r}
                          type="button"
                          className="chip px-2.5 py-1"
                          onClick={() => goTo(r)}
                        >
                          {r}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="row-link w-auto ml-auto text-[var(--muted)]"
                        onClick={closeExpanded}
                      >
                        <span className="label">back to main page</span>
                      </button>
                    </div>
                    <p
                      aria-hidden
                      className="ascii-reveal mx-auto mt-6 text-[3.2px] sm:text-[4px] leading-[1.15] whitespace-pre text-center text-[var(--ink)] opacity-90 select-none"
                    >
                      {selectedAscii}
                    </p>
                  </div>
                </div>
              </Window>
            )}

            {(expandWindow === "experience" || expandWindow === "projects") && (
              <Window
                key={selectExperience || selectProject || expandWindow}
                title={
                  (expandWindow === "experience"
                    ? experiencesData.find((x) => x.title === selectExperience)?.window
                    : projectsData.find((x) => x.title === selectProject)?.window) ??
                  `${expandWindow} - zsh`
                }
                expanded
                solid
                stickyBar
                selected
                className={expandedClass}
                onClose={closeExpanded}
                onMinimize={closeExpanded}
              >
                {(expandWindow === "experience" ? selectExperience : selectProject)
                  ? renderDetail(expandWindow)
                  : renderIndex(expandWindow)}
              </Window>
            )}

            {expandWindow === "blog" && (
              <Window
                key={openSlug || "blog"}
                title="blog - zsh"
                expanded
                solid
                stickyBar
                selected
                className={expandedClass}
                onClose={closeExpanded}
                onMinimize={closeExpanded}
              >
                {openSlug ? (
                  <BlogPost
                    index={blogIndex}
                    onOpen={openPost}
                    onBack={() => setOpenSlug("")}
                    onGo={goTo}
                  />
                ) : (
                  <BlogList {...pathProps} onNext={() => goTo("me")} />
                )}
              </Window>
            )}

            {expandWindow === "music" && (
              <Window
                title="music - zsh"
                expanded
                solid
                stickyBar
                selected
                className={expandedClass}
                bodyClassName="py-4"
                onClose={closeExpanded}
                onMinimize={closeExpanded}
              >
                <MusicPanel nowPlaying={nowPlaying} topTracks={topTracks} expanded />
                <div className="max-w-2xl mx-auto px-4">
                  <Related route="music" onGo={goTo} />
                </div>
              </Window>
            )}

            {expandWindow === "leetcode" && (
              <Window
                title="leetcode - zsh"
                expanded
                solid
                stickyBar
                selected
                className={expandedClass}
                bodyClassName="py-4"
                onClose={closeExpanded}
                onMinimize={closeExpanded}
              >
                <LeetCodePanel data={leetCode} isDark={isDark} expanded />
                <div className="max-w-2xl mx-auto px-4">
                  <Related route="leetcode" onGo={goTo} />
                </div>
              </Window>
            )}

            {expandWindow === "cli" && (
              <Window
                title="naye-code - zsh"
                expanded
                solid
                selected
                className="w-full h-full flex flex-col overflow-hidden"
                bodyClassName="flex-1 min-h-0"
                onClose={closeExpanded}
                onMinimize={closeExpanded}
              >
                <Terminal chat={chat} onGo={goTo} focused={!overlayOpen} expanded />
              </Window>
            )}

            {expandWindow === "timer" && isTimerOpen && (
              <Window
                title="pomodoro timer - zsh"
                expanded
                solid
                selected
                className={`${expandedClass} flex flex-col`}
                bodyClassName="flex-1 flex flex-col items-center justify-center p-8"
                onClose={() => setExpandWindow("")}
                onMinimize={() => setExpandWindow("")}
              >
                <p className="text-sm text-[var(--muted)]">{timerLabel}</p>
                <p className="text-6xl lg:text-7xl font-bold tabular-nums tracking-tight mt-2">
                  {clock}
                </p>
                <div className="w-full max-w-xs h-1 rounded-full bg-[var(--track)] mt-5 overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] rounded-full transition-[width] duration-1000 ease-linear"
                    style={{ width: `${timerProgress * 100}%` }}
                  />
                </div>
                <p className="text-xs text-[var(--muted)] mt-3">
                  pomodoros completed: {pomodoroCount}/4
                </p>
                <div className="flex flex-wrap justify-center gap-2 mt-8">{timerButtons(true)}</div>
                <p className="text-sm text-[var(--muted)] mt-10 mb-3">custom timer (minutes)</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {CUSTOM_TIMES.map((minutes, index) => (
                    <button
                      key={minutes}
                      type="button"
                      onClick={() => setCustomTimer(minutes)}
                      data-active={
                        customMinutes === minutes || selectedExpandedTimerButton === index + 3
                      }
                      className={`chip px-3 py-1.5 text-sm tabular-nums ${
                        customMinutes === minutes ? "font-bold text-[var(--accent)]" : ""
                      }`}
                    >
                      {minutes}m
                    </button>
                  ))}
                </div>
              </Window>
            )}
          </div>
        )}
      </main>

      {/* resume */}
      {isResumeOpen && (
        <div
          className="scrim fixed inset-0 z-30 flex items-center justify-center p-2 pb-20 lg:p-8"
          onClick={(e) => e.target === e.currentTarget && setIsResumeOpen(false)}
        >
          <Window
            title="Heidy_Naranjo_resume.pdf"
            expanded
            solid
            selected
            className="w-full lg:w-[min(56rem,60vw)] h-[78dvh] flex flex-col"
            bodyClassName="flex-1 flex flex-col min-h-0 p-3 gap-2"
            onClose={() => setIsResumeOpen(false)}
            onMinimize={() => setIsResumeOpen(false)}
          >
            <div className="flex items-center gap-3 text-xs">
              <a
                href="/heidynaranjo_resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                open in new tab
              </a>
              <a href="/heidynaranjo_resume.pdf" download className="text-link">
                download
              </a>
            </div>
            <iframe
              src="/heidynaranjo_resume.pdf#view=FitH&zoom=page-fit"
              className="w-full flex-1 rounded-lg border border-[var(--line)] bg-white"
              title="Heidy (Nayeli) Naranjo resume"
            />
          </Window>
        </div>
      )}

      {/* media player */}
      {isMediaPlayerOpen && (
        <div
          className="scrim fixed inset-0 z-30 flex items-center justify-center p-2 pb-20 lg:p-8"
          onClick={(e) => e.target === e.currentTarget && setIsMediaPlayerOpen(false)}
        >
          <Window
            title={`${videos[currentVideoIndex].title} - media player`}
            expanded
            solid
            selected
            className="w-full max-w-5xl flex flex-col"
            bodyClassName="p-3"
            onClose={() => setIsMediaPlayerOpen(false)}
            onMinimize={() => setIsMediaPlayerOpen(false)}
          >
            <div className="aspect-video w-full max-h-[65dvh]">
              <iframe
                key={videos[currentVideoIndex].id}
                src={videos[currentVideoIndex].embedUrl}
                className="w-full h-full rounded-lg border border-[var(--line)] bg-black"
                title={videos[currentVideoIndex].title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="flex items-center justify-between gap-3 mt-3 text-sm">
              <button
                type="button"
                className="chip px-3 py-1"
                onClick={() =>
                  setCurrentVideoIndex((p) => (p - 1 + videos.length) % videos.length)
                }
              >
                ← previous
              </button>
              <div className="flex gap-1.5" role="tablist" aria-label="Videos">
                {videos.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    role="tab"
                    aria-selected={i === currentVideoIndex}
                    aria-label={v.title}
                    onClick={() => setCurrentVideoIndex(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentVideoIndex ? "w-6 bg-[var(--accent)]" : "w-1.5 bg-[var(--faint)]"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                className="chip px-3 py-1"
                onClick={() => setCurrentVideoIndex((p) => (p + 1) % videos.length)}
              >
                next →
              </button>
            </div>
          </Window>
        </div>
      )}

      {/* photo viewer */}
      {lightbox && (
        <div
          className="scrim fixed inset-0 z-40 flex items-center justify-center p-2 pb-20 lg:p-8"
          onClick={(e) => e.target === e.currentTarget && setLightbox(null)}
        >
          <Window
            title={`${lightbox.noun} ${lightbox.index + 1} of ${lightbox.photos.length}`}
            expanded
            solid
            selected
            className="w-full max-w-4xl flex flex-col"
            bodyClassName="p-3"
            onClose={() => setLightbox(null)}
            onMinimize={() => setLightbox(null)}
          >
            <figure>
              <img
                key={lightbox.photos[lightbox.index].src}
                src={lightbox.photos[lightbox.index].src}
                alt={lightbox.photos[lightbox.index].alt}
                className="fade-img w-full max-h-[68dvh] object-contain rounded-lg bg-black"
              />
              <figcaption className="mt-3 flex items-center justify-between gap-3 text-sm">
                <button
                  type="button"
                  className="chip px-2 py-0.5 shrink-0"
                  aria-label="Previous photo"
                  onClick={() =>
                    setLightbox({
                      ...lightbox,
                      index: (lightbox.index - 1 + lightbox.photos.length) % lightbox.photos.length,
                    })
                  }
                >
                  ←
                </button>
                <span className="text-center text-[var(--muted)]">
                  {lightbox.photos[lightbox.index].caption}
                </span>
                <button
                  type="button"
                  className="chip px-2 py-0.5 shrink-0"
                  aria-label="Next photo"
                  onClick={() =>
                    setLightbox({
                      ...lightbox,
                      index: (lightbox.index + 1) % lightbox.photos.length,
                    })
                  }
                >
                  →
                </button>
              </figcaption>
            </figure>
          </Window>
        </div>
      )}

      <Taskbar theme={theme} />
    </div>
  );
};

export default App;
