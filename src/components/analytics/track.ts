import { analyticsConfig } from "@/config/analytics";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type AnalyticsEvent =
  | "certification_viewed"
  | "mock_exam_started"
  | "mock_exam_completed"
  | "practice_started"
  | "practice_completed"
  | "study_guide_viewed"
  | "exam_resumed";

export function initAnalytics() {
  if (!analyticsConfig.enabled || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js requires the arguments object itself.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  // Denied until the consent platform says otherwise (Consent Mode v2).
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500,
  });
  window.gtag("js", new Date());
  window.gtag("config", analyticsConfig.measurementId, { send_page_view: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsConfig.measurementId}`;
  document.head.appendChild(script);
}

/** Only content identifiers are ever sent: never answers, scores or anything personal. */
export function trackEvent(
  event: AnalyticsEvent,
  params: { certification?: string; exam?: string; guide?: string } = {},
) {
  if (!analyticsConfig.enabled || typeof window === "undefined") return;
  initAnalytics();
  window.gtag?.("event", event, params);
}
