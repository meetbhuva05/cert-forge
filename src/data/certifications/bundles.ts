import type { ContentBundle } from "@/lib/validation/validate";
import ccarP from "./claude-certified-architect-professional";
import ccaoF from "./claude-certified-associate-foundations";
import ccdvF from "./claude-certified-developer-foundations";
import ccdvP from "./claude-certified-developer-professional";
import ccarF from "./claude-certified-architect-foundations";

/** Add a new certification folder here. Nothing else in the app needs to change. */
export const bundles: ContentBundle[] = [ccarP, ccaoF, ccdvF, ccdvP, ccarF];

/** Announced on the certifications page with no material behind them. */
export const upcoming: { name: string; provider: string }[] = [];
