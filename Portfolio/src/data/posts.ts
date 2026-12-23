/**
 * Blog posts live in src/content/blog as Markdown files. To publish one, add a
 * file: its name becomes the link (#blog/file-name). Front matter fields are
 * title, date (YYYY-MM-DD), summary, and optionally project (a project's
 * `window` name), draft: true, which hides it from the built site, and
 * soon: true for a teaser. Teasers sit at the end of the path, show `when`
 * instead of a date, and their lantern never lights.
 */
export type Post = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  project?: string;
  body: string;
  minutes: number;
  soon: boolean;
  when?: string;
};

const files = import.meta.glob<string>("../content/blog/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function parse(path: string, raw: string): Post & { draft: boolean } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  for (const row of match?.[1].split(/\r?\n/) ?? []) {
    const at = row.indexOf(":");
    if (at > 0) meta[row.slice(0, at).trim()] = row.slice(at + 1).trim();
  }
  const body = (match?.[2] ?? raw).trim();
  const slug = path.split("/").pop()!.replace(/\.md$/, "");
  return {
    slug,
    title: meta.title || slug,
    date: meta.date || "",
    summary: meta.summary || "",
    project: meta.project || undefined,
    draft: meta.draft === "true",
    soon: meta.soon === "true",
    when: meta.when || undefined,
    body,
    minutes: Math.max(1, Math.round(body.split(/\s+/).length / 200)),
  };
}

export const posts: Post[] = Object.entries(files)
  .map(([path, raw]) => parse(path, raw))
  .filter((p) => import.meta.env.DEV || !p.draft)
  .sort((a, b) => Number(a.soon) - Number(b.soon) || b.date.localeCompare(a.date));

/** Parsed as local time so the day never shifts by timezone. */
export const postDate = (date: string) =>
  date
    ? new Date(`${date}T00:00:00`)
        .toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
        .toLowerCase()
    : "";
