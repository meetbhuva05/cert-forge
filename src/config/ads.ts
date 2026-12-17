/**
 * AdSense is off unless a well-formed publisher ID AND a consent mechanism are configured.
 * Environment variables are read literally so Next.js can inline them.
 */
const client = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "").trim();
export const consentProvider = (process.env.NEXT_PUBLIC_CONSENT_PROVIDER ?? "").trim();

export const adSlots = {
  home: process.env.NEXT_PUBLIC_AD_SLOT_HOME ?? "",
  examList: process.env.NEXT_PUBLIC_AD_SLOT_EXAM_LIST ?? "",
  studyGuide: process.env.NEXT_PUBLIC_AD_SLOT_STUDY_GUIDE ?? "",
  sidebar: process.env.NEXT_PUBLIC_AD_SLOT_SIDEBAR ?? "",
  practice: process.env.NEXT_PUBLIC_AD_SLOT_PRACTICE ?? "",
  results: process.env.NEXT_PUBLIC_AD_SLOT_RESULTS ?? "",
} as const;

export type AdPlacement = keyof typeof adSlots;

export const isValidPublisherId = (value: string) => /^ca-pub-\d{16}$/.test(value);
export const isConsentProvider = (value: string) => value === "google-cmp" || value === "external";

export const adsConfig = {
  client,
  enabled: isValidPublisherId(client) && isConsentProvider(consentProvider),
};
