"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { analyticsConfig } from "@/config/analytics";
import { initAnalytics, trackEvent } from "./track";

export function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    if (!analyticsConfig.enabled) return;
    initAnalytics();
    // Path only: query strings can carry local attempt ids.
    window.gtag?.("event", "page_view", {
      page_location: `${location.origin}${pathname}`,
      page_title: document.title,
    });
  }, [pathname]);
  return null;
}

/** Fire an event once when a page is viewed. */
export function TrackView({
  event,
  params,
}: {
  event: "certification_viewed" | "study_guide_viewed";
  params: Record<string, string>;
}) {
  const key = JSON.stringify(params);
  useEffect(() => {
    trackEvent(event, JSON.parse(key));
  }, [event, key]);
  return null;
}
