/** Ask only once Spike has proven itself for a few days. */
export const REVIEW_AFTER_DAYS = 5;
/** Asked before (and the system may not even have shown it): wait this long before asking again. */
export const REVIEW_AGAIN_AFTER_DAYS = 120;
/** How long things have to stay calm (in range, no alarm) before asking. */
export const CALM_FOR_MS = 2 * 60_000;
/** Shorter wait when the phone is in someone's hand: the app was just opened or they came back from Settings. */
export const ENGAGED_CALM_MS = 30_000;
/** Daytime only (local hours, [start, end)), even without night mode. */
export const REVIEW_HOURS = { start: 9, end: 21 };

/** Straight to writing a review: iOS opens the review sheet, Play has no such link and opens the listing. */
export const WRITE_REVIEW_URLS = {
  ios: "https://apps.apple.com/app/id6833041253?action=write-review",
  android: "https://play.google.com/store/apps/details?id=com.sebastianbalaj.spike",
} as const;
