"use client";

import { Clock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatDuration, remainingMs } from "../utils/timer";

/** Recomputes from the absolute deadline on every tick and whenever the tab becomes visible. */
export function Timer({ deadline, onExpire }: { deadline: number; onExpire: () => void }) {
  const [left, setLeft] = useState(() => remainingMs(deadline, Date.now()));
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    let done = false;
    const tick = () => {
      const value = remainingMs(deadline, Date.now());
      setLeft(value);
      if (value === 0 && !done) {
        done = true;
        expire.current();
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [deadline]);

  const low = left <= 5 * 60_000;
  const announcement =
    left === 0
      ? "Time is up."
      : left <= 60_000
        ? "Less than one minute remaining."
        : low
          ? "Less than five minutes remaining."
          : "";
  return (
    <div
      className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-sm font-semibold tabular-nums ${low ? "border-bad bg-bad-soft text-bad" : "border-line"}`}
    >
      <Clock aria-hidden="true" className="size-4" />
      <span role="timer" aria-label="Time remaining">
        {formatDuration(left)}
      </span>
      <span className="sr-only" aria-live="assertive">
        {announcement}
      </span>
    </div>
  );
}
