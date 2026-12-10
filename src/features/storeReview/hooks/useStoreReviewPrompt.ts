import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import * as SecureStore from "expo-secure-store";
import * as StoreReview from "expo-store-review";
import { REVIEW_AFTER_DAYS, REVIEW_AGAIN_AFTER_DAYS, REVIEW_HOURS } from "../constants";
import { isReviewDue } from "../helpers/isReviewDue";
import { reviewWaitMs } from "../helpers/reviewWait";

const KEY_FIRST_SEEN = "review_first_seen_at";
const KEY_REQUESTED = "review_requested_at";

function parseTime(raw: string | null): number | null {
  const value = raw ? Number(raw) : NaN;
  return Number.isFinite(value) ? value : null;
}

/**
 * Asks for an App Store / Play rating once Spike has been used for a few days, and only while things
 * are `calm` (in range, no alarm, not night) and the monitor is on screen: 30 seconds after the app is
 * opened or the user comes back from Settings, otherwise after 2 calm minutes. Daytime only.
 * At most once per launch; the system decides whether the prompt actually shows.
 */
export function useStoreReviewPrompt(calm: boolean, focused: boolean) {
  // When the phone was last picked up: launch, back to the foreground, or back on the monitor.
  // Starts unfocused, so opening the app on the monitor counts as picking the phone up.
  const engagedAtRef = useRef(0);
  const wasFocusedRef = useRef(false);
  const [foregroundAt, setForegroundAt] = useState(0);
  const datesRef = useRef<{ firstSeenAt: number; requestedAt: number | null } | null>(null);
  const askedRef = useRef(false);

  useEffect(function loadReviewDates() {
    (async () => {
      const [firstSeenRaw, requestedRaw] = await Promise.all([
        SecureStore.getItemAsync(KEY_FIRST_SEEN),
        SecureStore.getItemAsync(KEY_REQUESTED),
      ]);
      let firstSeenAt = parseTime(firstSeenRaw);
      if (firstSeenAt === null) {
        firstSeenAt = Date.now();
        await SecureStore.setItemAsync(KEY_FIRST_SEEN, String(firstSeenAt));
      }
      datesRef.current = { firstSeenAt, requestedAt: parseTime(requestedRaw) };
    })().catch(() => {
      // No dates, no prompt.
    });
  }, []);

  useEffect(function markEngagedOnForeground() {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      engagedAtRef.current = Date.now();
      setForegroundAt(engagedAtRef.current);
    });
    return () => subscription.remove();
  }, []);

  useEffect(
    function askWhenCalm() {
      if (focused && !wasFocusedRef.current) engagedAtRef.current = Date.now();
      wasFocusedRef.current = focused;
      if (!calm || !focused || askedRef.current) return;

      const timer = setTimeout(
        async () => {
          const dates = datesRef.current;
          const now = Date.now();
          const hour = new Date(now).getHours();
          if (hour < REVIEW_HOURS.start || hour >= REVIEW_HOURS.end) return;
          if (
            !dates ||
            !isReviewDue(dates.firstSeenAt, dates.requestedAt, now, REVIEW_AFTER_DAYS, REVIEW_AGAIN_AFTER_DAYS)
          ) {
            return;
          }
          askedRef.current = true;
          try {
            if (!(await StoreReview.isAvailableAsync())) return;
            await SecureStore.setItemAsync(KEY_REQUESTED, String(now));
            await StoreReview.requestReview();
          } catch {
            // A rating prompt is never worth an error.
          }
        },
        reviewWaitMs(Date.now(), engagedAtRef.current),
      );

      // Anything un-calm (an alarm, going out of range, leaving the monitor) restarts the wait.
      return () => clearTimeout(timer);
    },
    [calm, focused, foregroundAt],
  );
}
