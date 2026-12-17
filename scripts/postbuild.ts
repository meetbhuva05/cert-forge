/** Writes host files that depend on configuration: ads.txt and security headers. */
import { existsSync, rmSync, writeFileSync } from "node:fs";
import nextEnv from "@next/env";
import { flattenSegmentFiles } from "./flatten-segments";

nextEnv.loadEnvConfig(process.cwd());
const flattened = flattenSegmentFiles("out");
if (flattened) console.log(`postbuild: flattened ${flattened} prefetch folders`);

const { adsConfig, isValidPublisherId } = await import("../src/config/ads");
const { analyticsConfig } = await import("../src/config/analytics");
const { site } = await import("../src/config/site");

// ads.txt is only written for a well-formed real publisher id; never a placeholder.
if (isValidPublisherId(adsConfig.client)) {
  writeFileSync(
    "out/ads.txt",
    `google.com, ${adsConfig.client.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`,
  );
  console.log("postbuild: wrote ads.txt");
} else if (existsSync("out/ads.txt")) {
  rmSync("out/ads.txt");
}

// Next's static export relies on inline scripts, so script-src needs 'unsafe-inline' (see docs/SECURITY.md).
const script = ["'self'", "'unsafe-inline'"];
const connect = ["'self'"];
const img = ["'self'", "data:"];
const frame: string[] = [];
if (analyticsConfig.enabled) {
  script.push("https://www.googletagmanager.com");
  connect.push(
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
    "https://*.googletagmanager.com",
  );
  img.push("https://*.google-analytics.com", "https://*.googletagmanager.com");
}
if (adsConfig.enabled) {
  // AdSense pulls from a changing set of Google and partner hosts; Google advises against host allow lists.
  script.push("'unsafe-eval'", "https:");
  connect.push("https:");
  img.push("https:");
  frame.push("https:");
}
const csp = [
  "default-src 'self'",
  `script-src ${script.join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src ${img.join(" ")}`,
  "font-src 'self'",
  `connect-src ${connect.join(" ")}`,
  `frame-src ${frame.length ? frame.join(" ") : "'none'"}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

writeFileSync(
  "out/_headers",
  `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
`,
);
console.log("postbuild: wrote _headers");
if (!site.url)
  console.warn(
    "postbuild: NEXT_PUBLIC_SITE_URL is not set - canonical URLs and the sitemap are empty. Set it before launch.",
  );
if (!site.contactEmail && !site.contactUrl)
  console.warn("postbuild: no contact email or URL configured. Set one before launch.");
