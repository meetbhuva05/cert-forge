/** Rename the product or move domains here (the logo lives in components/layout/logo.tsx). */
const rawUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "");

export const site = {
  name: "CertForge",
  tagline: "Practice smarter. Get certification-ready.",
  description:
    "Free, scenario-based certification practice exams with detailed explanations and local performance insights. No account required.",
  /** Empty until NEXT_PUBLIC_SITE_URL is set; canonical URLs and the sitemap are omitted while empty. */
  url: /^https?:\/\//.test(rawUrl) ? rawUrl : "",
  contactEmail: (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim(),
  contactUrl: (process.env.NEXT_PUBLIC_CONTACT_URL ?? "").trim(),
  searchConsoleVerification: (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "").trim(),
  disclaimer:
    "This is an independent certification preparation platform. It is not affiliated with, endorsed by, or sponsored by Anthropic or any other certification provider. All practice questions are independently created for educational purposes.",
} as const;
