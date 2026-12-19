import type { CSSProperties, ReactNode } from "react";

interface WindowProps {
  title: ReactNode;
  children: ReactNode;
  selected?: boolean;
  /** Position in the boot-up stagger. */
  index?: number;
  className?: string;
  bodyClassName?: string;
  /** Expanded (full-size) windows animate open instead of booting in. */
  expanded?: boolean;
  /** Solid background, for windows that float over other windows. */
  solid?: boolean;
  hidden?: boolean;
  stickyBar?: boolean;
  onSelect?: () => void;
  onClose?: () => void;
  onMinimize?: () => void;
  onExpand?: () => void;
  windowRef?: React.Ref<HTMLDivElement>;
  tabIndex?: number;
}

export default function Window({
  title,
  children,
  selected = false,
  index = 0,
  className = "",
  bodyClassName = "",
  expanded = false,
  solid = false,
  hidden = false,
  stickyBar = false,
  onSelect,
  onClose,
  onMinimize,
  onExpand,
  windowRef,
  tabIndex,
}: WindowProps) {
  const label = typeof title === "string" ? title : "window";

  return (
    <div
      ref={windowRef}
      tabIndex={tabIndex}
      role={expanded ? "dialog" : "group"}
      aria-label={label}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      data-selected={selected}
      style={{ "--i": index } as CSSProperties}
      className={`win ${solid ? "win-solid" : ""} ${
        expanded ? "win-open" : ""
      } ${hidden ? "opacity-0 pointer-events-none" : ""} ${className}`}
      onClick={onSelect}
    >
      <div
        className={`win-bar ${stickyBar ? "sticky top-0 z-10" : ""}`}
        data-on={expanded || undefined}
      >
        <span className="title">{title}</span>
        <div className="lights">
          <button
            type="button"
            className="light light-close"
            aria-label={`Close ${label}`}
            onClick={(e) => {
              if (!onClose) return;
              e.stopPropagation();
              onClose();
            }}
          >
            <span aria-hidden>×</span>
          </button>
          <button
            type="button"
            className="light light-min"
            aria-label={`Minimize ${label}`}
            onClick={(e) => {
              if (!onMinimize) return;
              e.stopPropagation();
              onMinimize();
            }}
          >
            <span aria-hidden>–</span>
          </button>
          <button
            type="button"
            className="light light-max"
            aria-label={`Expand ${label}`}
            onClick={(e) => {
              if (!onExpand) return;
              e.stopPropagation();
              onExpand();
            }}
          >
            <span aria-hidden>+</span>
          </button>
        </div>
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}
