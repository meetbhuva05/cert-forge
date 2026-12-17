import { consentProvider, isConsentProvider } from "./ads";

const measurementId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "").trim();

export const analyticsConfig = {
  measurementId,
  enabled: /^G-[A-Z0-9]{6,}$/.test(measurementId) && isConsentProvider(consentProvider),
};
