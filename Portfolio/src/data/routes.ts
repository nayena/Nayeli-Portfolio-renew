import { experiencesData, projectsData } from "./info";
import { posts } from "./posts";

/**
 * Every section and entry has a route, used as the URL hash:
 * "projects", "projects/march-madness", "blog/some-post", "chat"...
 */
export type Section = "me" | "experience" | "projects" | "blog" | "music" | "leetcode" | "cli";
export type Target = { section: Section; index: number };

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const SECTIONS: Record<string, { section: Section; label: string }> = {
  me: { section: "me", label: "about me" },
  experience: { section: "experience", label: "all experience" },
  projects: { section: "projects", label: "all projects" },
  blog: { section: "blog", label: "blog" },
  music: { section: "music", label: "what i'm playing" },
  leetcode: { section: "leetcode", label: "my leetcode" },
  chat: { section: "cli", label: "chat" },
};

const ENTRIES: { route: string; section: Section; index: number; label: string }[] = [
  ...projectsData.map((p, index) => ({
    route: `projects/${slugify(p.window)}`,
    section: "projects" as const,
    index,
    label: p.window,
  })),
  ...experiencesData.map((x, index) => ({
    route: `experience/${slugify(x.window)}`,
    section: "experience" as const,
    index,
    label: x.window,
  })),
  ...posts.map((p, index) => ({
    route: `blog/${p.slug}`,
    section: "blog" as const,
    index,
    label: p.title,
  })),
];

/** index is -1 for a whole section. null when nothing lives at the route. */
export function resolve(route: string): Target | null {
  if (SECTIONS[route]) return { section: SECTIONS[route].section, index: -1 };
  const entry = ENTRIES.find((e) => e.route === route);
  return entry ? { section: entry.section, index: entry.index } : null;
}

export function routeOf(section: string, index = -1): string {
  if (section === "cli") return "chat";
  if (index < 0) return SECTIONS[section] ? section : "";
  return ENTRIES.find((e) => e.section === section && e.index === index)?.route ?? "";
}

export function labelOf(route: string): string {
  if (SECTIONS[route]) return SECTIONS[route].label;
  const entry = ENTRIES.find((e) => e.route === route);
  if (!entry) return route;
  return entry.section === "blog" ? `read: ${entry.label}` : entry.label;
}

/** Hand-made links between pages. They work in both directions. */
const LINKS: [string, string][] = [
  ["experience/jpmorgan-chase", "projects/open-path"],
  ["experience/capital-one", "experience/jpmorgan-chase"],
  ["experience/colorstack", "experience/girls-who-code"],
  ["experience/colorstack", "projects/branda"],
  ["experience/colorstack", "me"],
  ["experience/tamid", "experience/tamid-global"],
  ["experience/girls-who-code", "leetcode"],
  ["experience/amigos", "me"],
  ["projects/march-madness", "projects/repair-triage"],
  ["projects/repair-triage", "projects/open-path"],
  ["projects/open-path", "projects/cashcourse"],
  ["projects/branda", "projects/gompeidoro"],
  ["projects/speech-denoising", "projects/march-madness"],
  ["projects/meta-glasses", "projects/branda"],
  ["projects/meta-glasses", "projects/march-madness"],
  ["blog/jane-street-in-focus", "experience/capital-one"],
  ["blog/jane-street-in-focus", "me"],
  ["blog/coming-soon", "projects"],
  ["blog/coming-soon", "me"],
  ["music", "blog"],
  ["music", "me"],
];

export function relatedTo(route: string): string[] {
  const out: string[] = [];
  // a post and the project it's about always point at each other
  for (const post of posts) {
    if (!post.project) continue;
    const a = `blog/${post.slug}`;
    const b = `projects/${slugify(post.project)}`;
    if (route === a) out.push(b);
    if (route === b) out.push(a);
  }
  for (const [a, b] of LINKS) {
    if (route === a) out.push(b);
    if (route === b) out.push(a);
  }
  return [...new Set(out)].filter((r) => r !== route && resolve(r));
}

/** "open march madness", "cd blog", or a bare "blog" → a route. */
export function routeFromCommand(input: string): string | null {
  const text = input.trim().toLowerCase();
  if (["blog", "music", "leetcode"].includes(text)) return text;
  const name = text.match(/^(?:open|cd|goto|go to)\s+(.+)$/)?.[1];
  if (!name) return null;
  const slug = slugify(name);
  if (!slug) return null;
  if (SECTIONS[slug]) return slug;
  if (slug === "about") return "me";
  return (
    ENTRIES.find((e) => slugify(e.label) === slug)?.route ??
    ENTRIES.find((e) => slug.length > 2 && slugify(e.label).includes(slug))?.route ??
    null
  );
}

/** Pages worth offering after a chat exchange. */
export function routesIn(question: string, answer: string): string[] {
  const asked = question.trim().toLowerCase();
  const out: string[] = [];
  if (asked === "about") out.push("me");
  if (asked === "projects" || asked === "experience") out.push(asked);
  const text = `${question} ${answer}`.toLowerCase();
  for (const e of ENTRIES) {
    if (e.section !== "blog" && text.includes(e.label.toLowerCase())) out.push(e.route);
  }
  if (/\bblog\b/.test(text)) out.push("blog");
  return out.slice(0, 4);
}
