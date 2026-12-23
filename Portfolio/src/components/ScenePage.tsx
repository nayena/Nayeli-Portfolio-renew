import type { ReactNode } from "react";
import Porthole from "./Porthole";
import type { SceneName } from "./portholeScenes";

interface Props {
  title: string;
  scene: SceneName;
  label: string;
  /** Where the link under the window leads. */
  next: { text: string; onClick: () => void };
  children: ReactNode;
}

/** Index pages: a scene on the left, the list on the right. */
export default function ScenePage({ title, scene, label, next, children }: Props) {
  return (
    <div className="scene-page">
      <div className="scene-side">
        <Porthole scene={scene} label={label} />
        <button type="button" className="row-link scene-next" onClick={next.onClick}>
          <span className="label">{next.text}</span>
        </button>
      </div>
      <div className="min-w-0">
        <h2 className="pixel text-5xl lg:text-6xl leading-none pb-5 border-b border-[var(--line)]">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
