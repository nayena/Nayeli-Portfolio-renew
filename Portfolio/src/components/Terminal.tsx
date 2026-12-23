import { useEffect, useRef } from "react";
import AnimatedEllipsis from "./AnimatedEllipsis";
import { COMMANDS, type Chat } from "../hooks/useChat";
import { labelOf, routeFromCommand, routesIn } from "../data/routes";

interface TerminalProps {
  chat: Chat;
  /** When true, the input takes keyboard focus. */
  focused: boolean;
  /** Opens another section of the site. */
  onGo: (route: string) => void;
  expanded?: boolean;
}

const QUICK = COMMANDS.filter((c) =>
  ["about", "projects", "experience", "skills", "contact"].includes(c)
);

const QUESTIONS = [
  "what did you build at jpmorgan?",
  "how did the march madness model work?",
  "what are you up to at brandeis?",
  "what was jane street like?",
];

export default function Terminal({ chat, focused, onGo, expanded = false }: TerminalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { lines, draft, setDraft, pending, busy, send, recall, skip } = chat;

  useEffect(() => {
    if (focused) inputRef.current?.focus({ preventScroll: true });
  }, [focused]);

  // keep the newest line in view while answers type out
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, pending]);

  const last = lines[lines.length - 1];
  const asked = [...lines].reverse().find((l) => l.role === "user");
  const doors =
    !busy && asked && last && last !== asked ? routesIn(asked.content, last.content) : [];

  /** Commands like "open branda" move around the site; the rest goes to chat. */
  const submit = (text: string) => {
    const route = routeFromCommand(text);
    if (!route) return send(text);
    setDraft("");
    onGo(route);
  };

  return (
    <div
      ref={scrollRef}
      className={`text-sm leading-relaxed overflow-y-auto px-4 py-3 ${
        expanded ? "h-full max-w-3xl w-full mx-auto" : "h-full"
      }`}
      onClick={() => {
        if (window.getSelection()?.toString()) return; // let people copy text
        inputRef.current?.focus({ preventScroll: true });
      }}
    >
      <p className="text-[var(--faint)] text-xs">
        last login: {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }).toLowerCase()} on ttys001
      </p>

      {lines.length === 0 && (
        <div className="msg-in mt-3 space-y-3">
          <p className="text-[var(--muted)]">
            hi, i'm nayeli. ask me anything about my work, or try a command:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK.map((c) => (
              <button
                key={c}
                type="button"
                data-cmd={c}
                className="chip px-2 py-0.5 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  send(c);
                }}
              >
                {c}
              </button>
            ))}
            <button
              type="button"
              className="chip px-2 py-0.5 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                onGo("blog");
              }}
            >
              blog
            </button>
          </div>
          <div className="pt-2">
            <p className="text-[var(--muted)]">or ask something like:</p>
            <ul className="mt-2 space-y-1.5">
              {QUESTIONS.map((q) => (
                <li key={q}>
                  <button
                    type="button"
                    className="row-link"
                    onClick={(e) => {
                      e.stopPropagation();
                      send(q);
                    }}
                  >
                    <span className="label">{q}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mt-2 space-y-2" aria-live="polite">
        {lines.map((l) =>
          l.role === "user" ? (
            <p key={l.id} className="msg-in flex gap-2 pt-1">
              <span className="text-[var(--accent)]" aria-hidden>
                ❯
              </span>
              <span className="break-words min-w-0">{l.content}</span>
            </p>
          ) : (
            <p
              key={l.id}
              className={`whitespace-pre-wrap break-words ${
                l.role === "system" ? "text-[var(--muted)]" : ""
              }`}
            >
              {l.content}
              {l === last && chat.typing && <span className="cursor" aria-hidden />}
            </p>
          )
        )}
        {pending && (
          <p className="text-[var(--muted)]">
            hmm
            <AnimatedEllipsis />
          </p>
        )}
        {doors.length > 0 && (
          <div className="msg-in flex flex-wrap gap-1.5 pt-1">
            {doors.map((route) => (
              <button
                key={route}
                type="button"
                className="chip px-2 py-0.5 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  onGo(route);
                }}
              >
                open {labelOf(route)}
              </button>
            ))}
          </div>
        )}
      </div>

      <label className="flex items-center gap-2 pt-2 pb-1">
        <span className="text-[var(--accent)]" aria-hidden>
          ❯
        </span>
        <span className="sr-only">Ask Nayeli a question</span>
        <input
          ref={inputRef}
          type="text"
          value={draft}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="send"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (busy) skip();
              else submit(draft);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              recall(-1);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              recall(1);
            }
          }}
          className="flex-1 min-w-0 bg-transparent border-none text-[var(--ink)] placeholder:text-[var(--faint)] focus:outline-none focus-visible:outline-none"
          placeholder={
            busy
              ? "press enter to skip ahead"
              : lines.length
              ? "ask a follow-up"
              : expanded
              ? "ask me anything about myself!"
              : "ask me anything!"
          }
        />
      </label>
    </div>
  );
}
