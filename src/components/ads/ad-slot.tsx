"use client";

import { useEffect, useRef } from "react";
import { adsConfig, adSlots, type AdPlacement } from "@/config/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

function loadScript() {
  if (document.querySelector("script[data-adsense]")) return;
  const script = document.createElement("script");
  script.async = true;
  script.crossOrigin = "anonymous";
  script.dataset.adsense = "true";
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsConfig.client}`;
  document.head.appendChild(script);
}

/** Renders nothing until AdSense and a slot id are configured. Never used in the exam session. */
export function AdSlot({ placement, className = "" }: { placement: AdPlacement; className?: string }) {
  const slot = adSlots[placement];
  const ref = useRef<HTMLModElement>(null);
  const enabled = adsConfig.enabled && /^\d+$/.test(slot);

  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element || element.dataset.initialised) return;
    element.dataset.initialised = "true";
    loadScript();
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {}
  }, [enabled]);

  if (!enabled) return null;
  return (
    <aside aria-label="Advertisement" className={`my-10 border-y border-line py-3 ${className}`}>
      <p className="mb-2 text-center text-xs uppercase tracking-wide text-muted">Advertisement</p>
      <div className="min-h-[280px]">
        <ins
          ref={ref}
          className="adsbygoogle block"
          data-ad-client={adsConfig.client}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
