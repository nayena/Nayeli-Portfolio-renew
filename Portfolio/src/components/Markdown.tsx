import type { ReactNode } from "react";

/** Inline: **bold**, *italic*, `code` and [links](url). */
function inline(text: string): ReactNode[] {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g)
    .map((part, i) => {
      if (/^\*\*.+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (/^\*.+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
      if (/^`.+`$/.test(part)) return <code key={i}>{part.slice(1, -1)}</code>;
      const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (link)
        return (
          <a key={i} href={link[2]} className="text-link" target="_blank" rel="noopener noreferrer">
            {link[1]}
          </a>
        );
      return part;
    });
}

/** The small slice of Markdown the blog needs. Renders React nodes, never raw HTML. */
export default function Markdown({ source }: { source: string }) {
  // keep fenced code whole, then split everything else on blank lines
  const blocks = source
    .split(/(^```[^\n]*\n[\s\S]*?^```$)/m)
    .flatMap((s) => (s.startsWith("```") ? [s] : s.split(/\n\s*\n/)))
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="prose">
      {blocks.map((block, i) => {
        if (block.startsWith("```"))
          return (
            <pre key={i}>
              <code>{block.replace(/^```[^\n]*\n/, "").replace(/\n?```$/, "")}</code>
            </pre>
          );
        const heading = block.match(/^#{2,3}\s+(.+)$/);
        if (heading) return <h3 key={i}>{inline(heading[1])}</h3>;
        const rows = block.split("\n");
        // images on neighbouring lines sit side by side
        const images = rows.map((r) => r.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/));
        if (images.every((m) => m !== null))
          return (
            <div key={i} className="prose-images" data-pair={images.length > 1 || undefined}>
              {images.map((m) => (
                <img key={m[2]} src={m[2]} alt={m[1]} loading="lazy" />
              ))}
            </div>
          );
        if (rows.every((r) => /^[-*]\s+/.test(r)))
          return (
            <ul key={i}>
              {rows.map((r, j) => (
                <li key={j}>{inline(r.replace(/^[-*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        if (rows.every((r) => /^\d+\.\s+/.test(r)))
          return (
            <ol key={i}>
              {rows.map((r, j) => (
                <li key={j}>{inline(r.replace(/^\d+\.\s+/, ""))}</li>
              ))}
            </ol>
          );
        if (rows.every((r) => /^>\s?/.test(r)))
          return (
            <blockquote key={i}>
              {inline(rows.map((r) => r.replace(/^>\s?/, "")).join(" "))}
            </blockquote>
          );
        return <p key={i}>{inline(rows.join(" "))}</p>;
      })}
    </div>
  );
}
