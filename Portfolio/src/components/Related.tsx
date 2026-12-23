import { labelOf, relatedTo } from "../data/routes";

interface Props {
  route: string;
  onGo: (route: string) => void;
  /** Opens the chat with a question about this page ready to send. */
  onAsk?: () => void;
}

/** Doors from one page to the others. */
export default function Related({ route, onGo, onAsk }: Props) {
  const routes = relatedTo(route);
  if (!routes.length && !onAsk) return null;
  return (
    <nav aria-label="Related pages" className="mt-8">
      <h3 className="text-xs text-[var(--muted)]">where to next</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {routes.map((r) => (
          <button
            key={r}
            type="button"
            className="chip px-2.5 py-1 text-sm text-left"
            onClick={() => onGo(r)}
          >
            {labelOf(r)}
          </button>
        ))}
        {onAsk && (
          <button type="button" className="chip px-2.5 py-1 text-sm" onClick={onAsk}>
            ask me about this
          </button>
        )}
      </div>
    </nav>
  );
}
