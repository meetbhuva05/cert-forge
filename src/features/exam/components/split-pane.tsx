"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";

const MIN = 30;
const MAX = 65;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));

interface Props {
  left: ReactNode;
  right: ReactNode;
  /** Which panel is shown below the desktop breakpoint. */
  active: "left" | "right";
  leftLabel: string;
  rightLabel: string;
  rightRef?: React.Ref<HTMLElement>;
  leftRef?: React.Ref<HTMLElement>;
  /** Show only the right panel, for questions with nothing to put beside them. */
  single?: boolean;
}

export function SplitPane({ left, right, active, leftLabel, rightLabel, leftRef, rightRef, single }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(46);

  const drag = (event: React.PointerEvent) => {
    if (!(event.buttons & 1) || !container.current) return;
    const box = container.current.getBoundingClientRect();
    setWidth(clamp(((event.clientX - box.left) / box.width) * 100));
  };
  const keys = (event: React.KeyboardEvent) => {
    const next = { ArrowLeft: width - 3, ArrowRight: width + 3, Home: MIN, End: MAX }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    setWidth(clamp(next));
  };

  if (single)
    return (
      <div className="flex min-h-0 flex-1">
        <section
          ref={rightRef}
          aria-label={rightLabel}
          tabIndex={0}
          className="min-h-0 w-full overflow-y-auto bg-surface p-5 sm:p-6 [&>*]:mx-auto"
        >
          {right}
        </section>
      </div>
    );

  return (
    <div ref={container} className="flex min-h-0 flex-1" style={{ "--left": `${width}%` } as CSSProperties}>
      <section
        ref={leftRef}
        aria-label={leftLabel}
        tabIndex={0}
        className={`min-h-0 overflow-y-auto p-5 sm:p-6 lg:block lg:w-[var(--left)] lg:shrink-0 ${active === "left" ? "w-full" : "hidden"}`}
      >
        {left}
      </section>
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="Resize panels"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={Math.round(width)}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={drag}
        onKeyDown={keys}
        className="hidden w-2 shrink-0 cursor-col-resize touch-none border-x border-line bg-subtle hover:bg-accent-soft lg:block"
      />
      <section
        ref={rightRef}
        aria-label={rightLabel}
        className={`min-h-0 min-w-0 flex-1 overflow-y-auto bg-surface p-5 sm:p-6 lg:block ${active === "right" ? "" : "hidden"}`}
      >
        {right}
      </section>
    </div>
  );
}
