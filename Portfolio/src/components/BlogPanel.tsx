import { useState } from "react";
import { posts, postDate, type Post } from "../data/posts";
import LanternPath from "./LanternPath";
import Markdown from "./Markdown";
import Related from "./Related";
import ScenePage from "./ScenePage";

interface PathProps {
  index: number;
  read: string[];
  theme: "dark" | "light";
  hops: number;
  paused?: boolean;
  onSelect: (index: number) => void;
  onOpen: (index: number) => void;
  onHop: () => void;
}

const meta = (post: Post) =>
  post.soon ? (post.when ?? "coming soon") : `${postDate(post.date)} · ${post.minutes} min read`;

/** Home window: the path, with the selected post in a dialogue box beside it. */
export function BlogWindow(props: PathProps) {
  const post = posts[props.index];
  if (!post) return <p className="p-4 text-sm text-[var(--muted)]">no posts yet.</p>;
  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_21rem]">
      <LanternPath posts={posts} {...props} />
      <div className="flex flex-col px-4 py-3 border-t lg:border-t-0 lg:border-l border-[var(--line)] min-h-[9.5rem]">
        <div key={post.slug} className="msg-in">
          <p className="pixel text-lg leading-tight text-[var(--ink)]">{post.title}</p>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{post.summary}</p>
        </div>
        <div className="mt-auto pt-3 flex items-center justify-between gap-3">
          <button
            type="button"
            className="chip px-2.5 py-1 text-sm"
            onClick={(e) => {
              e.stopPropagation();
              props.onOpen(props.index);
            }}
          >
            {post.soon ? "take a peek" : "read post"}
          </button>
          <span className="text-xs text-[var(--muted)] tabular-nums">{meta(post)}</span>
        </div>
      </div>
    </div>
  );
}

/** Expanded, no post chosen: the lantern hill beside every post. */
export function BlogList(props: PathProps & { onNext: () => void }) {
  return (
    <ScenePage
      title="blog"
      scene="lanterns"
      label="A teahouse on a hill at night under strings of red lanterns, drawn in colored characters"
      next={{ text: "next up: a bit about me →", onClick: props.onNext }}
    >
      <ul className="pt-3 space-y-1">
        {posts.map((post, i) => (
          <li key={post.slug}>
            <button
              type="button"
              className="save-slot"
              data-active={i === props.index}
              onMouseEnter={() => props.onSelect(i)}
              onFocus={() => props.onSelect(i)}
              onClick={() => props.onOpen(i)}
            >
              <i data-lit={props.read.includes(post.slug)} aria-hidden />
              <span className="min-w-0">
                <span className="pixel block text-xl leading-tight">{post.title}</span>
                <span className="block mt-1 text-xs text-[var(--warm)]">
                  {meta(post)}
                  {props.read.includes(post.slug) && " · read"}
                </span>
                <span className="block mt-1 text-sm leading-relaxed text-[var(--muted)]">
                  {post.summary}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </ScenePage>
  );
}

interface PostProps {
  index: number;
  onOpen: (index: number) => void;
  onBack: () => void;
  onGo: (route: string) => void;
}

export function BlogPost({ index, onOpen, onBack, onGo }: PostProps) {
  const [copied, setCopied] = useState(false);
  const post = posts[index];
  if (!post) return <p className="p-4">not found.</p>;
  const n = posts.length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <article className="msg-in max-w-2xl mx-auto px-4 py-6 lg:py-10">
      <p className="text-xs text-[var(--muted)]">{meta(post)}</p>
      <h2 className="pixel mt-2 text-3xl lg:text-4xl leading-[1.1] text-balance">{post.title}</h2>
      <Markdown source={post.body} />
      <Related route={`blog/${post.slug}`} onGo={onGo} />
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="chip px-2.5 py-1 text-sm" onClick={copy} aria-live="polite">
          {copied ? "link copied" : "copy link"}
        </button>
      </div>
      <div className="mt-8 flex items-center justify-between gap-4 text-sm border-t border-[var(--line)] pt-4">
        <button type="button" className="row-link w-auto text-[var(--muted)]" onClick={onBack}>
          <span className="label">back to all posts</span>
        </button>
        {n > 1 && (
          <div className="flex gap-2 shrink-0">
            {[
              { to: (index - 1 + n) % n, arrow: "←", label: "Previous" },
              { to: (index + 1) % n, arrow: "→", label: "Next" },
            ].map(({ to, arrow, label }) => (
              <button
                key={label}
                type="button"
                className="chip px-2 py-0.5"
                aria-label={`${label}: ${posts[to].title}`}
                onClick={() => onOpen(to)}
              >
                {arrow}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
