import { useCallback, useEffect, useRef, useState } from "react";

export type ChatLine = {
  id: number;
  /** "system" lines are local output (help, errors) and never sent to the API. */
  role: "user" | "assistant" | "system";
  content: string;
};

export const COMMANDS = [
  "about",
  "experience",
  "projects",
  "skills",
  "goals",
  "funfact",
  "contact",
] as const;

const HELP_TEXT = `available commands:
${COMMANDS.map((c) => `  - ${c}`).join("\n")}
  - blog
  - open <page>, like "open march madness"
  - clear

or just ask me anything.`;

const REQUEST_TIMEOUT_MS = 30_000;
const CONTEXT_TURNS = 16;

let nextId = 1;
const line = (role: ChatLine["role"], content: string): ChatLine => ({
  id: nextId++,
  role,
  content,
});

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

async function requestAnswer(
  history: ChatLine[],
  signal: AbortSignal
): Promise<string> {
  const messages = history
    .filter((m) => m.role !== "system")
    .slice(-CONTEXT_TURNS)
    .map(({ role, content }) => ({ role, content }));

  let res: Response;
  try {
    res = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      throw new Error("that took too long on my end. try again?");
    }
    throw new Error("i can't reach the server right now. check your connection?");
  }

  // Vercel timeouts and missing routes return HTML, not JSON.
  let data: { answer?: string } = {};
  try {
    data = await res.json();
  } catch {
    /* fall through to the generic message */
  }

  if (!res.ok || !data.answer) {
    throw new Error(
      data.answer ||
        (res.status === 404
          ? "my chat backend isn't running here. try the live site?"
          : "something went wrong. try again in a moment.")
    );
  }
  return data.answer;
}

export function useChat() {
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [typing, setTyping] = useState(false);

  const linesRef = useRef(lines);
  useEffect(() => {
    linesRef.current = lines;
  }, [lines]);
  const busyRef = useRef(false);
  const skipRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  // command history for ↑ / ↓
  const sentRef = useRef<string[]>([]);
  const cursorRef = useRef(-1);

  useEffect(() => () => abortRef.current?.abort(), []);

  /** Types the answer out word by word, keeping line breaks. */
  const typeOut = useCallback(async (id: number, text: string) => {
    const parts = text.split(/(\s+)/);
    // long answers type faster so nobody waits 20 seconds
    const pace = Math.max(0.35, Math.min(1, 90 / parts.length));
    let shown = "";
    skipRef.current = false;
    setTyping(true);

    for (const part of parts) {
      if (skipRef.current || prefersReducedMotion()) {
        shown = text;
        break;
      }
      shown += part;
      const current = shown;
      setLines((prev) =>
        prev.map((l) => (l.id === id ? { ...l, content: current } : l))
      );
      if (!part.trim()) continue;
      let delay = 22 + Math.random() * 22;
      if (/[.!?]$/.test(part)) delay += 180;
      else if (/[,;:]$/.test(part)) delay += 80;
      await wait(delay * pace);
    }

    setLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, content: text } : l))
    );
    setTyping(false);
  }, []);

  const send = useCallback(
    async (input: string) => {
      const q = input.trim();
      if (!q) return;

      // a second Enter while an answer is typing just finishes it
      if (busyRef.current) {
        skipRef.current = true;
        return;
      }

      sentRef.current = [q, ...sentRef.current.filter((s) => s !== q)].slice(
        0,
        30
      );
      cursorRef.current = -1;
      setDraft("");

      const cmd = q.toLowerCase();
      if (cmd === "clear" || cmd === "cls") {
        setLines([]);
        return;
      }
      if (cmd === "help" || cmd === "commands" || cmd === "ls") {
        setLines((prev) => [...prev, line("user", q), line("system", HELP_TEXT)]);
        return;
      }

      const question = line("user", q);
      const history = [...linesRef.current, question];
      setLines(history);

      busyRef.current = true;
      setPending(true);
      const controller = new AbortController();
      abortRef.current = controller;
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const answer = await requestAnswer(history, controller.signal);
        const reply = line("assistant", "");
        setLines((prev) => [...prev, reply]);
        setPending(false);
        await typeOut(reply.id, answer);
      } catch (err) {
        setLines((prev) => [
          ...prev,
          line("system", (err as Error).message),
        ]);
      } finally {
        clearTimeout(timer);
        setPending(false);
        busyRef.current = false;
      }
    },
    [typeOut]
  );

  /** ↑ / ↓ walks back through what you've typed, like a shell. */
  const recall = useCallback((dir: -1 | 1) => {
    const list = sentRef.current;
    if (!list.length) return;
    const next = Math.max(-1, Math.min(list.length - 1, cursorRef.current - dir));
    cursorRef.current = next;
    setDraft(next === -1 ? "" : list[next]);
  }, []);

  const skip = useCallback(() => {
    skipRef.current = true;
  }, []);

  return {
    lines,
    draft,
    setDraft,
    pending,
    typing,
    busy: pending || typing,
    send,
    recall,
    skip,
  };
}

export type Chat = ReturnType<typeof useChat>;
