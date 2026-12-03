// LAB_3.0.0 — V1 original eligibility, experimental research isolated in dashboard.ts.
import { collectLabRun, recordLabEntry, handleLabRoute } from './dashboard';
// V6.7.10.49 — RESEARCH IN hunter_signals; LIVE LOGIC UNCHANGED
// V6.7.10.38 — bounded identity recovery (no retrospective odds backfill)
// V6.7.10.37 — ADDITIVE READ-ONLY PUBLIC SITE HISTORY API
// - Adds GET /public-site-history only.
// - Reads existing hunter_signals D1 rows with NO Cloudbet/odds/BET READY requirement.
// - Website cohort: entry 10–21′, Hunter Score >=64, 15:00–23:59 Europe/Sofia.
// - Existing /history, /stats, /betstats, Telegram, Matcher, resolver, CRON and writes are unchanged.
//
// V6.7.10.35 — LIVE + BET READY + BETSTATS SCORE >=64
// - ONLY threshold change: live/BET READY 10–21′ now Hunter Score >=64.
// - /betstats and BET READY reporting use the same >=64 threshold.
// - /stats remains 10–42′ Score >=60.
// - /2025stats exact-score/minute analysis unchanged.
// V6.7.10.36: /betstats + /2025stats counters reset at 27.09.2026 19:54 Sofia; D1 history preserved.
// V6.7.10.36: /2025stats adds LATE CANDIDATE 22–25′ thresholds >=64/>=65/>=66/>=67.
// - Matcher, odds, GOAL/NO GOAL and minute window unchanged.

// V6.7.10.36 — RESET /betstats + /2025stats + LATE CANDIDATES
// - Adds Telegram /2025stats.
// - Reads stored Hunter signals only: entry minute 20–25, Score >=60.
// - Shows TEST since 25.09.2026 and TODAY.
// - Shows exact entry minute 20/21/22/23/24/25.
// - Shows exact Hunter Score values (60,61,62,63,64,65...) and Score × minute matrix.
// - Shows ENTRY / GOAL / NO GOAL / OPEN / success / avg time to goal.
// - NO odds requirement.
// - NO live strategy, Matcher, Telegram ENTRY, BET READY or /betstats change.
//
// // V6.7.10.34 — RESTORE FULL /STATS CAPTURE 10–42′ SCORE >=60
// - hunter_signals observation/history capture: 1H 0:0, minute 10–42, Score >=60.
// - Every captured row continues through GOAL / NO GOAL result tracking.
// - /stats keeps minute, score, league, hour, goal timing and other Hunter history.
// - LIVE Telegram / Matcher promotion remains ONLY 10–25′ + Score >=60.
// - BET READY and /betstats logic are unchanged.
// - Score 60–64 and minute 22–42 observation rows do NOT enter the live betting pipeline.
// - Root status now reports stats_capture and live_strategy separately.
//
// // V6.7.10.34 — YESTERDAY PIPELINE DIAGNOSTIC
// Adds /yesterdaycheck (Telegram) and GET /diagnostics/yesterday.
// Read-only D1 retrospective for yesterday's 10–21′ Score >=64 signals.
// Shows UNMATCHED, MATCHED/no odds, BET READY, >1.50 vs <=1.50 and results.
// No live filter, Telegram ENTRY, Matcher, Bet Worker or betting behavior change.
//
// // V6.7.10.34 — /STATS SCORE >=60 + ENTRY MINUTE FIX
// - /stats is explicitly Hunter history Score >=60.
// - LIVE / Telegram / BET READY remain 10–25′ + Score >=60.
// - Score 60–63 continues to be D1/result-tracking observation only.
// - Fixes monthly and daily /stats entry-minute groups:
//   10–19, 20–24, 25–29, 30–34, 35–42.
// - /today and /betstats remain unchanged.
//
// // V6.7.10.34 — SCORE 60–64 OBSERVATION
// LIVE remains 10–25′ + Score >=60.
// Score 60–63 is D1/result-tracking research only (GOAL HIT / NO GOAL).
// No Telegram, Cloudbet Matcher, Bet Worker, odds lookup or BET READY for 60–64.
// /stats splits 60–64 and 65–69 so the 5-point difference is measurable.
// /today and /betstats now use the real >=64 BET READY population.
//
// 

// V6.7.10.34 behavior:
// - Telegram: ALL Hunter signals passing 10–25′ + Score >=60
// - Telegram does not wait for MATCHED / ODDS / BET READY
// - BET READY counting/filtering remains unchanged
// - /stats minute groups restored to full normal Hunter history 10–42′

// ============================================================
// GOAL WATCH — HUNTER TRACKER V6.7.10.34 TELEGRAM ALL FILTERED + FULL STATS
// 24/7 / LOW CPU / TELEGRAM / DAILY + MONTHLY STATS
// V27 + MATCHER + AI_MATCHER + BET_WORKER SERVICE BINDINGS
//
//
// V6.7.10.16:
// - Adds READ-ONLY /history over the EXISTING hunter_signals D1 archive.
// - No DB schema change.
// - No GOAL/NO_GOAL resolver change.
// - Exposes event_id, entry minute, odds, goal minute and final result for Top Signal.
//
// V6.7.10.15:
// - /stats keeps ALL normal Hunter signals 10–42, independent of Cloudbet readiness.
// - Adds GET /diagnostics with ALL normal Hunter signals + pipeline state.
// - Adds Telegram /diagnostics summary.
// - Telegram ENTRY remains BET READY YES only.
// - /betstats remains BET READY only.
// - Hunter thresholds and GOAL/NO_GOAL unchanged.
//
// V6.7.10.14:
// - Telegram HUNTER ENTRY is sent ONLY after final BET READY YES.
// - UNMATCHED / WAITING / failed preflight remain internal in D1.
// - A secure READY preflight promotes its locked event_id + exact odds
//   to the final Cloudbet state before Telegram formatting.
// - Prevents impossible CLOUDBET UNMATCHED + BET READY YES output.
// - Hunter thresholds, GOAL/NO_GOAL, reports and shadow logic unchanged.
//
// V6.7.10.13:
// - /shadowstats shows ONLY 5–9 minute SHADOW signals that became BET READY.
// - Requires Cloudbet event id + real entry_odds > 1 + odds_available = 1.
// - Shadow research threshold remains Score >= 50.
// - IMPORTANT: restores the real 20–24 BET READY threshold to Score >= 64.
// - Tracker / GOAL resolver / /betstats are unchanged.
//
// V6.7.10.12:
// - SHADOW research 5–9 minute threshold lowered from Score 65 to Score 50.
// - Shadow signals continue through the SAME Cloudbet matcher + odds lookup as normal entries.
// - Saves cloudbet_event_id, entry_odds and odds_available in D1 when found.
// - AI-matched shadow events can also sync exact 1H O0.5 odds from Bet Worker preflight.
// - Still SHADOW ONLY: no normal ENTRY Telegram and never enters /betstats.
// - /shadowstats adds Score buckets 50–54, 55–59 and 60–64.
// - Real BET READY thresholds from minute 10 onward are unchanged.
//
// // V6.7.10.11:
// - Adds /shadowstats for experimental 5–9 minute SHADOW signals.
// - /shadowstats keeps 5–9 separate from real BET READY statistics.
// - /betstats adds a virtual bankroll simulation from 2026-09-15.
// - Starting bank: 100 EUR; flat stake: REPORT_STAKE (10 EUR).
// - Each day's closing bank becomes the next day's opening bank.
// - This is accounting/statistics only; no betting logic is changed.
//
// V6.7.10.9:
// - /betstats now shows ONLY clean data after the tracker fixes.
// - Clean period starts 2026-09-18 Europe/Sofia.
// - Removes old/pre-fix history from this command's calculations and output.
// - Keeps odds buckets, minute buckets, score buckets, P/L and ROI.
// - Does NOT delete old D1 rows; they are simply excluded from /betstats.
// - Tracker / GOAL resolver / HT reconciliation remain unchanged.
//
// V6.7.10.8:
// - /betstats keeps ALL BET READY history.
// - Adds CLEAN PERIOD starting from the working GOAL-resolver generation (V6.7.10.6).
// - CLEAN cutoff: 2026-09-18 00:00 Europe/Sofia.
// - Adds odds buckets with GOAL/NO GOAL, hit rate, average odds, P/L and ROI.
// - Does NOT alter Hunter, Tracker, GOAL/NO_GOAL resolution, Matcher, odds capture or Bet Worker.
//
// V6.7.10.7:
// - Adds Telegram command /betstats.
// - /betstats is persistent history: only signals that became genuinely BET READY.
// - Historical READY rule matches /entries: Cloudbet event id + real entry odds > 1.
// - Keeps Dynamic Score thresholds and excludes shadow 5–9.
// - Shows current-month totals, P/L/ROI, daily breakdown, minute groups and score groups.
// - Does NOT change /stats, /today, Hunter, Tracker, Matcher, odds capture or Bet Worker.
//
// V6.7.10.6:
// - CRITICAL FIX: restores the missing resolveTrackingGoal() function.
// - GOAL can now complete TRACKING -> GOAL atomically again.
// - Writes goal_minute, goal_after_minutes and result='GOAL HIT'.
// - Sends the Telegram GOAL HIT reply after the DB update.
// - Keeps V6.7.10.5 HT/2H reconciliation unchanged.
// - Keeps DF_SUI first-half guards and conservative missing-feed fallback.
// - Hunter / Matcher / AI Matcher / odds / Bet Worker / reports are unchanged.
//
// V6.7.10.5:
// - FIX: HT/2H 0:0 is no longer finalized immediately.
// - HT/2H enters a reconciliation grace window and remains TRACKING.
// - During the grace window every cron run re-checks DF_SUI for a confirmed 1H post-entry goal.
// - A score increase at official HT is still accepted as GOAL.
// - A generic score increase first seen in 2H is NOT used as proof of a 1H goal.
// - After the reconciliation window expires, NO_GOAL can be finalized only after repeated DF_SUI misses.
// - Explicit 1H DF_SUI context can accept direct 46/47/etc as first-half stoppage time.
// - Direct 46/47/etc without explicit 1H context remains rejected.
// - Missing-feed fallback remains conservative.
// - Hunter / Matcher / AI Matcher / odds / Bet Worker / reports are unchanged.
//
// V6.7.10.4:
// - FIX: V27 score increase is checked BEFORE HT/2H NO_GOAL resolution again.
// - Keeps the V6.7.10.3 DF_SUI first-half guard (45+N allowed; direct 46/47/50 rejected).
// - Prevents a valid 1H goal from being lost when DF_SUI temporarily misses the event.
// - HT/2H can close NO_GOAL only after DF_SUI + V27 score checks did not find a goal.
// - Missing-feed finalization is conservative again; it no longer creates fast false NO_GOALs.
// - Final DF_SUI check before missing-feed NO_GOAL is preserved.
// - Hunter / Matcher / AI Matcher / odds / Bet Worker / reports are unchanged.
//
// V6.7.10.3:
// - DF_SUI goals are accepted only when they belong to the FIRST HALF.
// - 45+N is valid first-half stoppage time; direct 46/47/50 from 2H is rejected.
// - 2H can never create a GOAL HIT unless a valid 1H DF_SUI goal was already found.
// - HT/2H closes 0:0 signals immediately as NO_GOAL.
// - Missing-feed fallback closes near expected HT after a short safety grace, not ~20 min later.
//
// V6.7.9.2:
// - Mechanical Matcher and AI Matcher start in parallel.
// - Secure Mechanical match wins immediately.
// - Mechanical failure waits for the already-running AI.
// - Telegram ENTRY is sent only after final matching result.
// - AI requires accepted=true, confidence>=0.90 and category_guard.ok=true.
// - AI 0% / rejected result never exposes an event_id.
// - Existing D1, odds callback, GOAL/NO_GOAL and reports are preserved.
// - Tracker does not place wagers.
//
// V6.7.7:
//
// 1. /preflight is called for EVERY Hunter ENTRY, even when old Matcher is UNMATCHED.
// 2. AI Matcher can recover the correct Cloudbet event_id.
// 3. Temporary AI resolution => WAITING, not false final NO.
// 4. Exact odds unavailable => WAITING; Bet Worker persistent queue owns retry.
// 5. Hunter remains stored and normal tracking/reporting is unchanged.
// 6. No real betting is enabled by Tracker.
//
// V6.7.6:
//
//
// 1. DAILY REPORT: OPEN count
// 2. DAILY REPORT: average real Cloudbet ENTRY odds
// 3. DAILY REPORT: break-even odds
// 4. DAILY REPORT: exact P/L from each resolved signal with known entry_odds
// 5. DAILY REPORT: ROI based only on resolved signals with known entry_odds
// 6. Minute groups include OPEN / Avg odds / Break-even / P/L / ROI
// 7. Missing odds are excluded from financial P/L/ROI, never invented
// 8. Hunter / Matcher / Bet Worker / tracking logic unchanged
//
// V6.7.5:
//
//
// 1. BET WORKER PREFLIGHT SENDS THE EXACT MATCHED EVENT DIRECTLY
// 2. USES POST /preflight INSTEAD OF GENERAL /run
// 3. FIXES EVENT_NOT_RETURNED_BY_BET_WORKER RACE CONDITION
// 4. DOES NOT WAIT FOR THE SAME ENTRY TO REAPPEAR THROUGH /entries
// 5. SAME Cloudbet event_id lock preserved
// 6. Hunter / Matcher / Telegram / D1 tracking logic otherwise unchanged
//
// V6.7.4:
//
// 1. REAL CLOUDBET ODDS AT HUNTER ENTRY
// 2. MATCHER V7.3.1 FAST_HUNTER
// 3. ONLY CONFIDENT_MATCH + secure_match=true
// 4. EXACT MARKET: 1H TOTAL GOALS OVER 0.5
// 5. ODDS READ DIRECTLY FROM MATCHER result.odds
// 6. ENTRY ODDS SAVED IN D1
// 7. ODDS FAILURE NEVER BLOCKS HUNTER ENTRY
// 8. HUNTER LOGIC: 5–9 SHADOW 50+; 10–19 60+; 20–24 65+; 25–29 70+; 30–34 75+; 35–42 80+
// 9. TRACKING / GOAL / NO_GOAL LOGIC PRESERVED
// 10. DAILY / MONTHLY / LEAGUE / HOUR STATS PRESERVED
// 11. TELEGRAM ENTRY SHOWS MATCHED / UNMATCHED
// 12. BET READY COMES ONLY FROM BET WORKER PREFLIGHT
// 13. BET WORKER FAILURE NEVER BLOCKS HUNTER ENTRY
// 14. STRICT MATCHER RETRY x2 AT ENTRY (750ms)
// 15. REAL MATCHER FAILURE REASON IN TELEGRAM
// 16. MATCHER DIAGNOSTICS PRESERVED IN MEMORY RESPONSE
//
// IMPORTANT:
//
// A match can have ONLY ONE Hunter ENTRY during its lifetime.
// created_at / updated_at / entry_time are stored as UTC ISO.
// Statistics are calculated according to Europe/Sofia.
// V6.7.10.0: 5–9 shadow 50+ tracking + dynamic live Score thresholds + odds-only filtered reports.
//
// V6.7.10.1 DF_SUI GOAL VERIFY:
// - TRACKING checks Flashscore df_sui for confirmed post-ENTRY goals.
// - A df_sui Goal can resolve GOAL HIT before the main V27 score catches up.
// - Only goals strictly AFTER entry_minute are accepted.
// - Disallowed/cancelled/VAR-overturned goals are ignored.
// - Existing V27 score increase remains as fallback.
// - Telegram GOAL HIT shows the confirmation source.
// - NO_GOAL/report/matcher/bet logic is unchanged.
// V6.7.10.2 ODDS REACTIVATION:
// - /internal/odds-found atomically saves event_id + entry_odds + odds_available=1.
// - /entries exposes READY_TO_BET immediately after that save.
// - No new matcher is called; the SAME locked Cloudbet event_id is preserved.
// - Adds top-level bet_ready / bet_status / entry_odds / cloudbet_event_id for consumers.
// - TRACKING remains the football result-tracking status; betting readiness is separate.
// ============================================================

const HUNTER_FROM = 10;
const HUNTER_TO = 25;
const HUNTER_MIN_SCORE = 60;

// V6.7.10.0 LIVE HUNTER FILTER
// 5–9   => 50+  SHADOW ONLY (D1 + odds + GOAL/NO_GOAL, no Telegram)
// WEEKEND BET READY TEST:
// 10–25 => 60+
// 26–34 => 90+
// 35–42 => 100
const SHADOW_FROM = 5;
const SHADOW_TO = 9;

const TIME_ZONE = "Europe/Sofia";
const DAILY_REPORT_WINDOW_MINUTES = 10;

// Theoretical reporting stake per signal. Change only this value if needed.
const REPORT_STAKE = 10;

// V6.7.10.1 — Flashscore event feed used only for TRACKING verification.
const FLASHSCORE_DF_SUI_BASE =
  "https://www.flashscore.com/x/feed/df_sui_1_";

const FLASHSCORE_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/139.0.0.0 Safari/537.36",
  "Accept": "*/*",
  "Accept-Language": "en-US,en;q=0.9",
  "Referer": "https://www.flashscore.com/",
  "Origin": "https://www.flashscore.com",
  "x-fsign": "SW9D1eZo",
  "Cache-Control": "no-cache"
};

// V6.7.10.26: FIX visible analytical 10–21′ + odds >1.50 section to /today + /betstats. No live filter change.
// BET FILTER UPDATE — V6.7.10.17: ONLY 10–25′ with Score >=60. Same filter in /today and /betstats.
// V6.7.10.0 REPORT FILTER
// 5–9 shadow rows NEVER enter the normal Telegram statistics.
// A normal row enters statistics only after a real entry odds is captured
// and only if it passes the same dynamic Score threshold used for live ENTRY.
const REPORT_ELIGIBLE_SQL = `
  entry_odds IS NOT NULL
  AND entry_odds > 1
  AND entry_minute BETWEEN 10 AND 21
  AND hunter_score >= 60
`;

// /stats HUNTER HISTORY: keep the complete historical Hunter sample.
// Odds are NOT required here. Shadow 5–9 remains excluded from normal history.
const HUNTER_HISTORY_SQL = `
  entry_minute BETWEEN 10 AND 42
  AND hunter_score >= 60
`;

// V6.7.10.7 — persistent historical BET READY population.
// This mirrors the READY state exposed by /entries, but works after a match
// leaves TRACKING because the locked Cloudbet event id and entry odds stay in D1.
const BET_READY_HISTORY_SQL = `
  cloudbet_event_id IS NOT NULL
  AND TRIM(CAST(cloudbet_event_id AS TEXT)) <> ''
  AND entry_odds IS NOT NULL
  AND entry_odds > 1
  AND odds_available = 1
  AND entry_minute BETWEEN 10 AND 21
  AND hunter_score >= 60
`;

// V6.7.10.36 — manual stats reset requested by user.
// Keep all historical D1 rows; /betstats ignores rows before this cutoff.
// 2026-09-27 19:54 Europe/Sofia = 2026-09-27T16:54:00.000Z.
const BETSTATS_CLEAN_START_UTC = "2026-09-27T16:54:00.000Z";
const BETSTATS_CLEAN_START_LABEL = "2026-09-27 19:54 Sofia";

// /2025stats uses the same reset point so both counters restart together.
const STATS_2025_RESET_UTC = "2026-09-27T16:54:00.000Z";
const STATS_2025_RESET_LABEL = "27.09.2026 19:54 Sofia";

// Virtual bankroll for clean BET READY research.
const BETSTATS_START_BANK = 100;



// V6.7.4 matcher retry: same strict matcher rules, no relaxed names.
const MATCHER_ENTRY_ATTEMPTS = 2;
const MATCHER_RETRY_DELAY_MS = 750;

const MIN_LEAGUE_RESOLVED = 5;
const LEAGUE_TOP_COUNT = 10;
const LEAGUE_BOTTOM_COUNT = 10;

// V6.7.10.34 — /stats keeps the COMPLETE normal Hunter history.
// These groups are reporting-only and DO NOT change the live 10–21′ Score >=64 filter.
const ENTRY_MINUTE_GROUPS = [
  { label: "10–19′", min: 10, max: 19 },
  { label: "20–24′", min: 20, max: 24 },
  { label: "25–29′", min: 25, max: 29 },
  { label: "30–34′", min: 30, max: 34 },
  { label: "35–42′", min: 35, max: 42 }
];

// V6.7.10.18 — analysis display only for /today and /betstats. Live filter unchanged.
const BET_READY_MINUTE_GROUPS = [
  { label: "10–21′", min: 10, max: 21 }
];

const ENTRY_HOUR_GROUPS = [
  { label: "00–05", min: 0, max: 5 },
  { label: "06–09", min: 6, max: 9 },
  { label: "10–13", min: 10, max: 13 },
  { label: "14–17", min: 14, max: 17 },
  { label: "18–21", min: 18, max: 21 },
  { label: "22–23", min: 22, max: 23 }
];

const SOFIA_FORMATTER =
  new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    }
  );


// ============================================================
// MAIN
// ============================================================

export default {

  async fetch(request, env) {

    const url = new URL(request.url);
    const labRoute = await handleLabRoute(request, env);
    if (labRoute) return labRoute;



    if (request.method === 'GET' && url.pathname === '/shadow-coverage-status') {
      return json(await shadowCoverageStatus(env));
    }
    // V6.7.10.39 — read-only persisted recovery audit endpoint.
    if (request.method === 'GET' && url.pathname === '/odds-recovery-status') {
      return json(await getOddsRecoveryStatus(env));
    }
    if (request.method === 'GET' && url.pathname === '/identity-recovery-status') {
      const result = await identityRecoveryStatus(env);
      return json(result, result.success ? 200 : 500);
    }

    // ========================================================
    // DEBUG V27
    // ========================================================

    if (
      request.method === "GET" &&
      url.pathname === "/debug-proxy-binding"
    ) {

      try {

        const response =
          await env.V27.fetch(
            "https://v27.internal/"
          );

        const text =
          await response.text();

        return new Response(
          JSON.stringify(
            {
              success: true,
              binding: "V27",
              status: response.status,
              response: text
            },
            null,
            2
          ),
          {
            status: 200,
            headers: {
              "Content-Type":
                "application/json; charset=utf-8",
              "Cache-Control":
                "no-store"
            }
          }
        );

      } catch (error) {

        return new Response(
          JSON.stringify(
            {
              success: false,
              binding: "V27",
              error:
                error instanceof Error
                  ? error.message
                  : String(error)
            },
            null,
            2
          ),
          {
            status: 500,
            headers: {
              "Content-Type":
                "application/json; charset=utf-8"
            }
          }
        );
      }
    }


    // ========================================================
    // DEBUG MATCHER
    // ========================================================

    if (
      request.method === "GET" &&
      url.pathname === "/debug-matcher-binding"
    ) {

      try {

        if (!env.MATCHER) {
          throw new Error(
            "MATCHER Service Binding missing"
          );
        }

        const response =
          await env.MATCHER.fetch(
            new Request(
              "https://matcher.internal/",
              {
                method: "GET",
                headers: {
                  "Accept":
                    "application/json"
                }
              }
            )
          );

        const text =
          await response.text();

        return json({
          success: true,
          binding: "MATCHER",
          status: response.status,
          response: text
        });

      } catch (error) {

        return json({
          success: false,
          binding: "MATCHER",
          error:
            error?.message ||
            String(error)
        }, 500);
      }
    }


    // ========================================================
    // ENTRIES
    // ========================================================

    if (
      request.method === "GET" &&
      url.pathname === "/entries"
    ) {

      try {

        if (!env.DB) {
          return json(
            {
              success: false,
              error: "DB binding missing"
            },
            500
          );
        }

        const result =
          await env.DB
            .prepare(`
              SELECT
                id,
                match_id,
                match_name,
                league,
                entry_time,
                entry_minute,
                hunter_score,
                goal_pressure,
                danger_index,
                attack_score,
                entry_home_score,
                entry_away_score,
                cloudbet_event_id,
                entry_odds,
                cloudbet_max_stake,
                cloudbet_match,
                odds_available,
                matcher_score,
                status,
                result,
                created_at,
                updated_at
              FROM hunter_signals
              WHERE status = 'TRACKING'
              ORDER BY created_at DESC
            `)
            .all();

        const rows =
          result?.results || [];

        // V6.7.4:
        // Enrich /entries with the CURRENT V27 live minute/period.
        // entry_minute remains the immutable Hunter entry snapshot.
        // No D1 migration is required.
        const liveById =
          new Map();

        try {

          if (env.V27) {

            const liveResponse =
              await env.V27.fetch(
                new Request(
                  "https://v27.internal/",
                  {
                    method: "GET",
                    headers: {
                      "Accept":
                        "application/json"
                    }
                  }
                )
              );

            if (liveResponse.ok) {

              const liveData =
                await liveResponse.json();

              const liveMatches =
                Array.isArray(
                  liveData?.matches
                )
                  ? liveData.matches
                  : [];

              for (
                const liveMatch of liveMatches
              ) {

                const liveId =
                  String(
                    liveMatch?.id ?? ""
                  );

                if (liveId) {
                  liveById.set(
                    liveId,
                    liveMatch
                  );
                }
              }
            }
          }

        } catch (error) {

          // /entries must remain available even if V27 enrichment
          // temporarily fails. In that case current_* fields are null.
          console.error(
            "ENTRIES V27 ENRICH ERROR",
            error?.message ||
            String(error)
          );
        }

        const entries =
          rows.map(row => {

            const liveMatch =
              liveById.get(
                String(
                  row?.match_id ?? ""
                )
              ) ?? null;

            const currentMinute =
              liveMatch
                ? parseMinuteValue(
                    liveMatch?.minute ??
                    liveMatch?.minute_display ??
                    liveMatch?.minuteDisplay
                  )
                : null;

            const period =
              liveMatch
                ? normalizeLivePeriod(
                    liveMatch
                  )
                : null;

            // V6.7.10.2:
            // Betting readiness is independent from football TRACKING status.
            // As soon as /internal/odds-found stores the real odds, /entries
            // must expose the signal as READY_TO_BET on the very next read.
            const readyEventId =
              row?.cloudbet_event_id !== null &&
              row?.cloudbet_event_id !== undefined &&
              String(row.cloudbet_event_id).trim() !== "";

            const readyEntryOdds =
              numberOrNull(
                row?.entry_odds
              );

            const readyOddsAvailable =
              Number(
                row?.odds_available || 0
              ) === 1 ||
              (
                readyEntryOdds !== null &&
                readyEntryOdds > 1
              );

            const v1Eligible = passesHunterV1BetReady(row);
            const betReady =
              v1Eligible &&
              readyEventId &&
              readyOddsAvailable &&
              readyEntryOdds !== null &&
              readyEntryOdds > 1;

            return {
            type: "HUNTER_ENTRY",
            signal: "HUNTER_ENTRY",
            action: "ENTRY",
            status: "TRACKING",

            // V6.7.10.2 — explicit betting state for dashboard / Bet Worker.
            bet_ready:
              betReady,
            bet_status:
              betReady
                ? "READY_TO_BET"
                : (
                    readyEventId
                      ? "WAITING_ODDS"
                      : "UNMATCHED"
                  ),
            cloudbet_event_id:
              row?.cloudbet_event_id ?? null,
            entry_odds:
              readyEntryOdds,
            odds_available:
              readyOddsAvailable,

            id: row?.id ?? null,
            match_id: row?.match_id ?? null,
            match_name: row?.match_name ?? "",
            match: row?.match_name ?? "",
            league: row?.league ?? "LIVE",
            entry_time: row?.entry_time ?? null,
            entry_minute: row?.entry_minute ?? null,
            hunter_score: row?.hunter_score ?? null,
            goal_pressure: row?.goal_pressure ?? null,
            danger_index: row?.danger_index ?? null,
            attack_score: row?.attack_score ?? null,
            score: {
              home: row?.entry_home_score ?? 0,
              away: row?.entry_away_score ?? 0
            },
            cloudbet: {
              event_id: row?.cloudbet_event_id ?? null,
              match: row?.cloudbet_match ?? null,
              entry_odds: numberOrNull(row?.entry_odds),
              max_stake: numberOrNull(row?.cloudbet_max_stake),
              odds_available: Number(row?.odds_available || 0) === 1,
              matcher_score: numberOrNull(row?.matcher_score)
            },
            home: null,
            away: null,
            current_minute:
              currentMinute,
            period
          };
        });

        return json({
          success: true,
          worker:
            "GOAL WATCH — HUNTER TRACKER V6.7.10.15",
          source:
            "hunter_signals",
          mode:
            "READ_ONLY",
          count:
            entries.length,
          entries
        });

      } catch (error) {

        console.error(
          "ENTRIES API ERROR",
          error?.message ||
          String(error)
        );

        return json({
          success: false,
          error:
            error?.message ||
            String(error)
        }, 500);
      }
    }




    // ========================================================
    // V6.7.10.37 — PUBLIC SITE HISTORY — READ ONLY / ADDITIVE
    //
    // IMPORTANT:
    // - SELECT only. Never INSERT / UPDATE / DELETE.
    // - No Cloudbet, odds, matcher or BET READY requirement.
    // - Does not modify the existing /history endpoint.
    // - Returns the exact website/Premium population:
    //   10–21′, Hunter Score >=64, 15:00–23:59 Europe/Sofia.
    // ========================================================
    if (
      request.method === "GET" &&
      url.pathname === "/public-site-history"
    ) {
      try {
        if (!env.DB) {
          return json(
            {
              success: false,
              error: "DB binding missing"
            },
            500
          );
        }

        const rawDays =
          Number(
            url.searchParams.get("days") ??
            3650
          );

        const days =
          Math.max(
            1,
            Math.min(
              3650,
              Number.isFinite(rawDays)
                ? Math.floor(rawDays)
                : 3650
            )
          );

        // Broad UTC cutoff only reduces D1 work.
        // Exact calendar-day/hour filtering is done below in Europe/Sofia.
        const cutoff =
          new Date(
            Date.now() -
            (
              days + 2
            ) * 86400000
          ).toISOString();

        const result =
          await env.DB
            .prepare(`
              SELECT
                id,
                match_id,
                match_name,
                league,
                entry_time,
                entry_minute,
                hunter_score,
                status,
                result,
                goal_minute,
                goal_after_minutes,
                created_at,
                updated_at
              FROM hunter_signals
              WHERE created_at >= ?
                AND entry_minute BETWEEN 10 AND 21
                AND hunter_score >= 64
              ORDER BY created_at DESC
              LIMIT 20000
            `)
            .bind(cutoff)
            .all();

        const rows =
          result?.results || [];

        const now =
          new Date();

        const todayLocal =
          getSofiaDateParts(
            now.toISOString()
          );

        const startLocal =
          getSofiaDateParts(
            new Date(
              now.getTime() -
              (
                days - 1
              ) * 86400000
            ).toISOString()
          );

        const todayKey =
          todayLocal?.date || "";

        const startKey =
          startLocal?.date || "";

        const entries =
          rows
            .map(row => {

              const createdAt =
                row?.created_at ?? null;

              const local =
                createdAt
                  ? getSofiaDateParts(
                      createdAt
                    )
                  : null;

              if (!local) {
                return null;
              }

              const hour =
                Number(
                  local.hour
                );

              // Exact public operating window.
              if (
                !Number.isFinite(hour) ||
                hour < 15 ||
                hour > 23
              ) {
                return null;
              }

              if (
                local.date < startKey ||
                local.date > todayKey
              ) {
                return null;
              }

              return {
                id:
                  row?.id ?? null,

                match_id:
                  row?.match_id ?? null,

                match_name:
                  row?.match_name ?? "",

                match:
                  row?.match_name ?? "",

                league:
                  row?.league ?? "LIVE",

                entry_time:
                  row?.entry_time ?? null,

                entry_minute:
                  numberOrNull(
                    row?.entry_minute
                  ),

                hunter_score:
                  numberOrNull(
                    row?.hunter_score
                  ),

                status:
                  row?.status ?? null,

                result:
                  row?.result ?? null,

                goal_minute:
                  numberOrNull(
                    row?.goal_minute
                  ),

                goal_after_minutes:
                  numberOrNull(
                    row?.goal_after_minutes
                  ),

                created_at:
                  createdAt,

                updated_at:
                  row?.updated_at ?? null,

                sofia_time: {
                  date:
                    local.date,
                  time:
                    local.time,
                  hour
                }
              };
            })
            .filter(Boolean);

        return json({
          success: true,
          worker:
            "GOAL WATCH — HUNTER TRACKER",
          version:
            "V6.7.10.37 PUBLIC SITE HISTORY READ ONLY",
          source:
            "hunter_signals",
          mode:
            "READ_ONLY",
          writes:
            false,
          cloudbet_required:
            false,
          odds_required:
            false,
          bet_ready_required:
            false,
          filter: {
            entry_minute:
              "10-21",
            hunter_score_min:
              64,
            sofia_hours:
              "15:00-23:59",
            timezone:
              "Europe/Sofia"
          },
          days,
          count:
            entries.length,
          entries,
          timestamp:
            new Date().toISOString()
        });

      } catch (error) {

        console.error(
          "PUBLIC SITE HISTORY ERROR",
          error?.message ||
          String(error)
        );

        return json(
          {
            success: false,
            endpoint:
              "/public-site-history",
            mode:
              "READ_ONLY",
            error:
              error?.message ||
              String(error)
          },
          500
        );
      }
    }


    // ========================================================
    // V6.7.10.16 — READ-ONLY PERSISTENT HISTORY
    // Existing hunter_signals D1 archive; no schema mutation.
    // ========================================================
    if (
      request.method === "GET" &&
      url.pathname === "/history"
    ) {
      try {
        if (!env.DB) {
          return json({ success: false, error: "DB binding missing" }, 500);
        }

        const rawDays = Number(url.searchParams.get("days") ?? 120);
        const days = Math.max(
          1,
          Math.min(
            365,
            Number.isFinite(rawDays) ? Math.floor(rawDays) : 120
          )
        );

        const cutoff =
          new Date(
            Date.now() - days * 86400000
          ).toISOString();

        const result =
          await env.DB
            .prepare(`
              SELECT
                id,
                match_id,
                match_name,
                league,
                entry_time,
                entry_minute,
                hunter_score,
                cloudbet_event_id,
                entry_odds,
                cloudbet_max_stake,
                cloudbet_match,
                odds_available,
                matcher_score,
                status,
                result,
                goal_minute,
                goal_after_minutes,
                created_at,
                updated_at
              FROM hunter_signals
              WHERE created_at >= ?
                AND cloudbet_event_id IS NOT NULL
                AND TRIM(CAST(cloudbet_event_id AS TEXT)) <> ''
                AND entry_minute BETWEEN 10 AND 25
              ORDER BY created_at DESC
              LIMIT 5000
            `)
            .bind(cutoff)
            .all();

        const entries =
          (result?.results || [])
            .map(row => ({
              id: row?.id ?? null,
              match_id: row?.match_id ?? null,
              match_name: row?.match_name ?? "",
              match: row?.match_name ?? "",
              league: row?.league ?? "LIVE",
              entry_time: row?.entry_time ?? null,
              entry_minute: row?.entry_minute ?? null,
              hunter_score: row?.hunter_score ?? null,

              cloudbet_event_id:
                row?.cloudbet_event_id ?? null,

              entry_odds:
                numberOrNull(row?.entry_odds),

              cloudbet_max_stake:
                numberOrNull(row?.cloudbet_max_stake),

              cloudbet_match:
                row?.cloudbet_match ?? null,

              odds_available:
                Number(row?.odds_available || 0) === 1,

              matcher_score:
                numberOrNull(row?.matcher_score),

              status:
                row?.status ?? null,

              result:
                row?.result ?? null,

              goal_minute:
                numberOrNull(row?.goal_minute),

              goal_after_minutes:
                numberOrNull(row?.goal_after_minutes),

              created_at:
                row?.created_at ?? null,

              updated_at:
                row?.updated_at ?? null
            }));

        return json({
          success: true,
          worker:
            "GOAL WATCH — HUNTER TRACKER V6.7.10.16",
          source:
            "EXISTING_HUNTER_SIGNALS_D1",
          mode:
            "READ_ONLY",
          days,
          count:
            entries.length,
          entries
        });

      } catch (error) {
        return json({
          success: false,
          error:
            error?.message ||
            String(error)
        }, 500);
      }
    }


    // ========================================================
    // OPTIONS
    // ========================================================

    if (
      request.method === "OPTIONS"
    ) {

      return new Response(
        null,
        {
          status: 204,
          headers: corsHeaders()
        }
      );
    }



    // ========================================================
    // V6.7.8 — INTERNAL PENDING ODDS FOUND CALLBACK
    // Bet Worker calls this only when the SAME locked event_id
    // changes from PENDING_ODDS to a real exact 1H O0.5 price.
    // The atomic entry_odds IS NULL guard prevents duplicate
    // storage and duplicate Telegram replies.
    // ========================================================

    if (
      request.method === "POST" &&
      url.pathname ===
        "/internal/odds-found"
    ) {

      try {

        const body =
          await request.json();

        const matchId =
          String(
            body?.match_id ?? ""
          ).trim();

        const eventId =
          String(
            body?.event_id ?? ""
          ).trim();

        const odds =
          numberOrNull(
            body?.odds
          );

        if (
          !matchId ||
          !eventId ||
          odds === null ||
          odds <= 1
        ) {
          return json(
            {
              success: false,
              error:
                "INVALID_ODDS_FOUND_PAYLOAD"
            },
            400
          );
        }

        const nowIso =
          new Date().toISOString();

        const candidate = await env.DB.prepare(`SELECT entry_minute,hunter_score,
          attack_score,goal_pressure FROM hunter_signals
          WHERE match_id=? AND status='TRACKING' LIMIT 1`).bind(matchId).first();
        if (!passesHunterV1BetReady(candidate)) {
          return json({success:true,action:'V1_FILTERED',bet_ready:false,
            match_id:matchId,reason:'ENTRY_MINUTE_OR_SCORE_OUTSIDE_V1'});
        }

        const update =
          await env.DB
            .prepare(`
              UPDATE hunter_signals
              SET
                cloudbet_event_id = ?,
                entry_odds = ?,
                odds_available = 1,
                cloudbet_max_stake =
                  COALESCE(?, cloudbet_max_stake),
                cloudbet_match =
                  COALESCE(?, cloudbet_match),
                bet_ready_at = COALESCE(bet_ready_at, ?),
                updated_at = ?
              WHERE match_id = ?
                AND status = 'TRACKING'
                AND entry_odds IS NULL
                AND (
                  cloudbet_event_id IS NULL
                  OR cloudbet_event_id = ?
                )
            `)
            .bind(
              eventId,
              odds,
              numberOrNull(
                body?.max_stake
              ),
              body?.cloudbet_match ??
              null,
              nowIso,
              nowIso,
              matchId,
              eventId
            )
            .run();

        const changed =
          Number(
            update?.meta?.changes ?? 0
          );

        if (changed < 1) {

          return json({
            success: true,
            action:
              "ALREADY_PROCESSED",
            duplicate:
              true,
            match_id:
              matchId,
            event_id:
              eventId,
            odds
          });
        }

        const row =
          await env.DB
            .prepare(`
              SELECT
                id,
                match_id,
                match_name,
                league,
                entry_minute,
                hunter_score,
                entry_home_score,
                entry_away_score,
                cloudbet_match,
                cloudbet_max_stake,
                matcher_score,
                telegram_message_id,
                entry_time
              FROM hunter_signals
              WHERE match_id = ?
              LIMIT 1
            `)
            .bind(
              matchId
            )
            .first();

        const entryMinute =
          numberOrNull(
            row?.entry_minute
          );

        let delayText =
          null;

        if (row?.entry_time) {
          const entryMs =
            new Date(
              row.entry_time
            ).getTime();

          if (
            Number.isFinite(entryMs)
          ) {
            const seconds =
              Math.max(
                0,
                Math.round(
                  (
                    Date.now() -
                    entryMs
                  ) / 1000
                )
              );

            delayText =
              seconds < 60
                ? seconds + " сек."
                : Math.max(
                    1,
                    Math.round(
                      seconds / 60
                    )
                  ) + " мин.";
          }
        }

        const message =
          [
            "🎲 ODDS FOUND",
            "",
            "⚽ " +
              String(
                row?.match_name ??
                matchId
              ),

            entryMinute !== null
              ? "📥 ENTRY: " +
                entryMinute +
                "'"
              : null,

            "🎲 1H Over 0.5: " +
              odds.toFixed(2),

            delayText
              ? "⏳ Намерен след: " +
                delayText
              : null,

            "🆔 Event: " +
              eventId,

            "",
            "✅ PENDING → READY_TO_BET\n🟢 Сигналът е АКТИВЕН"
          ]
            .filter(
              value =>
                value !== null &&
                value !== undefined
            )
            .join("\n");

        // Keep the ODDS FOUND notification as a reply when an original
        // Telegram message exists. This is informational only.
        const managedRetry = await env.DB.prepare(
          "SELECT attempt_count, entry_time FROM hunter_odds_retry_v44 WHERE match_id = ? LIMIT 1"
        ).bind(matchId).first().catch(() => null);
        const oddsFoundMessageId = managedRetry ? null : await sendTelegram(
          env, message, row?.telegram_message_id ?? null
        );
        if (managedRetry) await env.DB.prepare(
          "UPDATE hunter_odds_retry_v44 SET state='FOUND', found_at=?, found_odds=?, updated_at=? WHERE match_id=? AND state='WAITING'"
        ).bind(nowIso, odds, nowIso, matchId).run();

        // V6.7.11 — PENDING_ODDS -> READY_TO_BET FORWARD
        // Once real odds are found, publish the SAME Hunter signal again
        // as a complete BET READY entry. No new hunter_signals row is
        // created, so statistics still count one ENTRY only.
        const readyMatch = {
          match: row?.match_name ?? matchId,
          league: row?.league ?? "LIVE",
          tournament: row?.league ?? "LIVE",
          competition: row?.league ?? "LIVE",
          minute: entryMinute ?? 0,
          minute_display:
            entryMinute !== null
              ? entryMinute + "'"
              : "—",
          score: {
            home: Number(row?.entry_home_score ?? 0),
            away: Number(row?.entry_away_score ?? 0)
          }
        };

        const readyCloudbet = {
          success: true,
          accepted: true,
          event_id: eventId,
          match: body?.cloudbet_match ?? row?.cloudbet_match ?? null,
          price: odds,
          entry_odds: odds,
          odds_available: true,
          max_stake:
            numberOrNull(body?.max_stake) ??
            numberOrNull(row?.cloudbet_max_stake),
          matcher_score: numberOrNull(row?.matcher_score),
          match_source: "PENDING_ODDS_CALLBACK"
        };

        const readyBet = {
          checked: true,
          ready: true,
          action: "READY_TO_BET",
          reason: null,
          event_id: eventId,
          cloudbet_match:
            body?.cloudbet_match ?? row?.cloudbet_match ?? null,
          current_odds: odds,
          max_stake:
            numberOrNull(body?.max_stake) ??
            numberOrNull(row?.cloudbet_max_stake),
          account_balance: null
        };

        const retryLabel = managedRetry
          ? `\n\n🔄 ODDS FOUND: Проверка №${Number(managedRetry.attempt_count || 0)}\n⏳ След ${Math.max(0, Math.round((Date.now()-Date.parse(managedRetry.entry_time))/60000))} мин.`
          : '';
        const readyTelegramMessageId = await sendTelegram(
          env, formatEntryMessage(readyMatch, Number(row?.hunter_score ?? 0),
            getSofiaTime(new Date()), readyCloudbet, readyBet,
            await directSiteOddsObservationV45(eventId)) + retryLabel
        );

        // Future GOAL / NO GOAL replies should attach to the full READY
        // signal, not to the old WAITING/ODDS FOUND notification.
        if (
          readyTelegramMessageId !== null &&
          readyTelegramMessageId !== undefined
        ) {
          await env.DB
            .prepare(`
              UPDATE hunter_signals
              SET
                telegram_message_id = ?,
                updated_at = ?
              WHERE match_id = ?
                AND status = 'TRACKING'
            `)
            .bind(
              readyTelegramMessageId,
              nowIso,
              matchId
            )
            .run();
        }

        return json({
          success: true,
          action:
            "ODDS_FOUND_SAVED",
          duplicate:
            false,
          match_id:
            matchId,
          event_id:
            eventId,
          odds,
          bet_ready:
            true,
          bet_status:
            "READY_TO_BET",
          odds_available:
            true,
          activation:
            "IMMEDIATE_ON_NEXT_ENTRIES_READ",
          reply_to:
            row?.telegram_message_id ??
            null,
          odds_found_message_id:
            oddsFoundMessageId ??
            null,
          telegram_message_id:
            readyTelegramMessageId ??
            null,
          full_ready_signal_forwarded:
            readyTelegramMessageId !== null &&
            readyTelegramMessageId !== undefined
        });

      } catch (error) {

        console.error(
          "ODDS FOUND CALLBACK ERROR",
          error?.message ||
          String(error)
        );

        return json(
          {
            success: false,
            error:
              error?.message ||
              String(error)
          },
          500
        );
      }
    }


    // ========================================================
    // V6.7.10.34 — LIVE HUNTER FILTER DIAGNOSTICS
    //
    // READ ONLY:
    // V27 received -> 1H -> 0:0 -> 10–21' -> Score >=64
    // -> already tracking -> new eligible
    //
    // Does NOT create signals, send Telegram entries or touch Bet Worker.
    // ========================================================
    // V6.7.10.34 — YESTERDAY PIPELINE DIAGNOSTIC (D1, READ ONLY)
    // Shows what happened to yesterday's stored 10–21′ Score >=64 Hunter signals.
    if (request.method === "GET" && url.pathname === "/diagnostics/yesterday") {
      try {
        return json(await buildYesterdayPipelineDiagnostics(env));
      } catch (error) {
        return json({
          success: false,
          version: "V6.7.10.34",
          diagnostic: "YESTERDAY_PIPELINE",
          error: error?.message || String(error)
        }, 500);
      }
    }


    if (request.method === "GET" && url.pathname === "/diagnostics/live") {
      try {
        return json(await buildLiveHunterDiagnostics(env));
      } catch (error) {
        return json({
          success: false,
          version: "V6.7.10.34",
          diagnostic: "LIVE_HUNTER_FILTER",
          error: error?.message || String(error)
        }, 500);
      }
    }


    // ========================================================
    // V6.7.10.15 — PIPELINE DIAGNOSTICS
    // ========================================================
    if (request.method === "GET" && url.pathname === "/diagnostics") {
      try {
        return json(await buildPipelineDiagnostics(env, url.searchParams));
      } catch (error) {
        return json({success:false,error:error?.message || String(error)},500);
      }
    }


    // ========================================================
    // V6.7.10.17 — TODAY BET READY JSON
    // Exact same population used by /today and /betstats filter.
    // Used by TOP SIGNAL daily counter.
    // ========================================================

    if (
      request.method === "GET" &&
      url.pathname === "/today-stats"
    ) {
      try {
        const local = getSofiaTime(new Date());
        const bounds = getSofiaDayUtcBounds(local.date);

        if (!bounds) {
          return json({
            success: false,
            date: local.date,
            entry: 0,
            error: "INVALID_DAY_BOUNDS"
          }, 500);
        }

        const row = await env.DB
          .prepare(`
            SELECT COUNT(*) AS total
            FROM hunter_signals
            WHERE created_at >= ?
              AND created_at < ?
              AND ${BET_READY_HISTORY_SQL}
          `)
          .bind(bounds.start, bounds.end)
          .first();

        return json({
          success: true,
          version: "V6.7.10.34 TELEGRAM ALL FILTERED + FULL STATS",
          date: local.date,
          entry: Number(row?.total || 0),
          filter: "10-21_SCORE_GTE_60_BET_READY"
        });
      } catch (error) {
        return json({
          success: false,
          entry: 0,
          error: error?.message || String(error)
        }, 500);
      }
    }


    // ========================================================
    // TELEGRAM WEBHOOK
    // ========================================================

    if (
      request.method === "POST"
    ) {

      try {

        const update =
          await request.json();

        const message =
          update?.message;

        const text =
          String(
            message?.text || ""
          ).trim();

        if (
          text === "/today" ||
          text.startsWith("/today@")
        ) {

          await sendTelegram(
            env,
            await buildTodayStats(env)
          );

          return json({
            success: true,
            action: "TODAY"
          });
        }


        if (
          text === "/shadowstats" ||
          text.startsWith("/shadowstats@")
        ) {

          await sendTelegram(
            env,
            await buildShadowStats(env)
          );

          return json({
            success: true,
            action: "SHADOWSTATS",
            population: "SHADOW_5_9"
          });
        }


        if (
          text === "/livecheck" ||
          text.startsWith("/livecheck@")
        ) {
          await sendTelegram(
            env,
            await buildLiveHunterDiagnosticsMessage(env)
          );

          return json({
            success: true,
            action: "LIVE_CHECK",
            mode: "READ_ONLY",
            filter: "10-21_SCORE_60"
          });
        }


        if (
          text === "/yesterdaycheck" ||
          text.startsWith("/yesterdaycheck@")
        ) {
          await sendTelegram(
            env,
            await buildYesterdayPipelineDiagnosticsMessage(env)
          );

          return json({
            success: true,
            action: "YESTERDAY_CHECK",
            mode: "READ_ONLY",
            population: "D1_10_25_SCORE_GTE_60"
          });
        }


        if (
          text === "/diagnostics" ||
          text.startsWith("/diagnostics@")
        ) {
          await sendTelegram(env, await buildPipelineDiagnosticsMessage(env));
          return json({
            success: true,
            action: "DIAGNOSTICS",
            population: "ALL_HUNTER_10_42"
          });
        }


        if (
          text === "/betstats" ||
          text.startsWith("/betstats@")
        ) {

          await sendTelegram(
            env,
            await buildBetReadyStats(env)
          );

          return json({
            success: true,
            action: "BETSTATS",
            population: "BET_READY_HISTORY"
          });
        }


        if (
          text === "/2025stats" ||
          text.startsWith("/2025stats@")
        ) {

          await sendTelegram(
            env,
            await build2025Stats(env)
          );

          return json({
            success: true,
            action: "2025STATS",
            population: "HUNTER_20_25_SCORE_GTE_60",
            live_strategy_changed: false,
            bet_ready_changed: false
          });
        }


        if (
          text === "/stats" ||
          text.startsWith("/stats@")
        ) {

          await sendTelegram(
            env,
            await buildStats(env)
          );

          await sendTelegram(
            env,
            await buildHourMinuteStatsMessage(
              env
            )
          );

          return json({
            success: true,
            action: "STATS",
            hour_minute_matrix:
              true
          });
        }

        return json({
          success: true,
          action: "IGNORED"
        });

      } catch (error) {

        console.error(
          "TELEGRAM WEBHOOK ERROR",
          error?.message ||
          String(error)
        );

        return json({
          success: false,
          error:
            error?.message ||
            String(error)
        }, 500);
      }
    }


    return json({
      success: true,
      worker:
        "GOAL WATCH — HUNTER TRACKER V6.7.4",
      status: "ONLINE",
      mode:
        "24/7 CRON + TELEGRAM + MATCHER CLOUDBET ODDS + D1 ODDS",
      bindings: {
        V27:
          Boolean(env.V27),
        MATCHER:
          Boolean(env.MATCHER),
        BET_WORKER:
          Boolean(env.BET_WORKER),
        DB:
          Boolean(env.DB)
      },
      hunter: {
        stats_capture: {
          from: 10,
          to: 42,
          min_score: 60
        },
        live_strategy: {
          from: 10,
          to: 21,
          min_score: 64
        },
        bet_ready: {
          from: 10,
          to: 21,
          min_score: 64,
          odds_required: true
        }
      },
      odds: {
        source:
          "MATCHER V7.3.1",
        market:
          "1H Over 0.5",
        saved_to_d1:
          true
      },
      time:
        getSofiaTime(
          new Date()
        ).text
    });
  },


  async scheduled(
    event,
    env,
    ctx
  ) {

    ctx.waitUntil((async () => {
      try { await processTracker(env); }
      catch (error) { console.error('TRACKER ERROR', error?.message || String(error)); }
      try { await processOddsRetryMinute(env); }
      catch (error) { console.error('ODDS RETRY ERROR', error?.message || String(error)); }
    })());
  }
};


// V6.7.10.39 — persisted read-only identity recovery diagnostics.
// This table is created lazily during scheduled recovery; the GET route never writes.
async function ensureIdentityRecoveryAudit(env) {
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS identity_recovery_audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attempted_at TEXT NOT NULL,
      signal_id TEXT NOT NULL,
      match_id TEXT NOT NULL,
      match_name TEXT,
      outcome TEXT NOT NULL,
      reason TEXT,
      event_id TEXT,
      db_changes INTEGER NOT NULL DEFAULT 0
    )
  `).run();
}
async function logIdentityRecovery(env, row, now, outcome, reason = null, eventId = null, changes = 0) {
  try {
    await env.DB.prepare(`
      INSERT INTO identity_recovery_audit
      (attempted_at, signal_id, match_id, match_name, outcome, reason, event_id, db_changes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(now.toISOString(), String(row.id), String(row.match_id),
      row.match_name ?? null, outcome, reason == null ? null : String(reason).slice(0, 300),
      eventId, changes).run();
  } catch (error) {
    console.error('IDENTITY_RECOVERY_AUDIT_WRITE_ERROR', error instanceof Error ? error.message : String(error));
  }
}
async function identityRecoveryStatus(env) {
  try {
    const exists = await env.DB.prepare(`
      SELECT name FROM sqlite_master WHERE type='table' AND name='identity_recovery_audit'
    `).first();
    if (!exists) return {
      success: true, module: 'IDENTITY_RECOVERY_STATUS', read_only: true,
      audit_initialized: false, total_attempts: 0, results: [],
      note: 'No recovery audit table yet. It is initialized by the next scheduled tracker run.'
    };
    const totals = await env.DB.prepare(`
      SELECT outcome, COUNT(*) AS count FROM identity_recovery_audit GROUP BY outcome
    `).all();
    const latest = await env.DB.prepare(`
      SELECT attempted_at, signal_id, match_id, match_name, outcome, reason, event_id, db_changes
      FROM identity_recovery_audit ORDER BY id DESC LIMIT 50
    `).all();
    const counts = Object.fromEntries((totals.results ?? []).map(r => [r.outcome, Number(r.count)]));
    return {
      success: true, module: 'IDENTITY_RECOVERY_STATUS', read_only: true,
      audit_initialized: true, total_attempts: Object.values(counts).reduce((a, b) => a + Number(b), 0),
      counts, results: latest.results ?? [],
      note: 'Only attempts since deployment of this audit version are recorded. No historical backfill.'
    };
  } catch (error) {
    return { success: false, module: 'IDENTITY_RECOVERY_STATUS', read_only: true,
      error: error instanceof Error ? error.message : String(error) };
  }
}

// V6.7.10.40 — READ-ONLY odds diagnostic following successful identity recovery.
// Never call /preflight here: deployed Bet Worker may enable wager execution.
async function ensureOddsRecoveryAudit(env: any) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS odds_recovery_audit (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    attempted_at TEXT NOT NULL, match_id TEXT NOT NULL,
    match_name TEXT, event_id TEXT NOT NULL, outcome TEXT NOT NULL,
    http_status INTEGER, reason TEXT, diagnostic_json TEXT
  )`).run();
}
async function auditRecoveredOdds(env: any, row: any, eventId: string) {
  const now = new Date().toISOString();
  let outcome = 'ERROR', httpStatus: number | null = null, reason: string | null = null;
  let diagnostic: any = null;
  try {
    if (!env.BET_WORKER) { outcome = 'BINDING_MISSING'; reason = 'BET_WORKER_BINDING_MISSING'; }
    else {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      try {
        const response = await env.BET_WORKER.fetch(new Request(
          'https://bet-worker.internal/odds-debug?event_id=' + encodeURIComponent(eventId),
          { method: 'GET', signal: controller.signal }
        ));
        httpStatus = response.status;
        const body = (await response.text()).slice(0, 10000);
        try { diagnostic = JSON.parse(body); } catch { diagnostic = { raw: body.slice(0, 1000) }; }
        outcome = response.ok ? 'DIAGNOSTIC_COMPLETE' : 'HTTP_ERROR';
        reason = response.ok ? null : 'BET_WORKER_HTTP_' + response.status;
      } finally { clearTimeout(timeout); }
    }
  } catch (e: any) { reason = String(e?.message ?? e).slice(0, 500); }
  try {
    await ensureOddsRecoveryAudit(env);
    await env.DB.prepare(`INSERT INTO odds_recovery_audit
      (attempted_at,match_id,match_name,event_id,outcome,http_status,reason,diagnostic_json)
      VALUES (?,?,?,?,?,?,?,?)`).bind(now, String(row.match_id), row.match_name ?? null,
        eventId, outcome, httpStatus, reason, diagnostic ? JSON.stringify(diagnostic).slice(0, 10000) : null).run();
  } catch (e: any) { console.error('ODDS_RECOVERY_AUDIT_ERROR', e?.message ?? String(e)); }
}
async function getOddsRecoveryStatus(env: any) {
  try {
    await ensureOddsRecoveryAudit(env);
    const counts = await env.DB.prepare(`SELECT outcome,COUNT(*) AS count FROM odds_recovery_audit GROUP BY outcome`).all();
    const rows = await env.DB.prepare(`SELECT attempted_at,match_id,match_name,event_id,outcome,http_status,reason,diagnostic_json FROM odds_recovery_audit ORDER BY id DESC LIMIT 30`).all();
    return { success:true, module:'ODDS_RECOVERY_STATUS', read_only:true, wager_sent:false,
      counts: counts.results ?? [], results: (rows.results ?? []).map((r: any) => ({
        ...r, diagnostic: (() => { try { return JSON.parse(r.diagnostic_json); } catch { return null; } })(), diagnostic_json: undefined
      })) };
  } catch (e: any) { return { success:false, module:'ODDS_RECOVERY_STATUS', error:String(e?.message ?? e) }; }
}


// V6.7.10.49 — Research fields stored ON THE EXISTING hunter_signals ROW.
// These columns are observation-only. Live ENTRY, Telegram and betting never read them.
async function saveResearchEntrySnapshotV48(env: any, m: any, row: any, lookup: any, path: string) {
  try {
    const minute = Number(row?.entry_minute);
    const score = Number(row?.hunter_score);
    if (!(minute >= 10 && minute <= 25 && score >= 60)) return;
    const columns: Record<string, string> = {
      research_lookup_path: 'TEXT', research_lookup_at: 'TEXT',
      research_matched: 'INTEGER', research_event_id: 'TEXT',
      research_cloudbet_match: 'TEXT', research_odds: 'REAL',
      research_odds_available: 'INTEGER', research_selection_status: 'TEXT',
      research_matcher_reason: 'TEXT', research_match_source: 'TEXT',
      research_ai_confidence: 'REAL', research_ai_candidate_event_id: 'TEXT',
      research_ai_candidate_match: 'TEXT', research_odds_http_status: 'INTEGER',
      research_odds_diagnostic_json: 'TEXT', research_match_snapshot_json: 'TEXT',
      research_lookup_snapshot_json: 'TEXT'
    };
    // D1 SQLite: adding a column is idempotent only by checking table_info first.
    const info = await env.DB.prepare('PRAGMA table_info(hunter_signals)').all();
    const existing = new Set((info.results ?? []).map((x: any) => String(x.name)));
    for (const [name, type] of Object.entries(columns)) {
      if (!existing.has(name)) {
        try { await env.DB.prepare(`ALTER TABLE hunter_signals ADD COLUMN ${name} ${type}`).run(); }
        catch (e: any) {
          // Concurrent Workers can race during the first schema upgrade.
          if (!/duplicate column name/i.test(String(e?.message ?? e))) throw e;
        }
      }
    }
    const v = lookup ?? {};
    const shadow = path === 'SHADOW';
    const matched = shadow ? !!v.eventId : (v.success === true && !!v.event_id);
    const oddsDiagnostic = shadow ? v.diagnostic : null;
    let exact: any = null;
    if (oddsDiagnostic) { try { const parsed = JSON.parse(oddsDiagnostic); exact = parsed?.exact_target_found ? parsed?.exact_target : null; } catch {} }
    const price = shadow ? Number(exact?.odds ?? exact?.price ?? exact?.decimal_odds) : Number(v.price);
    const odds = Number.isFinite(price) && price > 1 ? price : null;
    const status = shadow ? (exact?.selection_status ?? exact?.status ?? null) : (v.selection_status ?? null);
    const available = shadow ? (exact ? (status === 'SELECTION_ENABLED' ? 1 : status === 'SELECTION_DISABLED' ? 0 : null) : 0)
                             : (v.odds_available == null ? null : v.odds_available ? 1 : 0);
    const safeJson = (value: any) => { try { return JSON.stringify(value ?? null); } catch { return JSON.stringify({error:'SERIALIZE_FAILED'}); } };
    await env.DB.prepare(`UPDATE hunter_signals SET
      research_lookup_path=?, research_lookup_at=?, research_matched=?, research_event_id=?,
      research_cloudbet_match=?, research_odds=?, research_odds_available=?,
      research_selection_status=?, research_matcher_reason=?, research_match_source=?,
      research_ai_confidence=?, research_ai_candidate_event_id=?, research_ai_candidate_match=?,
      research_odds_http_status=?, research_odds_diagnostic_json=?,
      research_match_snapshot_json=COALESCE(research_match_snapshot_json,?), research_lookup_snapshot_json=?
      WHERE match_id=? AND entry_time=?`).bind(
      path, new Date().toISOString(), matched ? 1 : 0,
      shadow ? v.eventId ?? null : v.event_id == null ? null : String(v.event_id),
      v.match ?? null, odds, available, status,
      shadow ? v.reason ?? null : v.matcher_reason ?? null,
      shadow ? 'SHADOW' : v.match_source ?? 'LOOKUP_ERROR',
      shadow ? null : numberOrNull(v.ai_confidence),
      shadow ? null : v.ai_candidate_event_id == null ? null : String(v.ai_candidate_event_id),
      shadow ? null : v.ai_candidate_match ?? null,
      shadow ? v.http ?? null : null, oddsDiagnostic,
      safeJson(m), safeJson(v), String(row.match_id), String(row.entry_time)
    ).run();
  } catch (e: any) { console.error('HUNTER_RESEARCH_V49_WRITE_ERROR', String(e?.message ?? e)); }
}

// V6.7.10.44 — SHADOW coverage research, separate from live bet readiness.
// Quotes returned by /odds-debug are stored as raw diagnostics, never as entry_odds.
async function ensureShadowCoverageTable(env: any) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS shadow_cloudbet_coverage (
    match_id TEXT PRIMARY KEY, match_name TEXT, entry_time TEXT,
    entry_minute INTEGER, hunter_score REAL, segment TEXT,
    checked_at TEXT, outcome TEXT, event_id TEXT, matcher_reason TEXT,
    odds_http_status INTEGER, odds_diagnostic_json TEXT
  )`).run();
}
async function collectShadowCoverage(env: any, m: any, row: any) {
  const minute = Number(row.entry_minute), score = Number(row.hunter_score);
  if (minute < 10 || minute > 25 || score < 60) return;
  const segment = minute <= 21 ? 'B_SCORE_60_63' : 'C_MINUTE_22_25';
  const record: any = { outcome: 'UNMATCHED', eventId: null, match: null, reason: null, http: null, diagnostic: null };
  try {
    const matched = await resolveParallelMatchForHunter(env, m, score);
    if (matched?.success === true && matched?.secure_match === true && matched?.event_id) {
      const eventId = String(matched.event_id).trim().replace(/\.0+$/, '');
      if (/^\d+$/.test(eventId)) {
        record.eventId = eventId;
        record.match = matched?.match ?? null;
        record.outcome = 'MATCHED';
        if (env.BET_WORKER) {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 7000);
          try {
            const response = await env.BET_WORKER.fetch(new Request(
              'https://bet-worker.internal/odds-debug?event_id=' + encodeURIComponent(eventId),
              {method: 'GET', signal: controller.signal}
            ));
            record.http = response.status;
            // Store a complete, compact, valid JSON document; never truncate serialized JSON.
            const responseText = await response.text();
            try {
              const payload = JSON.parse(responseText);
              const event = payload?.cloudbet_event ?? payload?.event ?? {};
              const exact = event?.exact_target ?? payload?.exact_target ?? null;
              const found = event?.exact_target_found === true || payload?.exact_target_found === true;
              // Do not infer the 1H total from team totals, full-time or second-half markets.
              const compact = {
                success: payload?.success === true,
                event_id: eventId,
                exact_target_found: found,
                exact_target: exact,
                error: payload?.error ?? event?.error ?? null,
                diagnostic: payload?.diagnostic ?? null,
                // Metadata only: never use other market nodes as a betting price.
                relevant_market_count: Array.isArray(event?.relevant_market_nodes) ? event.relevant_market_nodes.length : null
              };
              record.diagnostic = JSON.stringify(compact);
            } catch (parseError: any) {
              record.diagnostic = JSON.stringify({
                event_id: eventId, exact_target_found: false, exact_target: null,
                error: 'UPSTREAM_INVALID_JSON', response_length: responseText.length,
                parse_error: String(parseError?.message ?? parseError).slice(0, 160)
              });
            }
            record.outcome = response.ok ? 'ODDS_DIAGNOSTIC_COMPLETE' : 'ODDS_HTTP_ERROR';
          } finally { clearTimeout(timeout); }
        } else { record.reason = 'BET_WORKER_BINDING_MISSING'; }
      } else { record.outcome = 'INVALID_EVENT_ID'; }
    } else { record.reason = String(matched?.matcher_reason ?? 'NO_SECURE_MATCH'); }
  } catch (e: any) { record.outcome = 'ERROR'; record.reason = String(e?.message ?? e).slice(0, 300); }
  try {
    await ensureShadowCoverageTable(env);
    await env.DB.prepare(`INSERT OR IGNORE INTO shadow_cloudbet_coverage
      (match_id,match_name,entry_time,entry_minute,hunter_score,segment,checked_at,outcome,event_id,matcher_reason,odds_http_status,odds_diagnostic_json)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
      String(row.match_id), row.match_name ?? null, row.entry_time ?? null,
      minute, score, segment, new Date().toISOString(), record.outcome,
      record.eventId, record.reason, record.http, record.diagnostic
    ).run();
  } catch (e: any) { console.error('SHADOW_COVERAGE_WRITE_ERROR', String(e?.message ?? e)); }
  return record;
}
// V6.7.10.44 — compact mobile report; keep raw diagnostics only in D1.
function compactShadowDiagnostic(raw: any) {
  if (!raw) return {market_status:'NOT_CHECKED', odds:null, exact_target_found:false};
  let d: any;
  try { d = typeof raw === 'string' ? JSON.parse(raw) : raw; }
  catch { return {market_status:'INVALID_DIAGNOSTIC_JSON', odds:null, exact_target_found:false}; }
  const event = d?.cloudbet_event ?? d?.event ?? {};
  const exact = d?.exact_target ?? event?.exact_target ?? null;
  const found = d?.exact_target_found === true || event?.exact_target_found === true;
  const candidates = found && exact ? [exact?.odds, exact?.price, exact?.decimal_odds] : [];
  const price = candidates.map(Number).find(x => Number.isFinite(x) && x > 1) ?? null;
  const nodes: any[] = Array.isArray(d?.relevant_market_nodes) ? d.relevant_market_nodes :
    Array.isArray(event?.relevant_market_nodes) ? event.relevant_market_nodes : [];
  const statuses = [...new Set(nodes.map((n:any)=>String(n?.data?.status??n?.status??'')).filter(Boolean))].slice(0,5);
  const market_status = d?.error === 'UPSTREAM_INVALID_JSON' ? 'UPSTREAM_INVALID_JSON' :
    found && price !== null ? 'ODDS_FOUND' :
    found ? 'TARGET_FOUND_NO_PRICE' : 'TARGET_NOT_FOUND';
  return {market_status, exact_target_found:found, odds:price, market_statuses:statuses,
    error:typeof d?.error === 'string' ? d.error.slice(0,180) : null};
}
async function shadowCoverageStatus(env: any) {
  try {
    await ensureShadowCoverageTable(env);
    const summary = await env.DB.prepare(`SELECT segment,outcome,COUNT(*) AS count FROM shadow_cloudbet_coverage GROUP BY segment,outcome ORDER BY segment,outcome`).all();
    const rows = await env.DB.prepare(`SELECT match_id,match_name,entry_time,entry_minute,hunter_score,segment,checked_at,outcome,event_id,matcher_reason,odds_http_status,odds_diagnostic_json FROM shadow_cloudbet_coverage ORDER BY checked_at DESC LIMIT 50`).all();
    return {success:true,module:'SHADOW_CLOUDBET_COVERAGE',version:'V6.7.10.44',read_only:true,wager_sent:false,
      summary:summary.results??[],results:(rows.results??[]).map((r:any)=>({
        match_id:r.match_id,match_name:r.match_name,entry_time:r.entry_time,
        entry_minute:r.entry_minute,hunter_score:r.hunter_score,segment:r.segment,
        checked_at:r.checked_at,outcome:r.outcome,event_id:r.event_id,
        matcher_reason:r.matcher_reason,odds_http_status:r.odds_http_status,
        ...compactShadowDiagnostic(r.odds_diagnostic_json)
      })),note:'New rows store compact valid JSON in D1. Old truncated rows remain invalid. Odds shown only for verified exact target; no live betting changes.'};
  } catch(e:any) {return {success:false,module:'SHADOW_CLOUDBET_COVERAGE',error:String(e?.message??e)};}
}

// V6.7.10.38 — Cloudbet identity recovery for transient entry failures.
// Retry at most once per signal per Worker isolate, and only within
// the first 2–4 minutes after ENTRY while still 1H 0:0.
// D1 conditional update protects settled rows and competing CRON runs.
const identityRecoverySeen = new Set();
async function recoverCloudbetIdentity(env, matches, signals, now) {
  if (!env.MATCHER && !env.AI_MATCHER) return;
  try { await ensureIdentityRecoveryAudit(env); }
  catch (error) { console.error('IDENTITY_RECOVERY_AUDIT_INIT_ERROR', error instanceof Error ? error.message : String(error)); }
  const live = new Map<string, any>(matches.map(m => [String(m?.id ?? ''), m]));
  let checked = 0;
  for (const row of signals) {
    if (checked >= 2) break; // API load cap per CRON run
    const id = String(row?.match_id ?? '');
    if (!id || row?.cloudbet_event_id != null || identityRecoverySeen.has(id)) continue;
    const m = live.get(id);
    if (!m || Number(m?.score?.home) !== 0 || Number(m?.score?.away) !== 0) continue;
    const minute = Number(m?.minute);
    if (!Number.isFinite(minute) || minute > 42 || minute < 10) continue;
    const entryMinute = Number(row?.entry_minute);
    if (!Number.isFinite(entryMinute) || entryMinute < 10 || entryMinute > 25 || Number(row?.hunter_score) < 60) continue;
    const entryAt = Date.parse(row?.entry_time ?? '');
    const age = now.getTime() - entryAt;
    if (!Number.isFinite(age) || age < 120000 || age > 240000) continue;
    checked++;
    identityRecoverySeen.add(id);
    try {
      const matched = await resolveParallelMatchForHunter(env, m, Number(row.hunter_score));
      if (matched?.success !== true || matched?.secure_match !== true || !matched?.event_id) {
        console.log('IDENTITY_RECOVERY_UNMATCHED', id, matched?.matcher_reason ?? null);
        await logIdentityRecovery(env, row, now, 'UNMATCHED', matched?.matcher_reason ?? 'NO_SECURE_MATCH');
        continue;
      }
      const eventId = String(matched.event_id).trim().replace(/\.0+$/, '');
      if (!/^\d+$/.test(eventId)) {
        await logIdentityRecovery(env, row, now, 'INVALID_EVENT_ID', 'NON_NUMERIC_EVENT_ID');
        continue;
      }
      const result = await env.DB.prepare(`
        UPDATE hunter_signals SET
          cloudbet_event_id = ?,
          cloudbet_match = COALESCE(?, cloudbet_match),
          matcher_score = COALESCE(?, matcher_score),
          updated_at = ?
        WHERE id = ? AND status = 'TRACKING'
          AND cloudbet_event_id IS NULL AND entry_odds IS NULL
      `).bind(eventId, matched.match ?? null, numberOrNull(matched.matcher_score), now.toISOString(), row.id).run();
      console.log('IDENTITY_RECOVERY', id, eventId, Number(result?.meta?.changes ?? 0));
      await logIdentityRecovery(env, row, now, Number(result?.meta?.changes ?? 0) > 0 ? 'RECOVERED' : 'NOT_UPDATED',
        Number(result?.meta?.changes ?? 0) > 0 ? null : 'CONDITIONAL_UPDATE_NO_CHANGE', eventId, Number(result?.meta?.changes ?? 0));
      if (Number(result?.meta?.changes ?? 0) > 0) {
        await auditRecoveredOdds(env, row, eventId);
      }
      // Deliberately do not store a later quote as entry_odds.
      // The existing Bet Worker may retry current odds using the locked ID.
    } catch (error) {
      console.error('IDENTITY_RECOVERY_ERROR', id, error?.message ?? String(error));
      await logIdentityRecovery(env, row, now, 'ERROR', error?.message ?? String(error));
    }
  }
  if (identityRecoverySeen.size > 10000) identityRecoverySeen.clear();
}

// ============================================================
// TRACKER
// ============================================================

async function processTracker(env) {

  const now = new Date();
  const local =
    getSofiaTime(now);

  if (!env.V27)
    throw new Error(
      "V27 Service Binding missing"
    );

  if (!env.DB)
    throw new Error(
      "DB binding missing"
    );

  if (!env.TELEGRAM_BOT_TOKEN)
    throw new Error(
      "TELEGRAM_BOT_TOKEN missing"
    );

  if (!env.TELEGRAM_CHAT_ID)
    throw new Error(
      "TELEGRAM_CHAT_ID missing"
    );


  // MATCHER intentionally is NOT mandatory
  // for Hunter itself.
  // Missing odds must never stop tracking.

  if (
    local.hour === 0 &&
    local.minute <=
      DAILY_REPORT_WINDOW_MINUTES
  ) {

    try {

      await sendDailyReport(
        env,
        local
      );

    } catch (error) {

      console.error(
        "DAILY REPORT ERROR",
        error?.message ||
        String(error)
      );
    }
  }


  const response =
    await env.V27.fetch(
      new Request(
        "https://v27.internal/",
        {
          method: "GET",
          headers: {
            "Accept":
              "application/json"
          }
        }
      )
    );

  if (!response.ok) {

    const text =
      await response.text();

    throw new Error(
      "V27 HTTP " +
      response.status +
      " | " +
      text.substring(
        0,
        300
      )
    );
  }


  const data =
    await response.json();

  if (
    data?.success !== true
  ) {

    throw new Error(
      "V27 returned success=false"
    );
  }


  const matches =
    Array.isArray(
      data.matches
    )
      ? data.matches
      : [];

  // Reuse the already fetched feed. Research failures never block the original tracker.
  try { await collectLabRun(env, matches, now, data.timestamp); }
  catch (error) { console.error('HUNTER_LAB_COLLECT_ERROR', String(error)); }



  const result =
    await env.DB
      .prepare(`
        SELECT
          id,
          match_id,
          match_name,
          league,
          entry_time,
          entry_minute,
          hunter_score,
          entry_home_score,
          entry_away_score,
          cloudbet_event_id,
          telegram_message_id
        FROM hunter_signals
        WHERE status = 'TRACKING'
      `)
      .all();


  const signals =
    result?.results || [];


  const trackingMap =
    new Map();


  for (
    const signal of signals
  ) {

    const id =
      String(
        signal?.match_id || ""
      );

    if (!id)
      continue;

    trackingMap.set(
      id,
      signal
    );
  }


  const currentIds =
    new Set();


  for (
    const match of matches
  ) {

    const id =
      String(
        match?.id || ""
      );

    if (id) {
      currentIds.add(id);
    }
  }


  // V6.7.10.38 — bounded, post-entry identity recovery.
  // Does not backfill historical entry odds or emit Telegram ENTRY.
  await recoverCloudbetIdentity(env, matches, signals, now);

  // ==========================================================
  // CURRENT MATCHES
  // ==========================================================

  for (
    const match of matches
  ) {

    const id =
      String(
        match?.id || ""
      );

    if (!id)
      continue;


    // --------------------------------------------------------
    // ALREADY TRACKING
    // --------------------------------------------------------

    if (
      trackingMap.has(id)
    ) {

      try {

        await processTrackingMatch(
          env,
          match,
          now,
          trackingMap
        );

      } catch (error) {

        console.error(
          "TRACKING MATCH ERROR",
          id,
          error?.message ||
          String(error)
        );
      }

      continue;
    }


    // --------------------------------------------------------
    // NEW HUNTER CANDIDATE
    // --------------------------------------------------------

    const score =
      getHunterScore(
        match
      );

    if (
      !isHunterCandidate(
        match,
        score
      )
    ) {
      continue;
    }


    try {

      await createHunterEntry(
        env,
        match,
        now,
        local,
        trackingMap,
        score
      );

    } catch (error) {

      console.error(
        "ENTRY ERROR",
        id,
        error?.message ||
        String(error)
      );
    }
  }


  // ==========================================================
  // MISSING TRACKING
  // ==========================================================

  for (
    const signal of signals
  ) {

    const id =
      String(
        signal?.match_id || ""
      );

    if (!id)
      continue;

    if (
      currentIds.has(id)
    )
      continue;

    try {

      await finalizeMissingTracking(
        env,
        signal,
        now
      );

    } catch (error) {

      console.error(
        "FINALIZE ERROR",
        id,
        error?.message ||
        String(error)
      );
    }
  }
}


// ============================================================
// EXISTING TRACKING
// ============================================================

async function processTrackingMatch(
  env,
  m,
  now,
  trackingMap
) {

  const id =
    String(
      m?.id || ""
    );

  if (!id)
    return;

  const existing =
    trackingMap.get(id);

  if (!existing)
    return;

  const home =
    Number(
      m?.score?.home ?? 0
    );

  const away =
    Number(
      m?.score?.away ?? 0
    );

  const currentMinute =
    Number(
      m?.minute ?? 0
    );

  const entryHome =
    Number(
      existing.entry_home_score ||
      0
    );

  const entryAway =
    Number(
      existing.entry_away_score ||
      0
    );

  const entryMinute =
    Number(
      existing.entry_minute ||
      0
    );


  // ==========================================================
  // 1) DF_SUI — CONFIRMED FIRST-HALF GOAL AFTER ENTRY
  // ==========================================================
  // Preferred source. This check runs on EVERY cron pass while
  // the signal remains TRACKING, including HT/2H reconciliation.

  let summaryGoal = null;

  try {

    summaryGoal =
      await getPostEntryDfSuiGoal(
        id,
        entryMinute
      );

  } catch (error) {

    console.error(
      "DF_SUI TRACKING ERROR",
      id,
      error?.message ||
      String(error)
    );
  }


  if (summaryGoal) {

    const goalMinute =
      summaryGoal.minute;

    const afterMinutes =
      Math.max(
        0,
        goalMinute -
        entryMinute
      );

    const matchForMessage = {
      ...m,
      score:
        summaryGoal.score &&
        Number.isFinite(
          Number(
            summaryGoal.score.home
          )
        ) &&
        Number.isFinite(
          Number(
            summaryGoal.score.away
          )
        )
          ? {
              home:
                Number(
                  summaryGoal.score.home
                ),
              away:
                Number(
                  summaryGoal.score.away
                )
            }
          : m?.score
    };

    await resolveTrackingGoal(
      env,
      existing,
      matchForMessage,
      trackingMap,
      id,
      now,
      goalMinute,
      afterMinutes,
      "DF_SUI_1H"
    );

    return;
  }


  const atHalfTime =
    isFirstHalfFinished(m);

  const inSecondHalf =
    isSecondHalfStarted(m);


  // ==========================================================
  // 2) STILL FIRST HALF — V27 SCORE FALLBACK IS SAFE
  // ==========================================================
  // While still in 1H, any score increase happened in 1H.

  if (
    !atHalfTime &&
    !inSecondHalf &&
    (
      home > entryHome ||
      away > entryAway
    )
  ) {

    const goalMinute =
      getRealGoalMinute(
        m,
        entryHome,
        entryAway,
        entryMinute,
        currentMinute
      );

    const afterMinutes =
      goalMinute !== null
        ? Math.max(
            0,
            goalMinute -
            entryMinute
          )
        : null;

    await resolveTrackingGoal(
      env,
      existing,
      m,
      trackingMap,
      id,
      now,
      goalMinute,
      afterMinutes,
      "V27_1H_SCORE"
    );

    return;
  }


  // ==========================================================
  // 3) OFFICIAL HT — SCORE INCREASE IS SAFE
  // ==========================================================
  // At a genuine HT snapshot, a score increase versus ENTRY
  // necessarily belongs to the first half.

  if (
    atHalfTime &&
    (
      home > entryHome ||
      away > entryAway
    )
  ) {

    const goalMinute =
      getRealGoalMinute(
        m,
        entryHome,
        entryAway,
        entryMinute,
        currentMinute
      );

    const afterMinutes =
      goalMinute !== null
        ? Math.max(
            0,
            goalMinute -
            entryMinute
          )
        : null;

    await resolveTrackingGoal(
      env,
      existing,
      m,
      trackingMap,
      id,
      now,
      goalMinute,
      afterMinutes,
      "V27_HT_SCORE"
    );

    return;
  }


  // ==========================================================
  // 4) HT / 2H RECONCILIATION WINDOW
  // ==========================================================
  // CRITICAL V6.7.10.5 FIX:
  //
  // The first HT/2H 0:0 snapshot is NOT trusted as final.
  // Flashscore/V27 can briefly transition period before score/events
  // have caught up. Keep TRACKING and let subsequent cron passes
  // re-check DF_SUI.
  //
  // We intentionally do NOT use a generic score increase first seen
  // in 2H as proof of a 1H goal because that could be a real 2H goal.

  if (
    atHalfTime ||
    inSecondHalf
  ) {

    const deferNoGoal =
      shouldDeferHalfTransitionNoGoal(
        existing,
        now
      );

    if (deferNoGoal) {

      console.log(
        "HT_RECONCILIATION_DEFER",
        id,
        {
          entry_minute:
            entryMinute,
          period:
            normalizeLivePeriod?.(m) ??
            m?.period ??
            null,
          score: {
            home,
            away
          }
        }
      );

      return;
    }


    // Grace window has expired.
    // DF_SUI was already checked again at the top of this pass.
    // If no confirmed 1H post-entry goal exists, close NO_GOAL.

    await resolveTrackingNoGoal(
      env,
      existing,
      m,
      trackingMap,
      id,
      now,
      atHalfTime
        ? "HALF_TIME_RECONCILED_NO_GOAL"
        : "SECOND_HALF_RECONCILED_NO_GOAL"
    );

    return;
  }
}


// ============================================================
// V6.7.10.5 — HT / 2H NO_GOAL RECONCILIATION TIMER
// ============================================================

function shouldDeferHalfTransitionNoGoal(
  signal,
  now
) {

  const entryMinute =
    Math.max(
      0,
      Math.min(
        45,
        Number(
          signal?.entry_minute ||
          0
        )
      )
    );

  const entryTime =
    new Date(
      signal?.entry_time ||
      signal?.created_at ||
      ""
    );

  // If timestamp is temporarily unusable, fail SAFE:
  // do not finalize NO_GOAL from one uncertain HT/2H snapshot.
  if (
    Number.isNaN(
      entryTime.getTime()
    )
  ) {
    return true;
  }

  const ageMinutes =
    (
      now.getTime() -
      entryTime.getTime()
    ) /
    60000;

  // Estimated real-time distance from ENTRY to 45:00.
  const minutesUntil45 =
    Math.max(
      0,
      45 - entryMinute
    );

  // Allow enough time for:
  // - first-half stoppage time
  // - Flashscore period transition
  // - V27 score propagation
  // - DF_SUI event propagation
  //
  // Cron keeps retrying each minute during this window.
  const HT_RECONCILIATION_GRACE_MINUTES =
    15;

  const requiredAge =
    minutesUntil45 +
    HT_RECONCILIATION_GRACE_MINUTES;

  return (
    ageMinutes <
    requiredAge
  );
}


// ============================================================
// RESOLVE TRACKING GOAL — V6.7.10.6 RESTORED
// ============================================================

async function resolveTrackingGoal(
  env,
  existing,
  m,
  trackingMap,
  id,
  now,
  goalMinute,
  afterMinutes,
  source
) {

  const update =
    await env.DB
      .prepare(`
        UPDATE hunter_signals
        SET
          status = 'GOAL',
          goal_minute = ?,
          goal_after_minutes = ?,
          result = 'GOAL HIT',
          updated_at = ?
        WHERE id = ?
          AND status = 'TRACKING'
      `)
      .bind(
        goalMinute,
        afterMinutes,
        now.toISOString(),
        existing.id
      )
      .run();


  const changes =
    Number(
      update?.meta?.changes ||
      0
    );

  if (
    changes < 1
  ) {
    return false;
  }


  trackingMap.delete(id);


  if (!isShadowSignal(existing) && existing.telegram_message_id != null) {

    await sendTelegram(
      env,
      formatGoalMessage(
        existing,
        m,
        goalMinute,
        afterMinutes,
        source
      ),
      existing.telegram_message_id
    );
  }


  return true;
}


// ============================================================
// NO_GOAL RESOLVER — ATOMIC / AFTER GOAL CHECKS
// ============================================================

async function resolveTrackingNoGoal(
  env,
  existing,
  m,
  trackingMap,
  id,
  now,
  source = "UNKNOWN"
) {

  const update =
    await env.DB
      .prepare(`
        UPDATE hunter_signals
        SET
          status = 'NO_GOAL',
          result = 'NO GOAL',
          updated_at = ?
        WHERE id = ?
          AND status = 'TRACKING'
      `)
      .bind(
        now.toISOString(),
        existing.id
      )
      .run();

  const changes =
    Number(
      update?.meta?.changes ||
      0
    );

  if (changes < 1) {
    return false;
  }

  trackingMap?.delete?.(id);

  if (!isShadowSignal(existing) && existing.telegram_message_id != null) {
    await sendTelegram(
      env,
      formatNoGoalMessage(
        existing,
        m,
        source
      ),
      existing.telegram_message_id
    );
  }

  return true;
}


// ============================================================
// DF_SUI — FIRST CONFIRMED GOAL AFTER ENTRY
// ============================================================

async function getPostEntryDfSuiGoal(
  matchId,
  entryMinute
) {

  if (!matchId) {
    return null;
  }


  const url =
    FLASHSCORE_DF_SUI_BASE +
    encodeURIComponent(
      String(matchId)
    ) +
    "?_=" +
    Date.now();


  let response;

  try {

    response =
      await fetch(
        url,
        {
          method: "GET",
          headers:
            FLASHSCORE_HEADERS,
          cache: "no-store"
        }
      );

  } catch (error) {

    return null;
  }


  if (!response.ok) {
    return null;
  }


  const text =
    await response.text();


  if (!text) {
    return null;
  }


  const parsed =
    parseDfSuiEvents(
      text
    );


  const goals =
    parsed.events
      .filter(
        isConfirmedDfSuiGoal
      )
      .map(
        event => {

          const minuteInfo =
            parseDfSuiMinuteInfo(
              event?.minute
            );

          return {
            event,
            minute:
              minuteInfo?.effective ??
              null,
            minuteInfo
          };
        }
      )
      .filter(
        item =>
          item.minute !== null &&
          item.minute > entryMinute &&
          isFirstHalfDfSuiEvent(
            item.event,
            item.minuteInfo
          )
      )
      .sort(
        (a, b) =>
          a.minute -
          b.minute
      );


  if (
    goals.length < 1
  ) {
    return null;
  }


  const first =
    goals[0];


  return {
    minute:
      first.minute,

    minute_display:
      first.event?.minute ??
      null,

    score:
      first.event?.score ??
      null,

    participant:
      first.event?.participant ??
      null,

    kind:
      first.event?.kind ??
      first.event?.type ??
      "Goal"
  };
}


// ============================================================
// DF_SUI EVENT PARSER
// ============================================================

function parseDfSuiEvents(
  text
) {

  const events = [];

  const fields =
    String(
      text || ""
    ).split("¬");


  let context = {
    section: null,
    ia: null,
    minute: null,
    home_score: null,
    away_score: null
  };


  let current = {};


  function finishCurrent() {

    const kind =
      cleanDfSuiValue(
        current.IK
      );


    if (!kind) {

      current = {};

      return;
    }


    events.push(
      {
        kind,
        type:
          kind,
        minute:
          context.minute,
        section:
          context.section,
        ia:
          context.ia,
        participant:
          cleanDfSuiValue(
            current.IF
          ),
        participant_code:
          cleanDfSuiValue(
            current.IE
          ),
        participant_id:
          cleanDfSuiValue(
            current.IM
          ),
        participant_url:
          cleanDfSuiValue(
            current.IU
          ),
        score: {
          home:
            numberOrNull(
              context.home_score
            ),
          away:
            numberOrNull(
              context.away_score
            )
        }
      }
    );


    current = {};
  }


  for (
    const rawField of fields
  ) {

    if (!rawField) {
      continue;
    }


    const field =
      String(
        rawField
      ).replace(
        /^~/,
        ""
      );


    const i =
      field.indexOf(
        "÷"
      );


    if (
      i === -1
    ) {
      continue;
    }


    const key =
      field
        .slice(
          0,
          i
        )
        .trim();


    const value =
      field.slice(
        i + 1
      );


    if (
      key === "AC"
    ) {

      if (current.IK) {
        finishCurrent();
      }

      context.section =
        cleanDfSuiValue(
          value
        );

      continue;
    }


    if (
      key === "IA"
    ) {

      if (current.IK) {
        finishCurrent();
      }

      context.ia =
        cleanDfSuiValue(
          value
        );

      continue;
    }


    if (
      key === "IB"
    ) {

      if (current.IK) {
        finishCurrent();
      }

      context.minute =
        cleanDfSuiValue(
          value
        );

      continue;
    }


    if (
      key === "INX"
    ) {

      context.home_score =
        cleanDfSuiValue(
          value
        );

      continue;
    }


    if (
      key === "IOX"
    ) {

      context.away_score =
        cleanDfSuiValue(
          value
        );

      continue;
    }


    if (
      key === "IE" &&
      current.IK
    ) {

      finishCurrent();
    }


    if (
      key === "IE" ||
      key === "IF" ||
      key === "IU" ||
      key === "ICT" ||
      key === "IK" ||
      key === "IM"
    ) {

      current[
        key
      ] =
        value;
    }
  }


  if (
    current.IK
  ) {

    finishCurrent();
  }


  return {
    events
  };
}


// ============================================================
// DF_SUI GOAL FILTER
// ============================================================

function isConfirmedDfSuiGoal(
  event
) {

  const kind =
    String(
      event?.kind ||
      event?.type ||
      ""
    )
      .trim()
      .toLowerCase();


  if (!kind) {
    return false;
  }


  if (
    kind.includes(
      "disallowed"
    ) ||
    kind.includes(
      "cancelled"
    ) ||
    kind.includes(
      "canceled"
    ) ||
    kind.includes(
      "var overturn"
    )
  ) {

    return false;
  }


  return (
    kind === "goal" ||
    kind === "own goal" ||
    kind === "penalty goal"
  );
}


// ============================================================
// DF_SUI MINUTE PARSER
// Examples: 32' => 32, 45+2' => 47
// ============================================================

function parseDfSuiMinuteInfo(
  value
) {

  const raw =
    String(
      value ?? ""
    ).trim();

  const text =
    raw.replace(
      /['’"]/g,
      ""
    );

  if (!text) {
    return null;
  }

  const plus =
    text.match(
      /^(\d+)\s*\+\s*(\d+)$/
    );

  if (plus) {

    const base =
      Number(plus[1]);

    const added =
      Number(plus[2]);

    if (
      Number.isFinite(base) &&
      Number.isFinite(added)
    ) {
      return {
        raw,
        base,
        added,
        effective:
          base + added,
        stoppage: true
      };
    }
  }

  const direct =
    Number(
      text.match(/\d+/)?.[0]
    );

  if (!Number.isFinite(direct)) {
    return null;
  }

  return {
    raw,
    base: direct,
    added: 0,
    effective: direct,
    stoppage: false
  };
}


function isFirstHalfDfSuiEvent(
  event,
  minuteInfo
) {

  if (!minuteInfo) {
    return false;
  }

  const sectionText =
    [
      event?.section,
      event?.ia
    ]
      .map(
        value =>
          String(value ?? "")
            .trim()
            .toUpperCase()
      )
      .filter(Boolean)
      .join(" ");

  // Explicit second-half context always wins.
  if (
    /(^|\s)(2H|2ND HALF|SECOND HALF|2P)(\s|$)/.test(
      sectionText
    )
  ) {
    return false;
  }

  // V6.7.10.5:
  // Explicit FIRST-HALF context is stronger than the raw displayed
  // minute. Some feeds can expose stoppage as direct 46/47/etc
  // instead of 45+N. Accept it only when the event context itself
  // explicitly says first half.
  const explicitFirstHalf =
    /(^|\s)(1H|1ST HALF|FIRST HALF|1P)(\s|$)/.test(
      sectionText
    );

  if (
    explicitFirstHalf &&
    minuteInfo.effective <= 60
  ) {
    return true;
  }

  // Flashscore-style 45+N is first-half stoppage time.
  if (
    minuteInfo.stoppage === true &&
    minuteInfo.base === 45
  ) {
    return true;
  }

  // Normal first-half clock.
  if (
    minuteInfo.stoppage === false &&
    minuteInfo.effective <= 45
  ) {
    return true;
  }

  // A direct 46/47/50 is intentionally NOT treated as 1H.
  // This prevents 2H events from becoming false 1H GOAL HITs.
  return false;
}


function parseDfSuiMinute(
  value
) {

  return (
    parseDfSuiMinuteInfo(
      value
    )?.effective ??
    null
  );
}


function cleanDfSuiValue(
  value
) {

  const text =
    String(
      value ??
      ""
    ).trim();


  return text || null;
}


// ============================================================
// SECOND HALF DETECTION
// ============================================================

function isSecondHalfStarted(m) {

  const values = [
    m?.period,
    m?.status,
    m?.status_type,
    m?.match_status,
    m?.state,
    m?.phase
  ];

  for (
    const value of values
  ) {

    if (
      hasSecondHalfValue(
        value
      )
    ) {
      return true;
    }
  }


  const nestedValues = [
    m?.period?.type,
    m?.period?.name,
    m?.period?.short,
    m?.period?.long,
    m?.status?.type,
    m?.status?.name,
    m?.status?.short,
    m?.status?.long,
    m?.match_status?.type,
    m?.match_status?.name,
    m?.match_status?.short,
    m?.match_status?.long,
    m?.state?.type,
    m?.state?.name,
    m?.state?.short,
    m?.state?.long,
    m?.phase?.type,
    m?.phase?.name,
    m?.phase?.short,
    m?.phase?.long
  ];


  for (
    const value of nestedValues
  ) {

    if (
      hasSecondHalfValue(
        value
      )
    ) {
      return true;
    }
  }


  return false;
}


function hasSecondHalfValue(
  value
) {

  const text =
    String(
      value || ""
    )
      .toUpperCase()
      .trim();

  if (!text)
    return false;


  return (
    text === "2H" ||
    text === "2ND HALF" ||
    text === "2ND HALF." ||
    text === "SECOND" ||
    text === "SECOND HALF" ||
    text === "SECOND-HALF" ||
    text === "SECOND_HALF" ||
    text === "2ND_HALF" ||
    text === "2H STARTED" ||
    text === "SECOND HALF STARTED" ||
    text.includes(
      "SECOND HALF"
    ) ||
    text.includes(
      "2ND HALF"
    )
  );
}


// ============================================================
// REAL GOAL MINUTE
// ============================================================

function getRealGoalMinute(
  m,
  entryHome,
  entryAway,
  entryMinute,
  currentMinute
) {

  const candidates = [];


  if (
    Array.isArray(
      m?.goals
    )
  ) {
    candidates.push(
      ...m.goals
    );
  }


  if (
    Array.isArray(
      m?.events
    )
  ) {
    candidates.push(
      ...m.events
    );
  }


  if (
    Array.isArray(
      m?.incidents
    )
  ) {
    candidates.push(
      ...m.incidents
    );
  }


  if (
    Array.isArray(
      m?.goal_events
    )
  ) {
    candidates.push(
      ...m.goal_events
    );
  }


  const validGoals = [];


  for (
    const event of candidates
  ) {

    if (
      !event ||
      typeof event !==
        "object"
    ) {
      continue;
    }


    if (
      !isGoalEvent(event)
    )
      continue;


    const minute =
      extractEventMinute(
        event
      );


    if (
      minute === null
    )
      continue;


    if (
      minute <= 0 ||
      minute > 130
    ) {
      continue;
    }


    if (
      minute <= entryMinute
    ) {
      continue;
    }


    validGoals.push(
      minute
    );
  }


  if (
    validGoals.length > 0
  ) {

    validGoals.sort(
      (a, b) =>
        a - b
    );

    return validGoals[0];
  }


  if (
    currentMinute >
      entryMinute &&
    currentMinute <= 45
  ) {

    return currentMinute;
  }


  return null;
}


function isGoalEvent(event) {

  const values = [
    event?.type,
    event?.event_type,
    event?.incident_type,
    event?.incidentType,
    event?.kind,
    event?.name,
    event?.description,
    event?.action,
    event?.incident,
    event?.event
  ];


  for (
    const value of values
  ) {

    const text =
      String(
        value || ""
      )
        .toLowerCase()
        .trim();


    if (
      text === "goal" ||
      text === "goals" ||
      text.includes(
        "goal"
      )
    ) {
      return true;
    }
  }


  if (
    event?.is_goal === true ||
    event?.isGoal === true ||
    event?.goal === true
  ) {
    return true;
  }


  return false;
}


function extractEventMinute(
  event
) {

  const values = [
    event?.minute,
    event?.minute_display,
    event?.minuteDisplay,
    event?.match_minute,
    event?.incident_minute,
    event?.time_minute
  ];


  for (
    const value of values
  ) {

    const minute =
      parseMinuteValue(
        value
      );


    if (
      minute !== null
    )
      return minute;
  }


  const directTime =
    parseMinuteValue(
      event?.time
    );


  if (
    directTime !== null
  ) {
    return directTime;
  }


  const nested = [
    event?.time,
    event?.match_time,
    event?.clock
  ];


  for (
    const value of nested
  ) {

    if (
      !value ||
      typeof value !==
        "object"
    ) {
      continue;
    }


    const minute =
      parseMinuteValue(
        value?.minute ??
        value?.display ??
        value?.value
      );


    if (
      minute !== null
    ) {
      return minute;
    }
  }


  return null;
}


function parseMinuteValue(
  value
) {

  if (
    value === null ||
    value === undefined
  ) {
    return null;
  }


  if (
    typeof value ===
      "number"
  ) {

    return Number.isFinite(
      value
    )
      ? Math.floor(
          value
        )
      : null;
  }


  const text =
    String(
      value
    ).trim();


  if (!text)
    return null;


  const apostrophe =
    text.match(
      /^(\d{1,3})\s*['′]/
    );


  if (
    apostrophe
  ) {
    return Number(
      apostrophe[1]
    );
  }


  const clock =
    text.match(
      /^(\d{1,3}):(\d{1,2})/
    );


  if (
    clock
  ) {
    return Number(
      clock[1]
    );
  }


  const added =
    text.match(
      /^(\d{1,3})\s*\+\s*(\d{1,2})/
    );


  if (
    added
  ) {

    return (
      Number(
        added[1]
      ) +
      Number(
        added[2]
      )
    );
  }


  const plain =
    text.match(
      /^(\d{1,3})$/
    );


  if (
    plain
  ) {
    return Number(
      plain[1]
    );
  }


  return null;
}


// ============================================================
// LIVE PERIOD — /entries V6.7.2
// ============================================================

function normalizeLivePeriod(
  m
) {

  const values = [
    m?.period,
    m?.phase,
    m?.status,
    m?.status_type,
    m?.match_status,
    m?.state
  ];

  for (
    const value of values
  ) {

    const text =
      String(
        value ?? ""
      )
        .trim()
        .toUpperCase();

    if (!text)
      continue;

    if (
      text === "1H" ||
      text === "1ST HALF" ||
      text === "FIRST HALF" ||
      text === "1P"
    ) {
      return "1H";
    }

    if (
      text === "HT" ||
      text === "HALFTIME" ||
      text === "HALF TIME" ||
      text === "HALF-TIME"
    ) {
      return "HT";
    }

    if (
      text === "2H" ||
      text === "2ND HALF" ||
      text === "SECOND HALF" ||
      text === "2P"
    ) {
      return "2H";
    }

    if (
      text === "FT" ||
      text === "FINISHED" ||
      text === "FULL TIME" ||
      text === "FULL-TIME"
    ) {
      return "FT";
    }
  }

  return null;
}


// ============================================================
// FIRST HALF FINISHED
// ============================================================

function isFirstHalfFinished(m) {

  const values = [
    m?.status,
    m?.status_type,
    m?.match_status,
    m?.state,
    m?.phase,
    m?.period
  ];


  for (
    const value of values
  ) {

    if (
      hasHalfTimeValue(
        value
      )
    ) {
      return true;
    }
  }


  const nestedValues = [
    m?.status?.type,
    m?.status?.name,
    m?.status?.short,
    m?.status?.long,
    m?.match_status?.type,
    m?.match_status?.name,
    m?.match_status?.short,
    m?.match_status?.long,
    m?.state?.type,
    m?.state?.name,
    m?.state?.short,
    m?.state?.long
  ];


  for (
    const value of nestedValues
  ) {

    if (
      hasHalfTimeValue(
        value
      )
    ) {
      return true;
    }
  }


  return false;
}


function hasHalfTimeValue(
  value
) {

  const text =
    String(
      value || ""
    )
      .toUpperCase()
      .trim();


  return (
    text === "HT" ||
    text === "HALFTIME" ||
    text === "HALF TIME" ||
    text === "HALF-TIME" ||
    text === "1H FINISHED" ||
    text === "FIRST HALF FINISHED" ||
    text === "END OF FIRST HALF" ||
    text === "END OF 1H" ||
    text === "1H END"
  );
}


// ============================================================
// CLOUDBET ODDS — HUNTER ENTRY
// MATCHER V7.3.1 FAST_HUNTER
//
// Matcher already reads Cloudbet directly.
// Tracker only consumes secure match + exact odds.
//
// BEST EFFORT:
// Any failure returns null.
// Hunter ENTRY is NEVER blocked.
// ============================================================

async function getCloudbetOddsForHunter(
  env,
  m,
  hunterScore
) {

  if (!env.MATCHER) {
    return {
      success: false,
      matcher_reason: "MATCHER_BINDING_MISSING",
      matcher_attempts: 0,
      event_id: null
    };
  }

  const split = splitHunterMatchName(m?.match || m?.name || "");
  const home = String(
    m?.home ?? m?.homeTeam ?? m?.home_name ?? m?.home?.name ?? split.home ?? ""
  ).trim();
  const away = String(
    m?.away ?? m?.awayTeam ?? m?.away_name ?? m?.away?.name ?? split.away ?? ""
  ).trim();

  if (!home || !away) {
    return {
      success: false,
      matcher_reason: "HUNTER_TEAMS_MISSING",
      matcher_attempts: 0,
      event_id: null
    };
  }

  const hunterSignal = [{
    type: "HUNTER_ENTRY",
    signal: "HUNTER_ENTRY",
    match: m?.match ?? `${home} - ${away}`,
    match_id: m?.id ?? null,
    home,
    away,
    league: m?.league ?? m?.tournament ?? m?.competition ?? null,
    competition: m?.competition ?? m?.league ?? m?.tournament ?? null,
    country: m?.country ?? null,
    entry_minute: Number(m?.minute ?? 0),
    current_minute: Number(m?.minute ?? 0),
    hunter_score: hunterScore
  }];

  const matcherPath =
    "/match?threshold=0.45&signals=" +
    encodeURIComponent(JSON.stringify(hunterSignal));

  let lastDiagnostic = {
    success: false,
    event_id: null,
    matcher_reason: "MATCHER_NO_RESULT",
    matcher_attempts: 0,
    classification: null,
    match_mode: null,
    cloudbet_minute: null,
    minute_difference: null,
    candidate_evaluations: null,
    minute_candidates: null,
    best_candidate: null
  };

  for (let attempt = 1; attempt <= MATCHER_ENTRY_ATTEMPTS; attempt++) {
    try {
      const matcherResponse = await env.MATCHER.fetch(
        new Request("https://matcher.internal" + matcherPath, {
          method: "GET",
          headers: { "Accept": "application/json" }
        })
      );

      if (!matcherResponse.ok) {
        const text = await matcherResponse.text();
        lastDiagnostic = {
          ...lastDiagnostic,
          matcher_reason: "MATCHER_HTTP_" + matcherResponse.status,
          matcher_attempts: attempt,
          matcher_error: text.substring(0, 160)
        };
      } else {
        const matcherData = await matcherResponse.json();
        const hunterResults = Array.isArray(matcherData?.hunter_results)
          ? matcherData.hunter_results
          : [];
        const result = hunterResults.find(item =>
          String(item?.signal?.match_id ?? "") === String(m?.id ?? "")
        ) ?? hunterResults[0] ?? null;

        const diagnostics = result?.diagnostics ?? matcherData?.diagnostics ?? {};
        const scoring = result?.matcher_scoring ?? {};

        lastDiagnostic = {
          success: false,
          event_id: result?.cloudbet?.event_id ?? result?.cloudbet?.id ?? null,
          matcher_reason:
            result?.reason ??
            matcherData?.reason ??
            (matcherData?.success === true ? "MATCHER_NO_SECURE_MATCH" : "MATCHER_SUCCESS_FALSE"),
          matcher_attempts: attempt,
          classification: result?.classification ?? null,
          match_mode: result?.matchMode ?? result?.match_mode ?? null,
          cloudbet_minute:
            diagnostics?.cloudbet_minute ?? result?.cloudbet?.minute ?? null,
          minute_difference:
            diagnostics?.minute_difference ?? null,
          candidate_evaluations:
            diagnostics?.candidate_evaluations ?? null,
          minute_candidates:
            diagnostics?.minute_candidates ?? null,
          best_candidate:
            diagnostics?.best_candidate ?? diagnostics?.best ?? null,
          matcher_score: numberOrNull(scoring?.total),
          home_score: numberOrNull(scoring?.home_score),
          away_score: numberOrNull(scoring?.away_score)
        };

        const secure =
          matcherData?.success === true &&
          result?.status === "MATCH" &&
          result?.classification === "CONFIDENT_MATCH" &&
          result?.security?.secure_match === true &&
          lastDiagnostic.event_id !== null;

        if (secure) {
          const odds = result?.odds ?? null;
          const rawPrice = numberOrNull(odds?.price ?? odds?.raw_price);
          const selectionStatus = String(
            odds?.selection_status ?? odds?.status ?? ""
          ).trim().toUpperCase();
          const oddsAvailable =
            odds?.available === true &&
            rawPrice !== null && rawPrice > 1 &&
            (!selectionStatus || selectionStatus === "SELECTION_ENABLED");

          return {
            ...lastDiagnostic,
            success: true,
            matcher_reason: result?.reason ?? "CONFIDENT_MATCH",
            match: result?.cloudbet?.match ?? null,
            cloudbet_status: result?.cloudbet?.status ?? null,
            price: oddsAvailable ? rawPrice : null,
            odds_available: oddsAvailable,
            selection_status: selectionStatus || null,
            max_stake: oddsAvailable ? numberOrNull(odds?.max_stake ?? odds?.maxStake) : null,
            min_stake: oddsAvailable ? numberOrNull(odds?.min_stake ?? odds?.minStake) : null,
            probability: oddsAvailable ? numberOrNull(odds?.probability) : null,
            market_url: odds?.market_url ?? odds?.marketUrl ??
              "soccer.total_goals_period_first_half/over?total=0.5",
            secure_match: true
          };
        }
      }
    } catch (error) {
      lastDiagnostic = {
        ...lastDiagnostic,
        matcher_reason: "MATCHER_EXCEPTION",
        matcher_attempts: attempt,
        matcher_error: error?.message || String(error)
      };
    }

    // Retry only after a failed strict lookup. No thresholds/names are relaxed.
    if (attempt < MATCHER_ENTRY_ATTEMPTS) {
      await new Promise(resolve => setTimeout(resolve, MATCHER_RETRY_DELAY_MS));
    }
  }

  console.log(
    "CLOUDBET MATCHER UNMATCHED",
    m?.match || "",
    lastDiagnostic.matcher_reason,
    "attempts=" + lastDiagnostic.matcher_attempts
  );

  return lastDiagnostic;
}


// ============================================================
// V6.7.9.2 — AI MATCHER PARALLEL RESCUE
// ============================================================
function buildAiHunterPayload(m, hunterScore) {
  const rawMatch = m?.match || m?.name || "";
  const split = splitHunterMatchName(rawMatch);
  const home = String(m?.home ?? m?.homeTeam ?? m?.home_name ?? m?.home?.name ?? split.home ?? "").trim();
  const away = String(m?.away ?? m?.awayTeam ?? m?.away_name ?? m?.away?.name ?? split.away ?? "").trim();
  return {
    type: "HUNTER_ENTRY", signal: "HUNTER_ENTRY", match_id: m?.id ?? null,
    match: rawMatch || `${home} - ${away}`, match_name: rawMatch || `${home} - ${away}`,
    home, away,
    competition: m?.competition ?? m?.league ?? m?.tournament ?? null,
    league: m?.league ?? m?.tournament ?? m?.competition ?? null,
    country: m?.country ?? null,
    entry_minute: numberOrNull(m?.minute), current_minute: numberOrNull(m?.minute),
    hunter_score: numberOrNull(hunterScore),
    score: { home: numberOrNull(m?.score?.home) ?? 0, away: numberOrNull(m?.score?.away) ?? 0 },
    resolve_mode: "FALLBACK_SEARCH"
  };
}

async function getAiMatchForHunter(env, m, hunterScore) {
  if (!env.AI_MATCHER) return { success:false, accepted:false, event_id:null, confidence:null, reason:"AI_MATCHER_BINDING_MISSING", source:"AI" };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await env.AI_MATCHER.fetch(new Request("https://ai-matcher.internal/resolve", {
      method:"POST", headers:{"content-type":"application/json","accept":"application/json"},
      body:JSON.stringify(buildAiHunterPayload(m,hunterScore)), signal:controller.signal
    }));
    const rawText = await response.text();
    let data = null;
    try { data = rawText ? JSON.parse(rawText) : null; }
    catch { return { success:false, accepted:false, event_id:null, confidence:null, reason:"AI_MATCHER_INVALID_JSON", source:"AI" }; }
    if (!response.ok || data?.success !== true) return { success:false, accepted:false, event_id:null, confidence:null, reason:data?.error || `AI_MATCHER_HTTP_${response.status}`, source:"AI" };
    const result = data?.result ?? {};
    const rawId = result?.event_id ?? result?.candidate?.event_id ?? result?.candidate?.id ?? null;
    const eventId = rawId == null || String(rawId).trim()==="" ? null : String(rawId).trim();
    const confidence = numberOrNull(result?.confidence);
    const categoryGuardOk = result?.category_guard?.ok === true;
    const accepted = result?.accepted === true && eventId !== null && confidence !== null && confidence >= 0.90 && categoryGuardOk;
    return {
      success:accepted, accepted, event_id:accepted ? eventId : null,
      diagnostic_candidate_event_id:eventId,
      diagnostic_candidate_match:result?.cloudbet_match ?? result?.candidate?.match ?? null,
      diagnostic_ai_accepted:result?.accepted === true,
      match:accepted ? (result?.cloudbet_match ?? result?.candidate?.match ?? null) : null,
      confidence, category_guard_ok:categoryGuardOk,
      reason:accepted ? (result?.reason || "AI_MATCH_ACCEPTED") :
        (confidence !== null && confidence < 0.90 ? "AI_CONFIDENCE_BELOW_090" :
        (!categoryGuardOk ? "AI_CATEGORY_GUARD_FAILED" : (result?.reason || "AI_MATCH_NOT_ACCEPTED"))),
      source:"AI"
    };
  } catch(error) {
    return { success:false, accepted:false, event_id:null, confidence:null,
      reason:error?.name === "AbortError" ? "AI_MATCHER_TIMEOUT" : "AI_MATCHER_EXCEPTION",
      error:error?.message || String(error), source:"AI" };
  } finally { clearTimeout(timeout); }
}

function aiMatchToCloudbetResult(ai) {
  if (ai?.success !== true || ai?.accepted !== true || !ai?.event_id || numberOrNull(ai?.confidence) === null || Number(ai?.confidence) < 0.90 || ai?.category_guard_ok !== true) {
    return { success:false, event_id:null, match:null, matcher_reason:ai?.reason || "AI_NO_MATCH", matcher_attempts:0, matcher_score:null, match_source:"AI", ai_confidence:numberOrNull(ai?.confidence), secure_match:false };
  }
  return {
    success:true, event_id:String(ai.event_id), match:ai?.match ?? null,
    matcher_reason:ai?.reason || "AI_MATCHED", matcher_attempts:0,
    matcher_score:numberOrNull(ai?.confidence), secure_match:true, match_source:"AI",
    ai_confidence:numberOrNull(ai?.confidence), price:null, odds_available:false,
    max_stake:null, min_stake:null, probability:null, selection_status:null,
    market_url:"soccer.total_goals_period_first_half/over?total=0.5"
  };
}

async function resolveParallelMatchForHunter(env, m, hunterScore) {
  // BOTH start before either is awaited.
  const mechanicalPromise = getCloudbetOddsForHunter(env,m,hunterScore);
  const aiPromise = getAiMatchForHunter(env,m,hunterScore);
  let mechanical;
  try { mechanical = await mechanicalPromise; }
  catch(error) { mechanical={success:false,event_id:null,matcher_reason:"MATCHER_EXCEPTION",matcher_attempts:0,matcher_error:error?.message||String(error)}; }
  if (mechanical?.success === true && mechanical?.event_id) {
    return {...mechanical,match_source:"MECHANICAL",ai_started_in_parallel:true,
      ai_diagnostic_status:"STARTED_NOT_AWAITED"};
  }
  let ai;
  try { ai = await aiPromise; }
  catch(error) { ai={success:false,accepted:false,event_id:null,confidence:null,reason:"AI_MATCHER_EXCEPTION",error:error?.message||String(error)}; }
  if (ai?.success === true && ai?.accepted === true && ai?.event_id) {
    return {...aiMatchToCloudbetResult(ai),mechanical_reason:mechanical?.matcher_reason??"MATCHER_NO_MATCH",mechanical_attempts:mechanical?.matcher_attempts??0,ai_started_in_parallel:true,
      ai_candidate_event_id:ai?.diagnostic_candidate_event_id??null,ai_candidate_match:ai?.diagnostic_candidate_match??null,ai_category_guard_ok:ai?.category_guard_ok??null};
  }
  return {
    success:false,event_id:null,match:null,
    matcher_reason:ai?.reason ?? mechanical?.matcher_reason ?? "MATCHERS_NO_MATCH",
    matcher_attempts:mechanical?.matcher_attempts??0,
    mechanical_reason:mechanical?.matcher_reason??null,ai_reason:ai?.reason??null,
    ai_confidence:numberOrNull(ai?.confidence),secure_match:false,match_source:"UNMATCHED",ai_started_in_parallel:true,
    ai_candidate_event_id:ai?.diagnostic_candidate_event_id??null,
    ai_candidate_match:ai?.diagnostic_candidate_match??null,
    ai_category_guard_ok:ai?.category_guard_ok??null,
    ai_raw_accepted:ai?.diagnostic_ai_accepted??null,
    mechanical_candidate_event_id:mechanical?.best_event_id??null,
    mechanical_candidate_match:mechanical?.best_match??null,
    selection_status:mechanical?.selection_status??null
  };
}

// V6.7.10.47 — persistent ENTRY matching audit (diagnostic only).
// Only runs for the existing live-eligible entry path. Never changes acceptance or betting.
async function saveHunterEntryMatchAudit(env, signal, matched) {
  try {
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS hunter_entry_match_audit_v47 (
      signal_id TEXT PRIMARY KEY, match_id TEXT, match_name TEXT,
      entry_time TEXT, entry_minute INTEGER, hunter_score REAL,
      checked_at TEXT NOT NULL, match_source TEXT, matched INTEGER NOT NULL DEFAULT 0,
      event_id TEXT, cloudbet_match TEXT, entry_odds REAL,
      odds_available INTEGER, selection_status TEXT,
      matcher_reason TEXT, mechanical_reason TEXT, matcher_attempts INTEGER,
      ai_reason TEXT, ai_confidence REAL, ai_category_guard_ok INTEGER,
      ai_candidate_event_id TEXT, ai_candidate_match TEXT,
      ai_raw_accepted INTEGER, ai_diagnostic_status TEXT,
      mechanical_candidate_event_id TEXT, mechanical_candidate_match TEXT,
      diagnostic_json TEXT
    )`).run();
    const v = matched ?? {};
    const tri = x => x == null ? null : (x === true ? 1 : 0);
    const diagnostic = {
      matcher_error: v.matcher_error ?? null,
      ai_started_in_parallel: v.ai_started_in_parallel ?? null,
      secure_match: v.secure_match ?? null,
      market_url: v.market_url ?? null,
      mechanical_attempts: v.mechanical_attempts ?? null
    };
    await env.DB.prepare(`INSERT OR REPLACE INTO hunter_entry_match_audit_v47 (
      signal_id, match_id, match_name, entry_time, entry_minute, hunter_score,
      checked_at, match_source, matched, event_id, cloudbet_match, entry_odds,
      odds_available, selection_status, matcher_reason, mechanical_reason, matcher_attempts,
      ai_reason, ai_confidence, ai_category_guard_ok, ai_candidate_event_id,
      ai_candidate_match, ai_raw_accepted, ai_diagnostic_status,
      mechanical_candidate_event_id, mechanical_candidate_match, diagnostic_json
    ) VALUES (${Array(27).fill('?').join(',')})`).bind(
      String(signal.id), String(signal.match_id), signal.match_name ?? null,
      signal.entry_time ?? null, signal.entry_minute ?? null, signal.hunter_score ?? null,
      new Date().toISOString(), v.match_source ?? 'LOOKUP_ERROR',
      v.success === true && !!v.event_id ? 1 : 0,
      v.event_id == null ? null : String(v.event_id), v.match ?? null,
      numberOrNull(v.price), tri(v.odds_available), v.selection_status ?? null,
      v.matcher_reason ?? null, v.mechanical_reason ?? null, v.matcher_attempts ?? null,
      v.ai_reason ?? null, numberOrNull(v.ai_confidence), tri(v.ai_category_guard_ok),
      v.ai_candidate_event_id == null ? null : String(v.ai_candidate_event_id),
      v.ai_candidate_match ?? null, tri(v.ai_raw_accepted),
      v.ai_diagnostic_status ?? null,
      v.mechanical_candidate_event_id == null ? null : String(v.mechanical_candidate_event_id),
      v.mechanical_candidate_match ?? null, JSON.stringify(diagnostic)
    ).run();
  } catch (e) {
    console.error('HUNTER_ENTRY_MATCH_AUDIT_V47_ERROR', e?.message ?? String(e));
  }
}

// ============================================================
// MATCH NAME SPLIT FOR MATCHER
// ============================================================

function splitHunterMatchName(
  value
) {

  const text =
    String(
      value || ""
    ).trim();


  if (!text) {

    return {
      home: null,
      away: null
    };
  }


  const separators = [
    " - ",
    " v ",
    " vs ",
    " VS ",
    " @ "
  ];


  for (
    const separator of
      separators
  ) {

    const index =
      text.indexOf(
        separator
      );


    if (
      index >= 0
    ) {

      return {
        home:
          text
            .slice(
              0,
              index
            )
            .trim(),

        away:
          text
            .slice(
              index +
              separator.length
            )
            .trim()
      };
    }
  }


  return {
    home: null,
    away: null
  };
}


// ============================================================
// BET WORKER PREFLIGHT — TELEGRAM ONLY
//
// Bet Worker V7.3.1 remains the ONLY authority for BET READY.
// Tracker does NOT duplicate:
// - current market / selection verification
// - current odds refresh
// - account authentication
// - balance
// - min/max stake
//
// IMPORTANT:
// This is READ/DRY-RUN preflight only.
// It NEVER places a real wager.
// Any failure returns NOT READY and never blocks Hunter ENTRY.
// ============================================================

async function getBetReadyForHunter(
  env,
  m,
  cloudbet
) {

  const eventId =
    cloudbet?.event_id ??
    null;


  if (!env.BET_WORKER) {

    return {
      checked: false,
      ready: false,
      reason:
        "BET_WORKER_BINDING_MISSING",
      action:
        "NOT_CHECKED",
      current_odds:
        null,
      max_stake:
        null,
      account_balance:
        null
    };
  }


  try {

    // V6.7.6:
//
// 1. DAILY REPORT: OPEN count
// 2. DAILY REPORT: average real Cloudbet ENTRY odds
// 3. DAILY REPORT: break-even odds
// 4. DAILY REPORT: exact P/L from each resolved signal with known entry_odds
// 5. DAILY REPORT: ROI based only on resolved signals with known entry_odds
// 6. Minute groups include OPEN / Avg odds / Break-even / P/L / ROI
// 7. Missing odds are excluded from financial P/L/ROI, never invented
// 8. Hunter / Matcher / Bet Worker / tracking logic unchanged
//
// V6.7.5:
//
    // Send THIS exact matched event directly to Bet Worker.
    // No general /run and no search through ready/pending/skipped arrays.
    const rawMatch =
      m?.match ??
      m?.name ??
      null;

    const split =
      splitHunterMatchName(
        rawMatch
      );

    const oldMatcherEventId =
      eventId === null ||
      eventId === undefined ||
      String(eventId).trim() === ""
        ? null
        : String(eventId);

    const oldMatcherSecure =
      cloudbet?.success === true &&
      oldMatcherEventId !== null;

    const payload = {
      event_id:
        oldMatcherEventId,

      // V6.7.8 — synchronize deterministic matcher with AI matcher.
      // A secure old-matcher event becomes an identity lock.
      matcher_sync: {
        old_matcher_event_id:
          oldMatcherEventId,
        old_matcher_locked:
          oldMatcherSecure,
        old_matcher_score:
          numberOrNull(
            cloudbet?.matcher_score
          ),
        ai_mode:
          oldMatcherSecure
            ? "VERIFY_LOCKED_EVENT"
            : "FALLBACK_SEARCH"
      },

      match_id:
        m?.id ??
        m?.match_id ??
        null,

      match:
        rawMatch,

      match_name:
        rawMatch,

      home:
        m?.home ??
        split.home ??
        null,

      away:
        m?.away ??
        split.away ??
        null,

      competition:
        m?.league ??
        m?.tournament ??
        m?.competition ??
        null,

      league:
        m?.league ??
        m?.tournament ??
        m?.competition ??
        null,

      entry_minute:
        numberOrNull(
          m?.minute
        ),

      hunter_score:
        numberOrNull(
          m?.goal_signal?.score ??
          m?.hunter_score
        ),

      entry_odds:
        numberOrNull(
          cloudbet?.entry_odds
        ),

      max_stake:
        numberOrNull(
          cloudbet?.max_stake
        ),

      matcher_score:
        numberOrNull(
          cloudbet?.matcher_score
        )
    };


    const response =
      await env.BET_WORKER.fetch(
        new Request(
          "https://bet-worker.internal/preflight",
          {
            method:
              "POST",

            headers: {
              "Accept":
                "application/json",

              "Content-Type":
                "application/json"
            },

            body:
              JSON.stringify(
                payload
              )
          }
        )
      );


    if (!response.ok) {

      const responseText =
        await response.text();

      return {
        checked: false,
        ready: false,
        reason:
          "BET_WORKER_HTTP_" +
          response.status +
          (
            responseText
              ? " | " +
                responseText.substring(
                  0,
                  160
                )
              : ""
          ),
        action:
          "ERROR",
        current_odds:
          null,
        max_stake:
          null,
        account_balance:
          null
      };
    }


    const data =
      await response.json();


    if (
      data?.success !== true
    ) {

      return {
        checked:
          true,

        ready:
          false,

        reason:
          data?.reason ??
          data?.error ??
          "BET_WORKER_SUCCESS_FALSE",

        action:
          data?.action ??
          "ERROR",

        current_odds:
          numberOrNull(
            data?.current_odds
          ),

        max_stake:
          numberOrNull(
            data?.max_stake
          ),

        account_balance:
          numberOrNull(
            data?.account_balance ??
            data?.account?.balance
          ),

        event_id:
          data?.event_id ??
          null,

        cloudbet_match:
          data?.ai_match?.cloudbet_match ??
          null,

        ai_confidence:
          numberOrNull(
            data?.ai_match?.confidence
          )
      };
    }


    return {
      checked:
        true,

      ready:
        data?.ready ===
          true,

      reason:
        data?.reason ??
        (
          data?.ready === true
            ? "ALL_PREFLIGHT_CHECKS_PASSED"
            : "PREFLIGHT_NOT_READY"
        ),

      action:
        data?.action ??
        (
          data?.ready === true
            ? "READY_TO_BET"
            : "NOT_READY"
        ),

      current_odds:
        numberOrNull(
          data?.current_odds
        ),

      max_stake:
        numberOrNull(
          data?.max_stake
        ),

      account_balance:
        numberOrNull(
          data?.account_balance ??
          data?.account?.balance
        ),

      event_id:
        data?.event_id ??
        null,

      cloudbet_match:
        data?.ai_match?.cloudbet_match ??
        null,

      ai_confidence:
        numberOrNull(
          data?.ai_match?.confidence
        )
    };


  } catch (error) {

    return {
      checked:
        false,

      ready:
        false,

      reason:
        "BET_WORKER_ERROR: " +
        (
          error?.message ||
          String(error)
        ),

      action:
        "ERROR",

      current_odds:
        null,

      max_stake:
        null,

      account_balance:
        null
    };
  }
}


// ============================================================
// CREATE HUNTER ENTRY
// ============================================================

async function createHunterEntry(
  env,
  m,
  now,
  local,
  trackingMap,
  hunterScore
) {

  const id =
    String(
      m?.id || ""
    );


  if (!id)
    return;


  if (
    trackingMap.has(id)
  ) {
    return;
  }


  const minute =
    Number(
      m?.minute ?? 0
    );


  const requiredScore =
    getTrackingHunterScore(
      minute
    );


  if (
    requiredScore === null
  ) {
    return;
  }


  if (
    hunterScore <
      requiredScore
  ) {
    return;
  }


  const home =
    Number(
      m?.score?.home ?? 0
    );


  const away =
    Number(
      m?.score?.away ?? 0
    );


  const matchName =
    m?.match ||
    "Unknown match";


  const league =
    m?.league ||
    m?.tournament ||
    m?.competition ||
    "LIVE";


  const goalPressure =
    numberOrNull(
      m?.derived?.goal_pressure
    );


  const dangerIndex =
    numberOrNull(
      m?.derived?.danger_index
    );


  const attackScore =
    numberOrNull(
      m?.derived?.attack_score
    );


  const nowIso =
    now.toISOString();


  // ==========================================================
  // FIRST INSERT ENTRY
  //
  // IMPORTANT:
  // Hunter is stored BEFORE Cloudbet lookup.
  // Therefore odds failure cannot lose the Hunter signal.
  // ==========================================================

  const insert =
    await env.DB
      .prepare(`
        INSERT INTO hunter_signals (

          match_id,
          match_name,
          league,

          entry_time,
          entry_minute,

          hunter_score,
          goal_pressure,
          danger_index,
          attack_score,

          entry_home_score,
          entry_away_score,

          status,
          result,

          created_at,
          updated_at

        )

        SELECT

          ?, ?, ?,

          ?, ?,

          ?, ?, ?, ?,

          ?, ?,

          'TRACKING',
          NULL,

          ?, ?

        WHERE NOT EXISTS (

          SELECT 1
          FROM hunter_signals
          WHERE match_id = ?

        )
      `)
      .bind(
        id,
        matchName,
        league,
        nowIso,
        minute,
        hunterScore,
        goalPressure,
        dangerIndex,
        attackScore,
        home,
        away,
        nowIso,
        nowIso,
        id
      )
      .run();


  const changes =
    Number(
      insert?.meta?.changes ||
      0
    );


  if (
    changes < 1
  ) {
    return;
  }


  const insertedId =
    insert?.meta?.last_row_id ||
    null;


  const signal = {
    id:
      insertedId,

    match_id:
      id,

    match_name:
      matchName,

    league,

    entry_time:
      nowIso,

    entry_minute:
      minute,

    hunter_score:
      hunterScore,

    goal_pressure:
      goalPressure,

    danger_index:
      dangerIndex,

    attack_score:
      attackScore,

    entry_home_score:
      home,

    entry_away_score:
      away,

    telegram_message_id:
      null
  };


  trackingMap.set(
    id,
    signal
  );

  // Frozen raw statistics before ANY Cloudbet lookup or live promotion.
  try { await recordLabEntry(env, m, signal); }
  catch (error) { console.error('HUNTER_LAB_ENTRY_ERROR', id, String(error)); }



  // ==========================================================
  // V6.7.10.34 — SCORE 60–63 OBSERVATION ONLY
  // Stored in D1 and left TRACKING for existing GOAL/NO GOAL resolution.
  // No Matcher, Bet Worker, odds lookup or Telegram for this band.
  // ==========================================================
  const liveRequiredScore = getRequiredHunterScore(minute);

  if (
    liveRequiredScore === null ||
    hunterScore < liveRequiredScore
  ) {
    // Shadow lookup is research-only and cannot invoke the bet placement path.
    if (minute >= 10 && minute <= 25 && hunterScore >= 60) {
      const shadowResultV48 = await collectShadowCoverage(env, m, signal);
      await saveResearchEntrySnapshotV48(env, m, signal, shadowResultV48, 'SHADOW');
    }
    console.log(
      "HUNTER OBSERVATION ONLY 60-63",
      id,
      matchName,
      minute,
      hunterScore
    );
    return;
  }


  // V1: preserve the signal in D1 and result tracking, but do not promote
  // non-qualifying entries into the Cloudbet/BET READY pipeline.
  if (!passesHunterV1BetReady({
    entry_minute: minute, hunter_score: hunterScore,
    attack_score: attackScore, goal_pressure: goalPressure
  })) {
    console.log('HUNTER_V1_BET_READY_FILTERED', id, minute, hunterScore, attackScore, goalPressure);
    return;
  }

  // ==========================================================
  // CLOUDBET ODDS
  //
  // BEST EFFORT.
  // NEVER cancel Telegram ENTRY.
  // ==========================================================

  let cloudbetOdds =
    null;


  try {

    cloudbetOdds =
      await resolveParallelMatchForHunter(
        env,
        m,
        hunterScore
      );

  } catch (error) {

    console.error(
      "ENTRY CLOUDBET LOOKUP ERROR",
      id,
      error?.message ||
      String(error)
    );

    cloudbetOdds =
      null;
  }


  // Persistent diagnostic snapshot for every eligible entry, including UNMATCHED.
  await saveHunterEntryMatchAudit(env, signal, cloudbetOdds);
  await saveResearchEntrySnapshotV48(env, m, signal, cloudbetOdds, 'LIVE');

  // ==========================================================
  // SAVE ENTRY ODDS TO D1
  // ==========================================================

  if (
    cloudbetOdds?.success ===
      true
  ) {

    try {

      await env.DB
        .prepare(`
          UPDATE hunter_signals
          SET
            cloudbet_event_id = ?,
            entry_odds = ?,
            cloudbet_max_stake = ?,
            cloudbet_match = ?,
            odds_available = ?,
            matcher_score = ?,
            updated_at = ?
          WHERE id = ?
        `)
        .bind(
          cloudbetOdds.event_id ?? null,
          cloudbetOdds.price ?? null,
          cloudbetOdds.max_stake ?? null,
          cloudbetOdds.match ?? null,
          cloudbetOdds.odds_available ? 1 : 0,
          cloudbetOdds.matcher_score ?? null,
          nowIso,
          insertedId
        )
        .run();

      console.log(
        "CLOUDBET ENTRY ODDS SAVED",
        id,
        cloudbetOdds.event_id,
        cloudbetOdds.price
      );

    } catch (error) {

      // DB odds storage must not block Telegram ENTRY.
      console.error(
        "CLOUDBET ODDS DB SAVE ERROR",
        id,
        error?.message ||
        String(error)
      );
    }

  } else {

    console.log(
      "CLOUDBET ENTRY ODDS UNAVAILABLE",
      id,
      matchName
    );
  }


  // ==========================================================
  // BET READY PREFLIGHT
  //
  // Best effort only.
  // Hunter ENTRY must still be sent if Bet Worker is unavailable.
  // ==========================================================

  let betReady =
    null;


  try {

    betReady =
      await getBetReadyForHunter(
        env,
        m,
        cloudbetOdds
      );

  } catch (error) {

    console.error(
      "BET READY PREFLIGHT ERROR",
      id,
      error?.message ||
      String(error)
    );

    betReady = {
      checked:
        false,
      ready:
        false,
      reason:
        "BET_READY_CHECK_FAILED",
      action:
        "ERROR",
      current_odds:
        null,
      max_stake:
        null,
      account_balance:
        null
    };
  }


  // ==========================================================
  // V6.7.10.14 — PREFLIGHT READY OVERRIDES STALE MATCHER DISPLAY
  //
  // If Bet Worker has completed a secure preflight and returned READY,
  // its locked event_id + exact current odds are authoritative for the
  // final Cloudbet state. This prevents impossible output such as:
  // CLOUDBET UNMATCHED / AI_MATCHER_TIMEOUT + BET READY YES.
  // ==========================================================

  if (
    betReady?.ready === true &&
    betReady?.event_id !== null &&
    betReady?.event_id !== undefined &&
    String(betReady.event_id).trim() !== "" &&
    numberOrNull(betReady?.current_odds) !== null &&
    numberOrNull(betReady?.current_odds) > 1
  ) {
    const readyEventId =
      String(betReady.event_id).trim();

    const readyOdds =
      numberOrNull(betReady.current_odds);

    cloudbetOdds = {
      ...(cloudbetOdds || {}),
      success: true,
      accepted: true,
      event_id: readyEventId,
      match:
        betReady?.cloudbet_match ??
        cloudbetOdds?.match ??
        null,
      price: readyOdds,
      entry_odds: readyOdds,
      odds_available: true,
      max_stake:
        numberOrNull(betReady?.max_stake) ??
        numberOrNull(cloudbetOdds?.max_stake),
      matcher_score:
        numberOrNull(betReady?.ai_confidence) ??
        numberOrNull(cloudbetOdds?.matcher_score),
      matcher_reason: null,
      match_source:
        betReady?.cloudbet_match ||
        numberOrNull(betReady?.ai_confidence) !== null
          ? "AI"
          : (cloudbetOdds?.match_source ?? "PREFLIGHT")
    };

    try {
      await env.DB
        .prepare(`
          UPDATE hunter_signals
          SET
            cloudbet_event_id = ?,
            entry_odds = ?,
            cloudbet_max_stake = COALESCE(?, cloudbet_max_stake),
            cloudbet_match = COALESCE(?, cloudbet_match),
            odds_available = 1,
            matcher_score = COALESCE(?, matcher_score),
            updated_at = ?
          WHERE id = ?
            AND status = 'TRACKING'
        `)
        .bind(
          readyEventId,
          readyOdds,
          numberOrNull(betReady?.max_stake),
          betReady?.cloudbet_match ?? null,
          numberOrNull(betReady?.ai_confidence),
          nowIso,
          insertedId
        )
        .run();

      console.log(
        "PREFLIGHT READY PROMOTED TO FINAL CLOUDBET STATE",
        id,
        readyEventId,
        readyOdds
      );
    } catch (error) {
      console.error(
        "PREFLIGHT READY DB SYNC ERROR",
        id,
        error?.message || String(error)
      );
    }
  }


  // ==========================================================
  // V6.7.9.5 — SYNC AI PREFLIGHT ODDS BACK TO ENTRY ODDS
  //
  // AI matcher returns a locked event_id but usually no price.
  // If Bet Worker preflight finds the exact 1H O0.5 price for
  // that SAME locked event, treat it as the real ENTRY odds.
  // This fixes: Entry odds WAITING + Current odds X.XX.
  // ==========================================================

  const preflightOdds =
    numberOrNull(
      betReady?.current_odds
    );

  const finalEventId =
    cloudbetOdds?.event_id === null ||
    cloudbetOdds?.event_id === undefined
      ? null
      : String(cloudbetOdds.event_id);

  const preflightEventId =
    betReady?.event_id === null ||
    betReady?.event_id === undefined ||
    String(betReady.event_id).trim() === ""
      ? finalEventId
      : String(betReady.event_id);

  const sameLockedEvent =
    finalEventId !== null &&
    preflightEventId !== null &&
    finalEventId === preflightEventId;

  if (
    cloudbetOdds?.success === true &&
    sameLockedEvent &&
    numberOrNull(cloudbetOdds?.price) === null &&
    preflightOdds !== null &&
    preflightOdds > 1
  ) {

    cloudbetOdds = {
      ...cloudbetOdds,
      price: preflightOdds,
      entry_odds: preflightOdds,
      odds_available: true,
      max_stake:
        numberOrNull(betReady?.max_stake) ??
        numberOrNull(cloudbetOdds?.max_stake)
    };

    try {
      await env.DB
        .prepare(`
          UPDATE hunter_signals
          SET
            entry_odds = ?,
            cloudbet_max_stake = COALESCE(?, cloudbet_max_stake),
            odds_available = 1,
            updated_at = ?
          WHERE id = ?
            AND status = 'TRACKING'
            AND cloudbet_event_id = ?
            AND entry_odds IS NULL
        `)
        .bind(
          preflightOdds,
          numberOrNull(betReady?.max_stake),
          nowIso,
          insertedId,
          finalEventId
        )
        .run();

      console.log(
        "AI PREFLIGHT ODDS SYNCED TO ENTRY",
        id,
        finalEventId,
        preflightOdds
      );

    } catch (error) {
      console.error(
        "AI PREFLIGHT ODDS SYNC DB ERROR",
        id,
        error?.message || String(error)
      );
    }
  }

  // V6.7.10.51: DIRECT EXACT-MARKET ODDS, MANUAL BET READY.
  // Match must already be accepted and event ID locked. No wager is sent.
  const directEventId = cloudbetOdds?.success === true ? String(cloudbetOdds.event_id ?? '').trim() : '';
  if (directEventId && !(numberOrNull(cloudbetOdds?.price) > 1 && cloudbetOdds?.odds_available === true)) {
    const direct = await directSiteOddsLookupV50(directEventId);
    if (direct.odds !== null) {
      try {
        const updated = await env.DB.prepare(`UPDATE hunter_signals SET entry_odds=?, odds_available=1,
          research_odds=?, research_odds_available=1, research_selection_status='SELECTION_ENABLED',
          research_event_id=?, research_lookup_at=?, updated_at=?
          WHERE id=? AND status='TRACKING' AND cloudbet_event_id=?
          AND (entry_odds IS NULL OR entry_odds<=1)`)
          .bind(direct.odds,direct.odds,directEventId,new Date().toISOString(),new Date().toISOString(),insertedId,directEventId).run();
        if (Number(updated.meta?.changes ?? 0) > 0) {
          cloudbetOdds={...cloudbetOdds,price:direct.odds,entry_odds:direct.odds,odds_available:true};
          betReady={...(betReady??{}),checked:true,ready:true,reason:'DIRECT_ENABLED_MANUAL',
            action:'MANUAL_BET_READY',current_odds:direct.odds,event_id:directEventId};
        }
      } catch(e:any) { console.error('DIRECT_ODDS_DB_SYNC_ERROR',id,String(e?.message??e)); }
    }
  }

  // ==========================================================
  // TELEGRAM ENTRY
  // ==========================================================

  const shadowEntry = isShadowEntryMinute(minute);

  // V6.7.10.34:
  // Telegram visibility is independent from Cloudbet readiness.
  // Every NORMAL Hunter signal passing the live strategy filter
  // (10–25′ + Score >=60) is sent immediately, including
  // UNMATCHED / WAITING_ODDS. BET READY accounting remains separate.
  const sendHunterTelegramEligible =
    !shadowEntry &&
    shouldSendHunterEntryToTelegram(minute, hunterScore);

  const hasEntryOdds =
    numberOrNull(cloudbetOdds?.entry_odds ?? cloudbetOdds?.price ?? betReady?.current_odds) > 1;
  // V6.7.10.46: odds availability must NOT gate HUNTER ENTRY Telegram.
  // Keep the retry registration for missing odds, but send the ENTRY for
  // every eligible normal Hunter signal (including UNMATCHED / NOT_FOUND).
  // BET READY and betting safety checks are unchanged.
  if (sendHunterTelegramEligible && !hasEntryOdds) {
    await oddsRetryRegister(env, {
      match_id: id, match_name: matchName, event_id: cloudbetOdds?.event_id ?? betReady?.event_id ?? null,
      entry_time: nowIso, entry_minute: minute, hunter_score: hunterScore,
      initial_reason: betReady?.reason ?? cloudbetOdds?.matcher_reason ?? 'ODDS_WAITING'
    });
  }
  // V6.7.10.54: persist the first confirmed BET READY time for initial ENTRY odds.
  // Do not fabricate readiness for a virtual entry.
  if (sendHunterTelegramEligible && hasEntryOdds) {
    await env.DB.prepare(`UPDATE hunter_signals SET bet_ready_at=COALESCE(bet_ready_at,?),updated_at=?
      WHERE id=? AND status='TRACKING' AND odds_available=1 AND entry_odds>1
      AND entry_minute BETWEEN 10 AND 21 AND hunter_score>=60`)
      .bind(new Date().toISOString(),new Date().toISOString(),insertedId).run();
  }
  // V6.7.10.51: VIRTUAL signals stay in D1 but never notify until confirmed odds.
  const sendHunterTelegram = sendHunterTelegramEligible && hasEntryOdds &&
    (betReady?.ready === true || (cloudbetOdds?.odds_available === true &&
      numberOrNull(cloudbetOdds?.price ?? cloudbetOdds?.entry_odds) > 1));
  const telegramMessageId =
    !sendHunterTelegram
      ? null
      : await sendTelegram(
          env,
          formatEntryMessage(
            m,
            hunterScore,
            local,
            cloudbetOdds,
            betReady,
            await directSiteOddsObservationV45(cloudbetOdds?.event_id ?? betReady?.event_id)
          )
        );


  if (
    telegramMessageId !== null &&
    telegramMessageId !==
      undefined
  ) {

    await env.DB
      .prepare(`
        UPDATE hunter_signals
        SET
          telegram_message_id = ?,
          updated_at = ?
        WHERE id = ?
          AND status = 'TRACKING'
      `)
      .bind(
        telegramMessageId,
        nowIso,
        insertedId
      )
      .run();


    signal.telegram_message_id =
      telegramMessageId;
  }
}


// ============================================================
// MISSING TRACKING
// ============================================================

async function finalizeMissingTracking(
  env,
  signal,
  now
) {

  const entryMinute =
    Number(
      signal?.entry_minute ||
      0
    );


  const safeEntryMinute =
    Math.max(
      0,
      Math.min(
        42,
        entryMinute
      )
    );


  // V6.7.10.4 SAFE MISSING-FEED FALLBACK
  //
  // A match disappearing from the V27 live list is NOT proof of HT 0:0.
  // V6.7.10.3 finalized these signals close to HT, which can create a
  // false NO_GOAL during a temporary feed transition.
  //
  // Return to the conservative timeout. The final DF_SUI goal check
  // below is still executed before any NO_GOAL is written.
  const requiredMinutes =
    Math.max(
      68,
      (
        90 -
        safeEntryMinute
      ) +
      15 +
      20
    );


  const entryTime =
    new Date(
      signal?.entry_time ||
      signal?.created_at ||
      ""
    );


  if (
    Number.isNaN(
      entryTime.getTime()
    )
  ) {
    return;
  }


  const ageMinutes =
    (
      now.getTime() -
      entryTime.getTime()
    ) /
    60000;


  if (
    ageMinutes <
      requiredMinutes
  ) {
    return;
  }


  // One final first-half event check before closing a missing match.
  // This catches 45+N goals even if the main V27 match disappeared.
  try {
    const lateFirstHalfGoal =
      await getPostEntryDfSuiGoal(
        String(
          signal?.match_id ||
          ""
        ),
        safeEntryMinute
      );

    if (lateFirstHalfGoal) {
      const goalMinute =
        lateFirstHalfGoal.minute;

      const afterMinutes =
        Math.max(
          0,
          goalMinute - safeEntryMinute
        );

      const fakeTrackingMap =
        new Map([
          [
            String(signal?.match_id || ""),
            signal
          ]
        ]);

      await resolveTrackingGoal(
        env,
        signal,
        {
          id: signal?.match_id,
          score:
            lateFirstHalfGoal.score ||
            {
              home:
                Number(signal?.entry_home_score || 0),
              away:
                Number(signal?.entry_away_score || 0)
            }
        },
        fakeTrackingMap,
        String(signal?.match_id || ""),
        now,
        goalMinute,
        afterMinutes,
        "DF_SUI_1H_MISSING"
      );

      return;
    }
  } catch (error) {
    console.error(
      "MISSING DF_SUI ERROR",
      signal?.match_id,
      error?.message || String(error)
    );
  }


  const nowIso =
    now.toISOString();


  const update =
    await env.DB
      .prepare(`
        UPDATE hunter_signals
        SET
          status = 'NO_GOAL',
          result = 'NO GOAL',
          updated_at = ?
        WHERE id = ?
          AND status = 'TRACKING'
      `)
      .bind(
        nowIso,
        signal.id
      )
      .run();


  const changes =
    Number(
      update?.meta?.changes ||
      0
    );


  if (
    changes < 1
  ) {
    return;
  }


  if (!isShadowSignal(signal)) {
    await sendTelegram(
      env,
      formatNoGoalMessage(
        signal,
        {
          score: {
            home:
              signal?.entry_home_score ??
              0,

            away:
              signal?.entry_away_score ??
              0
          }
        }
      ),
      signal?.telegram_message_id
    );
  }
}


// ============================================================
// HUNTER FILTER
// ============================================================

function isHunterCandidate(
  m,
  score
) {

  const minute =
    Number(
      m?.minute ?? 0
    );


  const period =
    String(
      m?.period || ""
    ).toUpperCase();


  const home =
    Number(
      m?.score?.home ?? 0
    );


  const away =
    Number(
      m?.score?.away ?? 0
    );


  const firstHalf =
    period === "1H" ||
    period === "FIRST" ||
    period === "FIRST HALF" ||
    period === "1ST HALF" ||
    period.includes(
      "1H"
    );


  if (!firstHalf)
    return false;


  if (
    home !== 0 ||
    away !== 0
  ) {
    return false;
  }


  if (
    minute < HUNTER_FROM ||
    minute > HUNTER_TO
  ) {
    return false;
  }


  const requiredScore = getTrackingHunterScore(minute);

  if (requiredScore === null || score < requiredScore) {
    return false;
  }

  return true;
}


// V6.7.10.34 — research-only observation threshold.
// 10–21′ Score 60–64 is stored and result-tracked, but never promoted
// to the live >=64 pipeline.
function getTrackingHunterScore(minute) {
  const m = Number(minute || 0);

  // V6.7.10.34 — FULL HUNTER STATS CAPTURE:
  // Store/result-track every normal Hunter candidate from 10–42′ at Score >=60.
  // This is ONLY the observation/history population used by /stats.
  // Live Telegram / Matcher / BET READY eligibility stays controlled by
  // getRequiredHunterScore() and remains 10–25′ + Score >=60.
  if (m >= 10 && m <= 42) return 60;

  return null;
}


// V1 ORIGINAL: no additional attack/pressure restriction; existing market checks remain.
function passesHunterV1BetReady(entry: any): boolean {
  const minute = Number(entry?.entry_minute);
  const score = Number(entry?.hunter_score);
  return Number.isFinite(minute) && minute >= 10 && minute <= 21 &&
    Number.isFinite(score) && score >= 60;
}

function getRequiredHunterScore(minute) {
  const m = Number(minute || 0);

  // V6.7.10.26 — LIVE BET READY TEST FILTER:
  // only 10–21′ with Hunter Score >=60.
  if (m >= 10 && m <= 21) return 60;

  return null;
}

// V6.7.10.26 — TELEGRAM VISIBILITY
// Telegram ENTRY uses the SAME strategy filter as the live Hunter:
// 10–21′ and Hunter Score >=60.
// It does NOT require Cloudbet MATCHED, odds availability or BET READY.
// Those pipeline states remain informational and BET READY accounting is unchanged.
function shouldSendHunterEntryToTelegram(minute, hunterScore) {
  const required = getRequiredHunterScore(minute);
  if (required === null) return false;
  return Number(hunterScore || 0) >= required;
}


function isShadowEntryMinute(minute) {
  const m = Number(minute || 0);
  return m >= SHADOW_FROM && m <= SHADOW_TO;
}

function isShadowSignal(signal) {
  return isShadowEntryMinute(signal?.entry_minute);
}


function getHunterScore(m) {

  const score =
    numberOrNull(
      m?.goal_signal?.score
    );


  if (
    score === null
  ) {
    return 0;
  }


  return Math.round(
    Math.max(
      0,
      Math.min(
        100,
        score
      )
    )
  );
}


// ============================================================
// MONTH HELPERS
// ============================================================

function getBulgarianMonthName(
  month
) {

  const months = [
    "ЯНУАРИ",
    "ФЕВРУАРИ",
    "МАРТ",
    "АПРИЛ",
    "МАЙ",
    "ЮНИ",
    "ЮЛИ",
    "АВГУСТ",
    "СЕПТЕМВРИ",
    "ОКТОМВРИ",
    "НОЕМВРИ",
    "ДЕКЕМВРИ"
  ];


  return (
    months[
      Number(month) - 1
    ] ||
    String(month)
  );
}


function getMonthKey(
  dateString
) {

  const match =
    String(
      dateString || ""
    ).match(
      /^(\d{4})-(\d{2})/
    );


  if (!match)
    return null;


  return (
    match[1] +
    "-" +
    match[2]
  );
}


function formatMonthLabel(
  monthKey
) {

  const match =
    String(
      monthKey || ""
    ).match(
      /^(\d{4})-(\d{2})$/
    );


  if (!match)
    return monthKey;


  return (
    getBulgarianMonthName(
      Number(
        match[2]
      )
    ) +
    " " +
    match[1]
  );
}


function getSofiaMonthUtcBounds(
  monthKey
) {

  const match =
    String(
      monthKey || ""
    ).match(
      /^(\d{4})-(\d{2})$/
    );


  if (!match)
    return null;


  const year =
    Number(
      match[1]
    );


  const month =
    Number(
      match[2]
    );


  if (
    !year ||
    !month ||
    month < 1 ||
    month > 12
  ) {
    return null;
  }


  const startDate =
    `${year}-${String(month).padStart(2, "0")}-01`;


  const nextDate =
    month === 12
      ? `${year + 1}-01-01`
      : `${year}-${String(month + 1).padStart(2, "0")}-01`;


  const start =
    getSofiaDayUtcBounds(
      startDate
    );


  const end =
    getSofiaDayUtcBounds(
      nextDate
    );


  if (
    !start ||
    !end
  ) {
    return null;
  }


  return {
    start:
      start.start,

    end:
      end.start
  };
}


function getSofiaDayUtcBounds(
  dateString
) {

  const match =
    String(
      dateString || ""
    ).match(
      /^(\d{4})-(\d{2})-(\d{2})$/
    );


  if (!match)
    return null;


  const year =
    Number(
      match[1]
    );


  const month =
    Number(
      match[2]
    );


  const day =
    Number(
      match[3]
    );


  if (
    !year ||
    !month ||
    !day
  ) {
    return null;
  }


  const getOffsetMinutes =
    utcMillis => {

      const parts =
        SOFIA_FORMATTER.formatToParts(
          new Date(
            utcMillis
          )
        );


      const get =
        type => {

          const part =
            parts.find(
              p =>
                p.type === type
            );


          return Number(
            part?.value
          );
        };


      const localAsUtc =
        Date.UTC(
          get("year"),
          get("month") - 1,
          get("day"),
          get("hour"),
          get("minute"),
          get("second")
        );


      return (
        localAsUtc -
        utcMillis
      ) /
      60000;
    };


  const localMidnightGuess =
    Date.UTC(
      year,
      month - 1,
      day
    );


  const startOffset =
    getOffsetMinutes(
      localMidnightGuess
    );


  const startMillis =
    localMidnightGuess -
    startOffset *
    60000;


  const nextLocalMidnightGuess =
    Date.UTC(
      year,
      month - 1,
      day + 1
    );


  const endOffset =
    getOffsetMinutes(
      nextLocalMidnightGuess
    );


  const endMillis =
    nextLocalMidnightGuess -
    endOffset *
    60000;


  return {
    start:
      new Date(
        startMillis
      ).toISOString(),

    end:
      new Date(
        endMillis
      ).toISOString()
  };
}


// ============================================================
// MONTH STATISTICS
// ============================================================

async function getMonthlyStats(
  env,
  monthKey
) {

  const bounds =
    getSofiaMonthUtcBounds(
      monthKey
    );


  if (!bounds) {

    return {
      monthKey,
      total: 0,
      goals: 0,
      noGoals: 0,
      resolved: 0,
      rate: 0,
      avg: null
    };
  }


  const result =
    await env.DB
      .prepare(`
        SELECT

          COUNT(*) AS total,

          SUM(
            CASE
              WHEN result = 'GOAL HIT'
              THEN 1
              ELSE 0
            END
          ) AS goals,

          SUM(
            CASE
              WHEN result = 'NO GOAL'
              THEN 1
              ELSE 0
            END
          ) AS no_goals,

          AVG(
            CASE
              WHEN result = 'GOAL HIT'
              AND goal_after_minutes IS NOT NULL
              THEN goal_after_minutes
            END
          ) AS avg_goal_after

        FROM hunter_signals

        WHERE created_at >= ?
          AND created_at < ?
          AND ${HUNTER_HISTORY_SQL}
      `)
      .bind(
        bounds.start,
        bounds.end
      )
      .first();


  const total =
    Number(
      result?.total || 0
    );


  const goals =
    Number(
      result?.goals || 0
    );


  const noGoals =
    Number(
      result?.no_goals || 0
    );


  const resolved =
    goals +
    noGoals;


  const rate =
    resolved > 0
      ? goals /
        resolved *
        100
      : 0;


  const avg =
    result?.avg_goal_after !==
      null &&
    result?.avg_goal_after !==
      undefined
      ? Number(
          result.avg_goal_after
        )
      : null;


  return {
    monthKey,
    total,
    goals,
    noGoals,
    resolved,
    rate,
    avg
  };
}


async function getMonthlyHistory(
  env,
  currentMonth
) {

  const result =
    await env.DB
      .prepare(`
        SELECT created_at
        FROM hunter_signals
        WHERE created_at IS NOT NULL
          AND ${HUNTER_HISTORY_SQL}
      `)
      .all();


  const monthSet =
    new Set();


  for (
    const row of
      result?.results || []
  ) {

    const createdAt =
      new Date(
        row?.created_at
      );


    if (
      Number.isNaN(
        createdAt.getTime()
      )
    ) {
      continue;
    }


    const local =
      getSofiaTime(
        createdAt
      );


    const key =
      getMonthKey(
        local.date
      );


    if (key) {
      monthSet.add(key);
    }
  }


  monthSet.add(
    currentMonth
  );


  const months =
    Array.from(
      monthSet
    )
      .sort(
        (a, b) =>
          b.localeCompare(a)
      );


  const stats = [];


  for (
    const monthKey of months
  ) {

    stats.push(
      await getMonthlyStats(
        env,
        monthKey
      )
    );
  }


  return stats;
}


function formatMonthGraph(
  goals,
  noGoals
) {

  const total =
    Number(
      goals || 0
    ) +
    Number(
      noGoals || 0
    );


  if (
    total <= 0
  ) {

    return (
      "🟢 GOAL     —\n" +
      "🔴 NO GOAL  —"
    );
  }


  const graphLength =
    20;


  const goalBlocks =
    Math.round(
      Number(
        goals || 0
      ) /
      total *
      graphLength
    );


  const noGoalBlocks =
    Math.max(
      0,
      graphLength -
      goalBlocks
    );


  const goalBar =
    "█".repeat(
      goalBlocks
    ) +
    "░".repeat(
      Math.max(
        0,
        graphLength -
        goalBlocks
      )
    );


  const noGoalBar =
    "█".repeat(
      noGoalBlocks
    ) +
    "░".repeat(
      Math.max(
        0,
        graphLength -
        noGoalBlocks
      )
    );


  const rate =
    Number(
      goals || 0
    ) /
    total *
    100;


  const noGoalRate =
    Number(
      noGoals || 0
    ) /
    total *
    100;


  return (
`🟢 GOAL     ${goalBar} ${rate.toFixed(1)}%
🔴 NO GOAL  ${noGoalBar} ${noGoalRate.toFixed(1)}%`
  );
}


function formatMonthlyBlock(
  stats
) {

  return (
`━━━━━━━━━━━━━━━━
📅 ${formatMonthLabel(stats.monthKey)}
━━━━━━━━━━━━━━━━

🎯 ENTRY: ${stats.total}

🟢 GOAL HIT: ${stats.goals}

🔴 NO GOAL: ${stats.noGoals}

📈 Успеваемост:
${stats.rate.toFixed(1)}%

⏱ Средно до гол:
${
  stats.avg !== null
    ? stats.avg.toFixed(1) +
      " мин."
    : "—"
}

${formatMonthGraph(
  stats.goals,
  stats.noGoals
)}`
  );
}


// ============================================================
// CURRENT MONTH DETAIL
// ============================================================

async function getCurrentMonthDetails(
  env,
  monthKey
) {

  const bounds =
    getSofiaMonthUtcBounds(
      monthKey
    );


  if (!bounds) {

    return {
      scoreRows: [],
      minuteRows: [],
      hourRows: [],
      hourMinuteRows: [],
      leagueRows: []
    };
  }


  const scoreResult =
    await env.DB
      .prepare(`
        SELECT

          CASE

            WHEN hunter_score BETWEEN 60 AND 64
              THEN '60–64'

            WHEN hunter_score BETWEEN 65 AND 69
              THEN '65–69'

            WHEN hunter_score BETWEEN 70 AND 79
              THEN '70–79'

            WHEN hunter_score BETWEEN 80 AND 89
              THEN '80–89'

            WHEN hunter_score BETWEEN 90 AND 100
              THEN '90–100'

          END AS score_group,

          COUNT(*) AS total,

          SUM(
            CASE
              WHEN result = 'GOAL HIT'
              THEN 1
              ELSE 0
            END
          ) AS goals,

          SUM(
            CASE
              WHEN result = 'NO GOAL'
              THEN 1
              ELSE 0
            END
          ) AS no_goals,

          AVG(
            CASE
              WHEN result = 'GOAL HIT'
              AND goal_after_minutes IS NOT NULL
              THEN goal_after_minutes
            END
          ) AS avg_goal_after

        FROM hunter_signals

        WHERE created_at >= ?
          AND created_at < ?
          AND ${HUNTER_HISTORY_SQL}

        GROUP BY score_group

        ORDER BY
          CASE score_group
            WHEN '60–64' THEN 1
            WHEN '65–69' THEN 2
            WHEN '70–79' THEN 3
            WHEN '80–89' THEN 4
            WHEN '90–100' THEN 5
          END
      `)
      .bind(
        bounds.start,
        bounds.end
      )
      .all();


  const minuteResult =
    await env.DB
      .prepare(`
        SELECT

          CASE
            WHEN entry_minute BETWEEN 10 AND 19 THEN '10–19′'
            WHEN entry_minute BETWEEN 20 AND 24 THEN '20–24′'
            WHEN entry_minute BETWEEN 25 AND 29 THEN '25–29′'
            WHEN entry_minute BETWEEN 30 AND 34 THEN '30–34′'
            WHEN entry_minute BETWEEN 35 AND 42 THEN '35–42′'
          END AS minute_group,

          COUNT(*) AS total,

          SUM(
            CASE
              WHEN result = 'GOAL HIT'
              THEN 1
              ELSE 0
            END
          ) AS goals,

          SUM(
            CASE
              WHEN result = 'NO GOAL'
              THEN 1
              ELSE 0
            END
          ) AS no_goals

        FROM hunter_signals

        WHERE created_at >= ?
          AND created_at < ?
          AND ${HUNTER_HISTORY_SQL}
          AND hunter_score >= 60

        GROUP BY minute_group

        ORDER BY
          CASE minute_group
            WHEN '10–19′' THEN 1
            WHEN '20–24′' THEN 2
            WHEN '25–29′' THEN 3
            WHEN '30–34′' THEN 4
            WHEN '35–42′' THEN 5
          END
      `)
      .bind(
        bounds.start,
        bounds.end
      )
      .all();


  const hourSource =
    await env.DB
      .prepare(`
        SELECT
          created_at,
          entry_minute,
          result
        FROM hunter_signals
        WHERE created_at >= ?
          AND created_at < ?
          AND ${HUNTER_HISTORY_SQL}
      `)
      .bind(
        bounds.start,
        bounds.end
      )
      .all();


  const hourRows =
    buildHourRows(
      hourSource?.results ||
      []
    );


  const hourMinuteRows =
    buildHourMinuteRows(
      hourSource?.results ||
      []
    );


  const leagueResult =
    await env.DB
      .prepare(`
        SELECT
          league,
          COUNT(*) AS total,

          SUM(
            CASE
              WHEN result = 'GOAL HIT'
              THEN 1
              ELSE 0
            END
          ) AS goals,

          SUM(
            CASE
              WHEN result = 'NO GOAL'
              THEN 1
              ELSE 0
            END
          ) AS no_goals

        FROM hunter_signals

        WHERE created_at >= ?
          AND created_at < ?
          AND ${HUNTER_HISTORY_SQL}
          AND league IS NOT NULL
          AND TRIM(league) <> ''
          AND UPPER(TRIM(league)) <> 'LIVE'

        GROUP BY league
      `)
      .bind(
        bounds.start,
        bounds.end
      )
      .all();


  const leagueRows =
    (
      leagueResult?.results ||
      []
    )
      .map(row => {

        const total =
          Number(
            row?.total || 0
          );


        const goals =
          Number(
            row?.goals || 0
          );


        const noGoals =
          Number(
            row?.no_goals || 0
          );


        const resolved =
          goals +
          noGoals;


        const rate =
          resolved > 0
            ? goals /
              resolved *
              100
            : 0;


        return {
          league:
            String(
              row?.league ||
              ""
            ).trim(),

          total,

          goals,

          no_goals:
            noGoals,

          resolved,

          rate
        };
      })
      .filter(
        row =>
          row.league &&
          row.resolved >=
            MIN_LEAGUE_RESOLVED
      );


  return {
    scoreRows:
      scoreResult?.results ||
      [],

    minuteRows:
      minuteResult?.results ||
      [],

    hourRows,

    hourMinuteRows,

    leagueRows
  };
}


// ============================================================
// HOUR GROUPING
// ============================================================

function buildHourRows(rows) {

  const map =
    new Map();


  for (
    const group of
      ENTRY_HOUR_GROUPS
  ) {

    map.set(
      group.label,
      {
        hour_group:
          group.label,

        total: 0,

        goals: 0,

        no_goals: 0
      }
    );
  }


  for (
    const row of rows
  ) {

    const date =
      new Date(
        row?.created_at ||
        ""
      );


    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      continue;
    }


    const local =
      getSofiaTime(
        date
      );


    const hour =
      Number(
        local.hour
      );


    const group =
      ENTRY_HOUR_GROUPS.find(
        g =>
          hour >= g.min &&
          hour <= g.max
      );


    if (!group)
      continue;


    const item =
      map.get(
        group.label
      );


    item.total++;


    if (
      row?.result ===
        "GOAL HIT"
    ) {

      item.goals++;

    } else if (
      row?.result ===
        "NO GOAL"
    ) {

      item.no_goals++;
    }
  }


  return ENTRY_HOUR_GROUPS.map(
    g =>
      map.get(
        g.label
      )
  );
}


function buildHourMinuteRows(
  rows
) {

  const matrix =
    new Map();


  for (
    const hourGroup of
      ENTRY_HOUR_GROUPS
  ) {

    for (
      const minuteGroup of
        ENTRY_MINUTE_GROUPS
    ) {

      const key =
        hourGroup.label +
        "|" +
        minuteGroup.label;


      matrix.set(
        key,
        {
          hour_group:
            hourGroup.label,

          minute_group:
            minuteGroup.label,

          total: 0,

          goals: 0,

          no_goals: 0
        }
      );
    }
  }


  for (
    const row of rows
  ) {

    const date =
      new Date(
        row?.created_at ||
        ""
      );


    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      continue;
    }


    const local =
      getSofiaTime(
        date
      );


    const hour =
      Number(
        local.hour
      );


    const entryMinute =
      Number(
        row?.entry_minute
      );


    const hourGroup =
      ENTRY_HOUR_GROUPS.find(
        g =>
          hour >= g.min &&
          hour <= g.max
      );


    const minuteGroup =
      ENTRY_MINUTE_GROUPS.find(
        g =>
          entryMinute >=
            g.min &&
          entryMinute <=
            g.max
      );


    if (
      !hourGroup ||
      !minuteGroup
    ) {
      continue;
    }


    const key =
      hourGroup.label +
      "|" +
      minuteGroup.label;


    const item =
      matrix.get(key);


    if (!item)
      continue;


    item.total++;


    if (
      row?.result ===
        "GOAL HIT"
    ) {

      item.goals++;

    } else if (
      row?.result ===
        "NO GOAL"
    ) {

      item.no_goals++;
    }
  }


  const result = [];


  for (
    const hourGroup of
      ENTRY_HOUR_GROUPS
  ) {

    for (
      const minuteGroup of
        ENTRY_MINUTE_GROUPS
    ) {

      const key =
        hourGroup.label +
        "|" +
        minuteGroup.label;


      result.push(
        matrix.get(key)
      );
    }
  }


  return result;
}


// ============================================================
// DAILY MINUTE STATS
// ============================================================

async function getHunterMinuteStatsForBounds(env, bounds) {
  if (!bounds) return [];

  const result = await env.DB
    .prepare(`
      SELECT
        CASE
          WHEN entry_minute BETWEEN 10 AND 19 THEN '10–19′'
          WHEN entry_minute BETWEEN 20 AND 24 THEN '20–24′'
          WHEN entry_minute BETWEEN 25 AND 29 THEN '25–29′'
          WHEN entry_minute BETWEEN 30 AND 34 THEN '30–34′'
          WHEN entry_minute BETWEEN 35 AND 42 THEN '35–42′'
        END AS minute_group,
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${HUNTER_HISTORY_SQL}
        AND hunter_score >= 60
      GROUP BY minute_group
      ORDER BY CASE minute_group
        WHEN '10–19′' THEN 1
        WHEN '20–24′' THEN 2
        WHEN '25–29′' THEN 3
        WHEN '30–34′' THEN 4
        WHEN '35–42′' THEN 5
      END
    `)
    .bind(bounds.start, bounds.end)
    .all();

  return result?.results || [];
}

function formatHunterMinuteStats(rows) {
  const map = new Map((rows || []).map(row => [row.minute_group, row]));
  let text = '';
  for (const group of ENTRY_MINUTE_GROUPS) {
    const row = map.get(group.label);
    const total = Number(row?.total || 0);
    const goals = Number(row?.goals || 0);
    const noGoals = Number(row?.no_goals || 0);
    const resolved = goals + noGoals;
    const rate = resolved > 0 ? goals / resolved * 100 : 0;
    if (!total) text += `${group.label}: 0 ENTRY\n`;
    else text += `${group.label}: ${total} ENTRY | ${goals} GOAL | ${noGoals} NO GOAL | ${rate.toFixed(1)}%\n`;
  }
  return text;
}

async function getOddsStatsForBounds(env, bounds) {
  if (!bounds) return null;
  return await env.DB.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
      SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
      AVG(entry_odds) AS avg_entry_odds,
      SUM(CASE WHEN result IN ('GOAL HIT','NO GOAL') THEN 1 ELSE 0 END) AS financial_bets,
      SUM(CASE
        WHEN result = 'GOAL HIT' THEN ? * (entry_odds - 1)
        WHEN result = 'NO GOAL' THEN -?
        ELSE 0
      END) AS profit_loss
    FROM hunter_signals
    WHERE created_at >= ?
      AND created_at < ?
      AND ${REPORT_ELIGIBLE_SQL}
  `).bind(REPORT_STAKE, REPORT_STAKE, bounds.start, bounds.end).first();
}

async function getMinuteStatsForBounds(
  env,
  bounds
) {

  if (!bounds) {
    return [];
  }


  const result =
    await env.DB
      .prepare(`
        SELECT

          CASE

            WHEN entry_minute BETWEEN 10 AND 25
              THEN '10–25′'

          END AS minute_group,

          COUNT(*) AS total,

          SUM(
            CASE
              WHEN result = 'GOAL HIT'
              THEN 1
              ELSE 0
            END
          ) AS goals,

          SUM(
            CASE
              WHEN result = 'NO GOAL'
              THEN 1
              ELSE 0
            END
          ) AS no_goals,

          SUM(
            CASE
              WHEN result IS NULL
                OR result NOT IN ('GOAL HIT', 'NO GOAL')
              THEN 1
              ELSE 0
            END
          ) AS open_count,

          AVG(
            CASE
              WHEN entry_odds IS NOT NULL
               AND entry_odds > 1
              THEN entry_odds
            END
          ) AS avg_entry_odds,

          SUM(
            CASE
              WHEN result IN ('GOAL HIT', 'NO GOAL')
               AND entry_odds IS NOT NULL
               AND entry_odds > 1
              THEN 1
              ELSE 0
            END
          ) AS financial_bets,

          SUM(
            CASE
              WHEN result = 'GOAL HIT'
               AND entry_odds IS NOT NULL
               AND entry_odds > 1
              THEN ? * (entry_odds - 1)

              WHEN result = 'NO GOAL'
               AND entry_odds IS NOT NULL
               AND entry_odds > 1
              THEN -?

              ELSE 0
            END
          ) AS profit_loss

        FROM hunter_signals

        WHERE created_at >= ?
          AND created_at < ?
          AND ${REPORT_ELIGIBLE_SQL}
          AND entry_minute BETWEEN 10 AND 25

        GROUP BY minute_group

        ORDER BY
          CASE minute_group
            WHEN '10–25′' THEN 1
          END
      `)
      .bind(
        REPORT_STAKE,
        REPORT_STAKE,
        bounds.start,
        bounds.end
      )
      .all();


  return (
    result?.results ||
    []
  );
}


function formatMoney(
  value
) {
  const n = Number(value || 0);
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}`;
}


function formatMinuteStats(
  rows
) {

  const map =
    new Map();


  for (
    const row of
      rows || []
  ) {

    map.set(
      row.minute_group,
      row
    );
  }


  let text = "";


  for (
    const group of
      ENTRY_MINUTE_GROUPS
  ) {

    const row =
      map.get(
        group.label
      );


    if (!row) {

      text +=
        `${group.label}: 0 ENTRY\n`;

      continue;
    }


    const total =
      Number(
        row.total || 0
      );


    const goals =
      Number(
        row.goals || 0
      );


    const noGoals =
      Number(
        row.no_goals || 0
      );


    const resolved =
      goals +
      noGoals;


    const open =
      Math.max(
        0,
        total -
        resolved
      );


    const rate =
      resolved > 0
        ? goals /
          resolved *
          100
        : 0;


    const breakEven =
      goals > 0 &&
      resolved > 0
        ? resolved /
          goals
        : null;


    const avgOdds =
      numberOrNull(
        row.avg_entry_odds
      );


    const financialBets =
      Number(
        row.financial_bets || 0
      );


    const profitLoss =
      Number(
        row.profit_loss || 0
      );


    const roi =
      financialBets > 0
        ? profitLoss /
          (
            financialBets *
            REPORT_STAKE
          ) *
          100
        : null;


    text +=
      `${group.label}: ` +
      `${total} ENTRY | ` +
      `${goals} GOAL | ` +
      `${noGoals} NO GOAL` +
      (
        open > 0
          ? ` | ${open} OPEN`
          : ""
      ) +
      ` | ${rate.toFixed(1)}%\n` +
      `   🎲 Avg odds: ${
        avgOdds !== null
          ? avgOdds.toFixed(2)
          : "—"
      } | ⚖️ BE: ${
        breakEven !== null
          ? breakEven.toFixed(2)
          : "—"
      }\n` +
      `   💶 P/L: ${
        financialBets > 0
          ? formatMoney(
              profitLoss
            ) + " EUR"
          : "—"
      } | 📈 ROI: ${
        roi !== null
          ? (
              roi > 0
                ? "+"
                : ""
            ) +
            roi.toFixed(1) +
            "%"
          : "—"
      } | bets: ${financialBets}\n`;
  }


  return text;
}


async function getBetReadyMinuteStatsForBounds(env, bounds) {
  if (!bounds) return [];

  const result = await env.DB
    .prepare(`
      SELECT
        CASE
          WHEN entry_minute BETWEEN 10 AND 21 THEN '10–21′'
        END AS minute_group,
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
        SUM(
          CASE
            WHEN result IS NULL OR result NOT IN ('GOAL HIT', 'NO GOAL')
            THEN 1 ELSE 0
          END
        ) AS open_count,
        AVG(entry_odds) AS avg_entry_odds,
        SUM(CASE WHEN result IN ('GOAL HIT','NO GOAL') THEN 1 ELSE 0 END) AS financial_bets,
        SUM(
          CASE
            WHEN result = 'GOAL HIT' THEN ? * (entry_odds - 1)
            WHEN result = 'NO GOAL' THEN -?
            ELSE 0
          END
        ) AS profit_loss
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
      GROUP BY minute_group
      ORDER BY
        CASE minute_group
          WHEN '10–21′' THEN 1
          WHEN '22–25′' THEN 2
        END
    `)
    .bind(REPORT_STAKE, REPORT_STAKE, bounds.start, bounds.end)
    .all();

  return result?.results || [];
}



function formatBetReadyMinuteStats(rows) {
  const groups = BET_READY_MINUTE_GROUPS.map(group => group.label);
  const map = new Map();

  for (const row of rows || []) {
    map.set(String(row?.minute_group || ""), row);
  }

  const lines = [];

  for (const group of groups) {
    const row = map.get(group);

    if (!row) {
      lines.push(`${group}: 0 ENTRY`);
      continue;
    }

    const total = Number(row?.total || 0);
    const goals = Number(row?.goals || 0);
    const noGoals = Number(row?.no_goals || 0);
    const open = Number(row?.open_count || 0);
    const resolved = goals + noGoals;
    const rate = resolved > 0 ? goals / resolved * 100 : 0;

    const avgOdds = numberOrNull(row?.avg_entry_odds);
    const financialBets = Number(row?.financial_bets || 0);
    const profitLoss = Number(row?.profit_loss || 0);
    const roi = financialBets > 0
      ? profitLoss / (financialBets * REPORT_STAKE) * 100
      : null;

    const breakEven = rate > 0 ? 100 / rate : null;

    lines.push(
      `${group}: ${total} ENTRY | ${goals} GOAL | ${noGoals} NO GOAL | ${rate.toFixed(1)}%` +
      (open > 0 ? ` | ${open} OPEN` : "")
    );

    if (financialBets > 0 || avgOdds !== null) {
      lines.push(
        `   🎲 Avg odds: ${avgOdds !== null ? avgOdds.toFixed(2) : "—"} | ⚖️ BE: ${breakEven !== null ? breakEven.toFixed(2) : "—"}`
      );
      lines.push(
        `   💶 P/L: ${financialBets > 0 ? formatMoney(profitLoss) + " EUR" : "—"} | 📈 ROI: ${roi !== null ? (roi > 0 ? "+" : "") + roi.toFixed(1) + "%" : "—"} | bets: ${financialBets}`
      );
    }
  }

  return lines.join("\n") + "\n";
}


// ============================================================
// ANALYTICS ONLY — 10–21′ + ENTRY ODDS > 1.50
// Does NOT change the live BET READY filter.
async function getBetReadyEarlyOddsOver150Stats(env, start, end) {
  return await env.DB.prepare(`
    SELECT COUNT(*) AS total,
      SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
      SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
      SUM(CASE WHEN result IS NULL OR result NOT IN ('GOAL HIT','NO GOAL') THEN 1 ELSE 0 END) AS open_count
    FROM hunter_signals
    WHERE created_at >= ? AND created_at < ?
      AND ${BET_READY_HISTORY_SQL}
      AND entry_minute BETWEEN 10 AND 21
      AND entry_odds > 1.50
  `).bind(start, end).first();
}

function formatEarlyOddsOver150Row(row) {
  const total = Number(row?.total || 0);
  const goals = Number(row?.goals || 0);
  const noGoals = Number(row?.no_goals || 0);
  const open = Number(row?.open_count || 0);
  const resolved = goals + noGoals;
  const rate = resolved > 0 ? goals / resolved * 100 : 0;
  return `10–21′ + odds >1.50: ${total} ENTRY | ${goals} GOAL | ${noGoals} NO GOAL | ${rate.toFixed(1)}%` +
    (open > 0 ? ` | ${open} OPEN` : '') + `\n   🧪 Аналитичен филтър — без P/L/ROI`;
}


async function getBetReadyEarlyScoreSplit(env, start, end) {
  return env.DB.prepare(`
    SELECT
      CASE
        WHEN hunter_score BETWEEN 60 AND 64 THEN '60–64'
        WHEN hunter_score BETWEEN 65 AND 69 THEN '65–69'
        WHEN hunter_score >= 70 THEN '70+'
      END AS score_group,
      COUNT(*) AS total,
      SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
      SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
      SUM(CASE WHEN result IS NULL OR result NOT IN ('GOAL HIT','NO GOAL') THEN 1 ELSE 0 END) AS open_count
    FROM hunter_signals
    WHERE created_at >= ? AND created_at < ?
      AND ${BET_READY_HISTORY_SQL}
      AND entry_minute BETWEEN 10 AND 21
      AND hunter_score >= 60
    GROUP BY score_group
    ORDER BY CASE score_group
      WHEN '60–64' THEN 1
      WHEN '65–69' THEN 2
      WHEN '70+' THEN 3
      ELSE 4
    END
  `).bind(start, end).all();
}

function formatEarlyScoreSplit(result) {
  const rows = result?.results || [];
  const map = new Map(rows.map(row => [row.score_group, row]));
  return ['60–64', '65–69', '70+'].map(group => {
    const row = map.get(group);
    const total = Number(row?.total || 0);
    const goals = Number(row?.goals || 0);
    const noGoals = Number(row?.no_goals || 0);
    const open = Number(row?.open_count || 0);
    const resolved = goals + noGoals;
    const rate = resolved > 0 ? goals / resolved * 100 : 0;
    return `10–21′ | Score ${group}: ${total} ENTRY | ${goals} GOAL | ${noGoals} NO GOAL | ${rate.toFixed(1)}%` +
      (open > 0 ? ` | ${open} OPEN` : '');
  }).join('\n');
}

// TODAY COMMAND
// ============================================================

async function buildTodayStats(env, requestedDate = null, reportTitle = "📊 BET READY TODAY") {

  const now = new Date();
  const local = getSofiaTime(now);
  const today = requestedDate || local.date;
  const bounds = getSofiaDayUtcBounds(today);

  if (!bounds) {
    return `${reportTitle}\n\n📅 ${today}\n\n❌ Не успях да изчисля дневните граници.`;
  }

  const earlyOddsOver150 = await getBetReadyEarlyOddsOver150Stats(env, bounds.start, bounds.end);
  const earlyScoreSplit = await getBetReadyEarlyScoreSplit(env, bounds.start, bounds.end);

  const overall = await env.DB
    .prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
        AVG(CASE WHEN result = 'GOAL HIT' AND goal_after_minutes IS NOT NULL THEN goal_after_minutes END) AS avg_goal_after,
        AVG(entry_odds) AS avg_entry_odds,
        SUM(CASE WHEN result IN ('GOAL HIT','NO GOAL') THEN 1 ELSE 0 END) AS financial_bets,
        SUM(
          CASE
            WHEN result = 'GOAL HIT' THEN ? * (entry_odds - 1)
            WHEN result = 'NO GOAL' THEN -?
            ELSE 0
          END
        ) AS profit_loss
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
    `)
    .bind(
      REPORT_STAKE,
      REPORT_STAKE,
      bounds.start,
      bounds.end
    )
    .first();

  const scoreResult = await env.DB
    .prepare(`
      SELECT
        CASE
          WHEN hunter_score BETWEEN 60 AND 69 THEN '60–69'
          WHEN hunter_score BETWEEN 70 AND 79 THEN '70–79'
          WHEN hunter_score BETWEEN 80 AND 89 THEN '80–89'
          WHEN hunter_score BETWEEN 90 AND 100 THEN '90–100'
        END AS score_group,
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
      GROUP BY score_group
    `)
    .bind(bounds.start, bounds.end)
    .all();

  const minuteRows = await getBetReadyMinuteStatsForBounds(env, bounds);

  // Full-month recalculation with the CURRENT BET READY filter.
  // Historical D1 rows are not modified or deleted.
  const cleanStart = bounds.start;

  const cleanOverall = await env.DB
    .prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
        AVG(CASE WHEN result = 'GOAL HIT' AND goal_after_minutes IS NOT NULL THEN goal_after_minutes END) AS avg_goal_after,
        AVG(entry_odds) AS avg_entry_odds,
        SUM(CASE WHEN result IN ('GOAL HIT','NO GOAL') THEN 1 ELSE 0 END) AS financial_bets,
        SUM(
          CASE
            WHEN result = 'GOAL HIT' THEN ? * (entry_odds - 1)
            WHEN result = 'NO GOAL' THEN -?
            ELSE 0
          END
        ) AS profit_loss
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
    `)
    .bind(
      REPORT_STAKE,
      REPORT_STAKE,
      cleanStart,
      bounds.end
    )
    .first();

  const oddsResult = await env.DB
    .prepare(`
      SELECT
        CASE
          WHEN entry_odds >= 1.00 AND entry_odds < 1.40 THEN '1.00–1.39'
          WHEN entry_odds >= 1.40 AND entry_odds < 1.70 THEN '1.40–1.69'
          WHEN entry_odds >= 1.70 AND entry_odds < 2.00 THEN '1.70–1.99'
          WHEN entry_odds >= 2.00 AND entry_odds < 2.50 THEN '2.00–2.49'
          WHEN entry_odds >= 2.50 AND entry_odds < 3.50 THEN '2.50–3.49'
          WHEN entry_odds >= 3.50 AND entry_odds < 5.00 THEN '3.50–4.99'
          ELSE '5.00+'
        END AS odds_group,
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
        AVG(entry_odds) AS avg_entry_odds,
        SUM(
          CASE
            WHEN result = 'GOAL HIT' THEN ? * (entry_odds - 1)
            WHEN result = 'NO GOAL' THEN -?
            ELSE 0
          END
        ) AS profit_loss
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
      GROUP BY odds_group
    `)
    .bind(
      REPORT_STAKE,
      REPORT_STAKE,
      bounds.start,
      bounds.end
    )
    .all();

  const cleanOddsResult = await env.DB
    .prepare(`
      SELECT
        CASE
          WHEN entry_odds >= 1.00 AND entry_odds < 1.40 THEN '1.00–1.39'
          WHEN entry_odds >= 1.40 AND entry_odds < 1.70 THEN '1.40–1.69'
          WHEN entry_odds >= 1.70 AND entry_odds < 2.00 THEN '1.70–1.99'
          WHEN entry_odds >= 2.00 AND entry_odds < 2.50 THEN '2.00–2.49'
          WHEN entry_odds >= 2.50 AND entry_odds < 3.50 THEN '2.50–3.49'
          WHEN entry_odds >= 3.50 AND entry_odds < 5.00 THEN '3.50–4.99'
          ELSE '5.00+'
        END AS odds_group,
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
        AVG(entry_odds) AS avg_entry_odds,
        SUM(
          CASE
            WHEN result = 'GOAL HIT' THEN ? * (entry_odds - 1)
            WHEN result = 'NO GOAL' THEN -?
            ELSE 0
          END
        ) AS profit_loss
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
      GROUP BY odds_group
    `)
    .bind(
      REPORT_STAKE,
      REPORT_STAKE,
      cleanStart,
      bounds.end
    )
    .all();

  const total = Number(overall?.total || 0);
  const goals = Number(overall?.goals || 0);
  const noGoals = Number(overall?.no_goals || 0);
  const resolved = goals + noGoals;
  const open = Math.max(0, total - resolved);
  const rate = resolved > 0 ? goals / resolved * 100 : 0;

  const avgGoalAfter = numberOrNull(overall?.avg_goal_after);
  const avgOdds = numberOrNull(overall?.avg_entry_odds);
  const financialBets = Number(overall?.financial_bets || 0);
  const profitLoss = Number(overall?.profit_loss || 0);
  const roi = financialBets > 0
    ? profitLoss / (financialBets * REPORT_STAKE) * 100
    : null;

  let message =
`${reportTitle}

📅 ${today}

🎯 ENTRY: ${total}
🟢 GOAL HIT: ${goals}
🔴 NO GOAL: ${noGoals}${open > 0 ? `\n⏳ OPEN: ${open}` : ""}

📈 Успеваемост: ${rate.toFixed(1)}%
⏱ Средно до гол: ${avgGoalAfter !== null ? avgGoalAfter.toFixed(1) + " мин." : "—"}
🎲 Avg odds: ${avgOdds !== null ? avgOdds.toFixed(2) : "—"}
💶 P/L: ${financialBets > 0 ? formatMoney(profitLoss) + " EUR" : "—"}
📈 ROI: ${roi !== null ? (roi > 0 ? "+" : "") + roi.toFixed(1) + "%" : "—"}

━━━━━━━━━━━━━━━━
⏱ BET READY — ПО ENTRY МИНУТА
━━━━━━━━━━━━━━━━
${formatBetReadyMinuteStats(minuteRows)}
${formatEarlyOddsOver150Row(earlyOddsOver150)}

━━━━━━━━━━━━━━━━
🔥 10–21′ — ПО HUNTER SCORE
━━━━━━━━━━━━━━━━
${formatEarlyScoreSplit(earlyScoreSplit)}

━━━━━━━━━━━━━━━━
🔥 BET READY — ПО HUNTER SCORE
━━━━━━━━━━━━━━━━
`;

  const scoreMap = new Map();
  for (const row of scoreResult?.results || []) {
    scoreMap.set(row.score_group, row);
  }

  for (const group of ["60–69", "70–79", "80–89", "90–100"]) {
    const row = scoreMap.get(group);
    if (!row) {
      message += `${group}: 0 ENTRY\n`;
      continue;
    }

    const rowTotal = Number(row.total || 0);
    const rowGoals = Number(row.goals || 0);
    const rowNoGoals = Number(row.no_goals || 0);
    const rowResolved = rowGoals + rowNoGoals;
    const rowRate = rowResolved > 0 ? rowGoals / rowResolved * 100 : 0;

    message += `${group}: ${rowTotal} ENTRY | ${rowGoals} GOAL | ${rowNoGoals} NO GOAL | ${rowRate.toFixed(1)}%\n`;
  }

  message +=
`\n━━━━━━━━━━━━━━━━
🎲 Само мачове с реален entry odds
🎯 LIVE 10–25′: Score ≥60
🕐 Europe/Sofia`;

  return message;
}


// ============================================================
// SHADOW STATS — /shadowstats
// Experimental 5–9 minute Hunter population
// ============================================================

async function buildShadowStats(env) {

  const result = await env.DB
    .prepare(`
      SELECT
        entry_minute,
        hunter_score,
        result,
        goal_after_minutes,
        entry_odds
      FROM hunter_signals
      WHERE entry_minute BETWEEN 5 AND 9
        AND hunter_score >= 50
        AND cloudbet_event_id IS NOT NULL
        AND TRIM(CAST(cloudbet_event_id AS TEXT)) <> ''
        AND entry_odds IS NOT NULL
        AND entry_odds > 1
        AND odds_available = 1
      ORDER BY created_at ASC
    `)
    .all();

  const rows = result?.results || [];

  const total = rows.length;
  const goals = rows.filter(r => r?.result === "GOAL HIT").length;
  const noGoals = rows.filter(r => r?.result === "NO GOAL").length;
  const open = Math.max(0, total - goals - noGoals);
  const resolved = goals + noGoals;
  const successRate = resolved > 0 ? goals / resolved * 100 : 0;

  const goalTimes = rows
    .filter(r => r?.result === "GOAL HIT")
    .map(r => numberOrNull(r?.goal_after_minutes))
    .filter(v => v !== null);

  const avgGoalAfter = goalTimes.length
    ? goalTimes.reduce((a, b) => a + b, 0) / goalTimes.length
    : null;

  const oddsRows = rows.filter(r => {
    const odds = numberOrNull(r?.entry_odds);
    return odds !== null && odds > 1;
  });

  let oddsPL = 0;
  let oddsResolved = 0;

  for (const row of oddsRows) {
    const odds = numberOrNull(row?.entry_odds);
    if (row?.result === "GOAL HIT") {
      oddsPL += REPORT_STAKE * (odds - 1);
      oddsResolved += 1;
    } else if (row?.result === "NO GOAL") {
      oddsPL -= REPORT_STAKE;
      oddsResolved += 1;
    }
  }

  const avgOdds = oddsRows.length
    ? oddsRows.reduce((sum, row) => sum + Number(row.entry_odds), 0) / oddsRows.length
    : null;

  const oddsROI = oddsResolved > 0
    ? oddsPL / (oddsResolved * REPORT_STAKE) * 100
    : null;

  let message =
`👻 SHADOW BET READY STATS — 5–9′

🧪 Само ранни сигнали, които реално са станали BET READY
🔥 Минимален Score: 50

🎯 ENTRY: ${total}
🟢 GOAL HIT: ${goals}
🔴 NO GOAL: ${noGoals}${open > 0 ? `\n⏳ OPEN: ${open}` : ""}

📈 Успеваемост: ${successRate.toFixed(1)}%
⏱ Средно до гол: ${avgGoalAfter !== null ? avgGoalAfter.toFixed(1) + " мин." : "—"}
🎲 Avg odds: ${avgOdds !== null ? avgOdds.toFixed(2) : "—"}
💶 P/L @ €${REPORT_STAKE.toFixed(0)}: ${oddsResolved ? formatMoney(oddsPL) + " EUR" : "—"}
📈 ROI: ${oddsROI !== null ? (oddsROI > 0 ? "+" : "") + oddsROI.toFixed(1) + "%" : "—"}

━━━━━━━━━━━━━━━━
⏱ ПО ТОЧНА ENTRY МИНУТА
━━━━━━━━━━━━━━━━
`;

  for (let minute = 5; minute <= 9; minute++) {
    const group = rows.filter(r => Number(r?.entry_minute) === minute);
    const g = group.filter(r => r?.result === "GOAL HIT").length;
    const ng = group.filter(r => r?.result === "NO GOAL").length;
    const resolvedMinute = g + ng;
    const rate = resolvedMinute > 0 ? g / resolvedMinute * 100 : 0;

    message += group.length
      ? `${minute}′: ${group.length} ENTRY | ${g} GOAL | ${ng} NO GOAL | ${rate.toFixed(1)}%\n`
      : `${minute}′: 0 ENTRY\n`;
  }

  message +=
`\n━━━━━━━━━━━━━━━━
🔥 ПО HUNTER SCORE
━━━━━━━━━━━━━━━━
`;

  for (const [minScore, maxScore, label] of [
    [50, 54, "50–54"],
    [55, 59, "55–59"],
    [60, 64, "60–64"],
    [65, 69, "65–69"],
    [70, 79, "70–79"],
    [80, 89, "80–89"],
    [90, 100, "90–100"]
  ]) {
    const group = rows.filter(r => {
      const score = Number(r?.hunter_score || 0);
      return score >= minScore && score <= maxScore;
    });
    const g = group.filter(r => r?.result === "GOAL HIT").length;
    const ng = group.filter(r => r?.result === "NO GOAL").length;
    const resolvedScore = g + ng;
    const rate = resolvedScore > 0 ? g / resolvedScore * 100 : 0;

    message += group.length
      ? `${label}: ${group.length} ENTRY | ${g} GOAL | ${ng} NO GOAL | ${rate.toFixed(1)}%\n`
      : `${label}: 0 ENTRY\n`;
  }

  message +=
`\n━━━━━━━━━━━━━━━━
👻 Само SHADOW BET READY — не влиза в /betstats
🎲 Cloudbet event + реален entry odds + odds_available
💾 Не-BET-READY Shadow сигналите не участват в тази команда
🕐 Europe/Sofia`;

  return message;
}


// ============================================================
// BET READY HISTORY — /betstats
// V6.7.10.7
// ============================================================

async function buildBetReadyStats(env) {

  const now = new Date();
  const local = getSofiaTime(now);
  const today = local.date;
  const currentMonth = getMonthKey(today);
  const bounds = getSofiaMonthUtcBounds(currentMonth);

  if (!bounds) {
    return `💰 BET READY STATS\n\n❌ Не успях да изчисля месечните граници.`;
  }

  const cleanStart =
    bounds.start > BETSTATS_CLEAN_START_UTC
      ? bounds.start
      : BETSTATS_CLEAN_START_UTC;

  const overall = await env.DB
    .prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
        AVG(CASE WHEN result = 'GOAL HIT' AND goal_after_minutes IS NOT NULL THEN goal_after_minutes END) AS avg_goal_after,
        AVG(entry_odds) AS avg_entry_odds,
        SUM(CASE WHEN result IN ('GOAL HIT','NO GOAL') THEN 1 ELSE 0 END) AS financial_bets,
        SUM(
          CASE
            WHEN result = 'GOAL HIT' THEN ? * (entry_odds - 1)
            WHEN result = 'NO GOAL' THEN -?
            ELSE 0
          END
        ) AS profit_loss
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
    `)
    .bind(REPORT_STAKE, REPORT_STAKE, cleanStart, bounds.end)
    .first();

  const dailyResult = await env.DB
    .prepare(`
      SELECT
        substr(datetime(created_at, '+3 hours'), 1, 10) AS day_key,
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
        AVG(entry_odds) AS avg_entry_odds,
        SUM(
          CASE
            WHEN result = 'GOAL HIT' THEN ? * (entry_odds - 1)
            WHEN result = 'NO GOAL' THEN -?
            ELSE 0
          END
        ) AS profit_loss
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
      GROUP BY day_key
      ORDER BY day_key DESC
      LIMIT 10
    `)
    .bind(REPORT_STAKE, REPORT_STAKE, cleanStart, bounds.end)
    .all();

  const minuteResult = await env.DB
    .prepare(`
      SELECT
        CASE
          WHEN entry_minute BETWEEN 10 AND 21 THEN '10–21′'
        END AS minute_group,
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
        AVG(entry_odds) AS avg_entry_odds,
        SUM(
          CASE
            WHEN result = 'GOAL HIT' THEN ? * (entry_odds - 1)
            WHEN result = 'NO GOAL' THEN -?
            ELSE 0
          END
        ) AS profit_loss
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
      GROUP BY minute_group
      ORDER BY CASE minute_group
        WHEN '10–21′' THEN 1
        WHEN '22–25′' THEN 2
      END
    `)
    .bind(REPORT_STAKE, REPORT_STAKE, cleanStart, bounds.end)
    .all();

  const earlyOddsOver150 = await getBetReadyEarlyOddsOver150Stats(env, cleanStart, bounds.end);
  const earlyScoreSplit = await getBetReadyEarlyScoreSplit(env, cleanStart, bounds.end);

  const scoreResult = await env.DB
    .prepare(`
      SELECT
        CASE
          WHEN hunter_score BETWEEN 60 AND 69 THEN '60–69'
          WHEN hunter_score BETWEEN 70 AND 79 THEN '70–79'
          WHEN hunter_score BETWEEN 80 AND 89 THEN '80–89'
          WHEN hunter_score BETWEEN 90 AND 100 THEN '90–100'
        END AS score_group,
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
      GROUP BY score_group
    `)
    .bind(cleanStart, bounds.end)
    .all();

  const oddsResult = await env.DB
    .prepare(`
      SELECT
        CASE
          WHEN entry_odds >= 1.00 AND entry_odds < 1.40 THEN '1.00–1.39'
          WHEN entry_odds >= 1.40 AND entry_odds < 1.70 THEN '1.40–1.69'
          WHEN entry_odds >= 1.70 AND entry_odds < 2.00 THEN '1.70–1.99'
          WHEN entry_odds >= 2.00 AND entry_odds < 2.50 THEN '2.00–2.49'
          WHEN entry_odds >= 2.50 AND entry_odds < 3.50 THEN '2.50–3.49'
          WHEN entry_odds >= 3.50 AND entry_odds < 5.00 THEN '3.50–4.99'
          ELSE '5.00+'
        END AS odds_group,
        COUNT(*) AS total,
        SUM(CASE WHEN result = 'GOAL HIT' THEN 1 ELSE 0 END) AS goals,
        SUM(CASE WHEN result = 'NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
        AVG(entry_odds) AS avg_entry_odds,
        SUM(
          CASE
            WHEN result = 'GOAL HIT' THEN ? * (entry_odds - 1)
            WHEN result = 'NO GOAL' THEN -?
            ELSE 0
          END
        ) AS profit_loss
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND ${BET_READY_HISTORY_SQL}
      GROUP BY odds_group
    `)
    .bind(REPORT_STAKE, REPORT_STAKE, cleanStart, bounds.end)
    .all();

  const total = Number(overall?.total || 0);
  const goals = Number(overall?.goals || 0);
  const noGoals = Number(overall?.no_goals || 0);
  const resolved = goals + noGoals;
  const open = Math.max(0, total - resolved);
  const rate = resolved > 0 ? goals / resolved * 100 : 0;
  const avgGoalAfter = numberOrNull(overall?.avg_goal_after);
  const avgOdds = numberOrNull(overall?.avg_entry_odds);
  const financialBets = Number(overall?.financial_bets || 0);
  const profitLoss = Number(overall?.profit_loss || 0);
  const roi = financialBets > 0
    ? profitLoss / (financialBets * REPORT_STAKE) * 100
    : null;

  let message =
`💰 BET READY STATS — CURRENT FILTER

📅 ${currentMonth} · целият месец по текущия BET READY филтър

🎯 ENTRY: ${total}
🟢 GOAL HIT: ${goals}
🔴 NO GOAL: ${noGoals}${open > 0 ? `\n⏳ OPEN: ${open}` : ""}

📈 Успеваемост: ${rate.toFixed(1)}%
⏱ Средно до гол: ${avgGoalAfter !== null ? avgGoalAfter.toFixed(1) + " мин." : "—"}
🎲 Avg odds: ${avgOdds !== null ? avgOdds.toFixed(2) : "—"}
💶 P/L: ${financialBets > 0 ? formatMoney(profitLoss) + " EUR" : "—"}
📈 ROI: ${roi !== null ? (roi > 0 ? "+" : "") + roi.toFixed(1) + "%" : "—"}

━━━━━━━━━━━━━━━━
📆 ПО ДНИ
━━━━━━━━━━━━━━━━
`;

  const dailyRows = dailyResult?.results || [];
  if (!dailyRows.length) {
    message += `Няма BET READY записи след фикса.\n`;
  } else {
    for (const row of dailyRows) {
      const dTotal = Number(row?.total || 0);
      const dGoals = Number(row?.goals || 0);
      const dNoGoals = Number(row?.no_goals || 0);
      const dResolved = dGoals + dNoGoals;
      const dOpen = Math.max(0, dTotal - dResolved);
      const dRate = dResolved > 0 ? dGoals / dResolved * 100 : 0;
      const dOdds = numberOrNull(row?.avg_entry_odds);
      const dPL = Number(row?.profit_loss || 0);
      const dRoi = dResolved > 0 ? dPL / (dResolved * REPORT_STAKE) * 100 : null;

      message += `${row?.day_key || "—"}: ${dTotal} ENTRY | ${dGoals} GOAL | ${dNoGoals} NO GOAL${dOpen ? ` | ${dOpen} OPEN` : ""} | ${dRate.toFixed(1)}%\n`;
      message += `   🎲 ${dOdds !== null ? dOdds.toFixed(2) : "—"} | 💶 ${dResolved ? formatMoney(dPL) + " EUR" : "—"} | ROI ${dRoi !== null ? (dRoi > 0 ? "+" : "") + dRoi.toFixed(1) + "%" : "—"}\n`;
    }
  }

  message += `\n━━━━━━━━━━━━━━━━
🏦 ВИРТУАЛНА БАНКА · €${BETSTATS_START_BANK.toFixed(2)} START
━━━━━━━━━━━━━━━━
`;

  let virtualBank = BETSTATS_START_BANK;
  const bankRows = [...dailyRows].reverse();

  if (!bankRows.length) {
    message += `Няма завършени дни.\n`;
  } else {
    for (const row of bankRows) {
      const dGoals = Number(row?.goals || 0);
      const dNoGoals = Number(row?.no_goals || 0);
      const dResolved = dGoals + dNoGoals;
      const dPL = Number(row?.profit_loss || 0);
      const openingBank = virtualBank;

      // Flat-stake research: the stake stays REPORT_STAKE (10 EUR).
      // We do not stop the simulation if the virtual bank falls below the stake;
      // this is a historical accounting curve, not an execution engine.
      virtualBank += dPL;

      const bankReturn = openingBank !== 0
        ? dPL / openingBank * 100
        : null;

      message +=
        `${row?.day_key || "—"}: €${openingBank.toFixed(2)} → ${dPL >= 0 ? "+" : ""}€${dPL.toFixed(2)} → €${virtualBank.toFixed(2)}` +
        `${dResolved ? ` | ${dResolved} bets` : ""}` +
        `${bankReturn !== null ? ` | ${bankReturn >= 0 ? "+" : ""}${bankReturn.toFixed(1)}% bank` : ""}\n`;
    }

    const totalBankPL = virtualBank - BETSTATS_START_BANK;
    const bankGrowth = BETSTATS_START_BANK > 0
      ? totalBankPL / BETSTATS_START_BANK * 100
      : null;

    message +=
      `\n💰 Текуща виртуална банка: €${virtualBank.toFixed(2)}\n` +
      `📊 Промяна: ${totalBankPL >= 0 ? "+" : ""}€${totalBankPL.toFixed(2)}` +
      `${bankGrowth !== null ? ` | ${bankGrowth >= 0 ? "+" : ""}${bankGrowth.toFixed(1)}% спрямо началната банка` : ""}\n` +
      `🎯 Flat stake: €${REPORT_STAKE.toFixed(2)} на BET READY`;
  }

  message += `\n━━━━━━━━━━━━━━━━
⏱ ПО ENTRY МИНУТА
━━━━━━━━━━━━━━━━
`;

  const minuteMap = new Map((minuteResult?.results || []).map(row => [row.minute_group, row]));
  for (const group of BET_READY_MINUTE_GROUPS) {
    const row = minuteMap.get(group.label);
    const n = Number(row?.total || 0);
    const g = Number(row?.goals || 0);
    const ng = Number(row?.no_goals || 0);
    const r = g + ng;
    const hit = r ? g / r * 100 : 0;
    const av = numberOrNull(row?.avg_entry_odds);
    const pl = Number(row?.profit_loss || 0);
    const rr = r ? pl / (r * REPORT_STAKE) * 100 : null;
    message += n
      ? `${group.label}: ${n} ENTRY | ${g} GOAL | ${ng} NO GOAL | ${hit.toFixed(1)}%\n   🎲 ${av !== null ? av.toFixed(2) : "—"} | 💶 ${r ? formatMoney(pl) + " EUR" : "—"} | ROI ${rr !== null ? (rr > 0 ? "+" : "") + rr.toFixed(1) + "%" : "—"}\n`
      : `${group.label}: 0 ENTRY\n`;
  }

  message += `\n━━━━━━━━━━━━━━━━\n🎯 10–21′ + ODDS > 1.50\n━━━━━━━━━━━━━━━━\n${formatEarlyOddsOver150Row(earlyOddsOver150)}\n`;

  message += `\n━━━━━━━━━━━━━━━━\n🔥 10–21′ — ПО HUNTER SCORE\n━━━━━━━━━━━━━━━━\n${formatEarlyScoreSplit(earlyScoreSplit)}\n`;

  message += `\n━━━━━━━━━━━━━━━━
🔥 ПО HUNTER SCORE
━━━━━━━━━━━━━━━━
`;

  const scoreMap = new Map((scoreResult?.results || []).map(row => [row.score_group, row]));
  for (const group of ["60–69", "70–79", "80–89", "90–100"]) {
    const row = scoreMap.get(group);
    const n = Number(row?.total || 0);
    const g = Number(row?.goals || 0);
    const ng = Number(row?.no_goals || 0);
    const r = g + ng;
    message += n
      ? `${group}: ${n} ENTRY | ${g} GOAL | ${ng} NO GOAL | ${(r ? g / r * 100 : 0).toFixed(1)}%\n`
      : `${group}: 0 ENTRY\n`;
  }

  message += `\n━━━━━━━━━━━━━━━━
🎲 ПО ENTRY ODDS
━━━━━━━━━━━━━━━━
`;

  const oddsOrder = ["1.00–1.39","1.40–1.69","1.70–1.99","2.00–2.49","2.50–3.49","3.50–4.99","5.00+"];
  const oddsMap = new Map((oddsResult?.results || []).map(row => [row.odds_group, row]));

  for (const group of oddsOrder) {
    const row = oddsMap.get(group);
    const n = Number(row?.total || 0);
    const g = Number(row?.goals || 0);
    const ng = Number(row?.no_goals || 0);
    const r = g + ng;
    const hit = r ? g / r * 100 : 0;
    const av = numberOrNull(row?.avg_entry_odds);
    const be = av !== null && av > 0 ? 100 / av : null;
    const pl = Number(row?.profit_loss || 0);
    const rr = r ? pl / (r * REPORT_STAKE) * 100 : null;

    message += n
      ? `${group}: ${n} ENTRY | ${g} GOAL | ${ng} NO GOAL | ${hit.toFixed(1)}%\n   🎲 Avg ${av !== null ? av.toFixed(2) : "—"} | ⚖️ BE ${be !== null ? be.toFixed(1) + "%" : "—"}\n   💶 ${r ? formatMoney(pl) + " EUR" : "—"} | ROI ${rr !== null ? (rr > 0 ? "+" : "") + rr.toFixed(1) + "%" : "—"}\n`
      : `${group}: 0 ENTRY\n`;
  }

  message += `\n━━━━━━━━━━━━━━━━
✅ BET READY за целия ${currentMonth}
🎯 10–25′: Score >=60 | 22′+ НЕ СЕ ВЗИМАТ
♻️ Старите записи се преизчисляват по същия филтър
💾 Не са изтрити от D1
🕐 Europe/Sofia`;

  return message;
}


// ============================================================
// V6.7.10.34 — LIVE HUNTER FILTER DIAGNOSTICS
// READ ONLY — DOES NOT CREATE/UPDATE SIGNALS
// ============================================================

async function buildLiveHunterDiagnostics(env) {
  if (!env.V27) throw new Error("V27 binding missing");
  if (!env.DB) throw new Error("DB binding missing");

  const response = await env.V27.fetch(
    new Request("https://v27.internal/", {
      method: "GET",
      headers: { "Accept": "application/json" }
    })
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      "V27 HTTP " +
      response.status +
      " | " +
      body.substring(0, 300)
    );
  }

  const data = await response.json();

  if (data?.success !== true) {
    throw new Error("V27 returned success=false");
  }

  const matches =
    Array.isArray(data?.matches)
      ? data.matches
      : [];

  // Match the real Tracker duplicate/tracking check:
  // only currently TRACKING signals are in trackingMap during runTracker().
  const trackingResult = await env.DB
    .prepare(`
      SELECT match_id
      FROM hunter_signals
      WHERE status = 'TRACKING'
    `)
    .all();

  const trackingIds = new Set(
    (trackingResult?.results || [])
      .map(row => String(row?.match_id || ""))
      .filter(Boolean)
  );

  let firstHalf = 0;
  let zeroZero = 0;
  let minuteWindow = 0;
  let score64 = 0;
  let alreadyTracking = 0;
  let newEligible = 0;

  const eligible = [];
  const nearMisses = [];

  for (const match of matches) {
    const id = String(match?.id || "");
    const period = String(match?.period || "").toUpperCase();
    const minute = Number(match?.minute ?? 0);
    const home = Number(match?.score?.home ?? 0);
    const away = Number(match?.score?.away ?? 0);
    const hunterScore = Number(getHunterScore(match) || 0);

    const isFirstHalf =
      period === "1H" ||
      period === "FIRST" ||
      period === "FIRST HALF" ||
      period === "1ST HALF" ||
      period.includes("1H");

    if (!isFirstHalf) continue;
    firstHalf++;

    if (home !== 0 || away !== 0) continue;
    zeroZero++;

    if (minute < 10 || minute > 21) continue;
    minuteWindow++;

    if (hunterScore < 64) {
      nearMisses.push({
        id: id || null,
        match: match?.name || null,
        minute,
        hunter_score: hunterScore,
        reason: "SCORE_BELOW_64"
      });
      continue;
    }

    score64++;

    const tracked = id ? trackingIds.has(id) : false;

    if (tracked) {
      alreadyTracking++;
    } else {
      newEligible++;
    }

    eligible.push({
      id: id || null,
      match: match?.name || null,
      league: match?.league || null,
      period: match?.period || null,
      minute,
      minute_display: match?.minute_display || null,
      score: {
        home,
        away
      },
      hunter_score: hunterScore,
      required_score: 64,
      already_tracking: tracked,
      would_create_new_entry: !tracked
    });
  }

  return {
    success: true,
    version: "V6.7.10.35",
    diagnostic: "LIVE_HUNTER_FILTER",
    mode: "READ_ONLY",
    source: "V27_BINDING",
    filter: {
      period: "1H",
      score: "0:0",
      minute_from: 10,
      minute_to: 21,
      hunter_score_min: 64
    },
    funnel: {
      v27_received: matches.length,
      first_half: firstHalf,
      zero_zero: zeroZero,
      minute_10_21: minuteWindow,
      score_64_plus: score64,
      already_tracking: alreadyTracking,
      new_eligible: newEligible
    },
    eligible,
    near_misses_score_below_64: nearMisses.slice(0, 20),
    timestamp: new Date().toISOString()
  };
}


async function buildLiveHunterDiagnosticsMessage(env) {
  const data = await buildLiveHunterDiagnostics(env);
  const f = data?.funnel || {};

  let message =
`🧪 LIVE HUNTER CHECK

📡 V27 received: ${f.v27_received || 0}
1️⃣ 1H: ${f.first_half || 0}
🥅 0:0: ${f.zero_zero || 0}
⏱ 10–21′: ${f.minute_10_21 || 0}
🔥 Score >=64: ${f.score_64_plus || 0}
♻️ Already tracking: ${f.already_tracking || 0}
🆕 New eligible: ${f.new_eligible || 0}

🎯 LIVE FILTER: 10–21′ + Score >=60
🔒 READ ONLY`;

  const eligible = Array.isArray(data?.eligible) ? data.eligible : [];

  if (eligible.length) {
    message += `

━━━━━━━━━━━━━━━━
ELIGIBLE NOW
━━━━━━━━━━━━━━━━`;

    for (const row of eligible.slice(0, 10)) {
      message += `
${row.minute}' | ${row.hunter_score}/100 | ${row.match || "—"}
${row.already_tracking ? "♻️ ALREADY TRACKING" : "🆕 WOULD CREATE ENTRY"}`;
    }
  }

  return message;
}


// ============================================================
// V6.7.10.34 — YESTERDAY PIPELINE DIAGNOSTIC
// D1-only retrospective. It cannot reconstruct V27 matches that never became
// hunter_signals, but it shows every stored live-strategy candidate and where
// the downstream Cloudbet/odds pipeline ended.
// ============================================================

function previousSofiaDate(dateText) {
  const parts = String(dateText || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some(v => !Number.isFinite(v))) return null;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] - 1, 12, 0, 0));
  return d.toISOString().slice(0, 10);
}

async function buildYesterdayPipelineDiagnostics(env) {
  if (!env.DB) throw new Error("DB binding missing");

  const today = getSofiaTime(new Date()).date;
  const date = previousSofiaDate(today);
  const bounds = getSofiaDayUtcBounds(date);
  if (!date || !bounds) throw new Error("INVALID_YESTERDAY_BOUNDS");

  const rowsResult = await env.DB.prepare(`
    SELECT id, match_id, match_name, league, entry_time, entry_minute,
           hunter_score, cloudbet_event_id, cloudbet_match, matcher_score,
           entry_odds, odds_available, telegram_message_id,
           status, result, goal_minute, goal_after_minutes,
           created_at, updated_at
    FROM hunter_signals
    WHERE created_at >= ? AND created_at < ?
      AND entry_minute BETWEEN 10 AND 21
      AND hunter_score >= 64
    ORDER BY created_at ASC
  `).bind(bounds.start, bounds.end).all();

  const rows = rowsResult?.results || [];
  const classified = rows.map(row => {
    const eventId = row?.cloudbet_event_id !== null &&
      row?.cloudbet_event_id !== undefined &&
      String(row.cloudbet_event_id).trim() !== "";
    const odds = numberOrNull(row?.entry_odds);
    const oddsReady = eventId && odds !== null && odds > 1 &&
      Number(row?.odds_available || 0) === 1;
    const telegram = row?.telegram_message_id !== null &&
      row?.telegram_message_id !== undefined &&
      String(row.telegram_message_id).trim() !== "";

    let stage = "HUNTER_ONLY";
    if (eventId) stage = "MATCHED_NO_ODDS";
    if (oddsReady) stage = "BET_READY";

    return {
      match: row?.match_name || null,
      league: row?.league || null,
      entry_minute: Number(row?.entry_minute || 0),
      hunter_score: Number(row?.hunter_score || 0),
      stage,
      cloudbet_event_id: eventId ? String(row.cloudbet_event_id) : null,
      matcher_score: numberOrNull(row?.matcher_score),
      entry_odds: odds,
      odds_available: Number(row?.odds_available || 0) === 1,
      telegram_sent: telegram,
      status: row?.status || null,
      result: row?.result || null,
      goal_minute: numberOrNull(row?.goal_minute),
      goal_after_minutes: numberOrNull(row?.goal_after_minutes),
      created_at: row?.created_at || null
    };
  });

  const count = stage => classified.filter(x => x.stage === stage).length;
  const matched = classified.filter(x => x.cloudbet_event_id !== null).length;
  const ready = classified.filter(x => x.stage === "BET_READY").length;
  const over150 = classified.filter(x => x.stage === "BET_READY" && x.entry_odds > 1.50).length;
  const atOrBelow150 = classified.filter(x => x.stage === "BET_READY" && x.entry_odds <= 1.50).length;

  return {
    success: true,
    version: "V6.7.10.34",
    diagnostic: "YESTERDAY_PIPELINE",
    mode: "READ_ONLY_D1",
    date,
    timezone: TIME_ZONE,
    live_filter: "10-21_SCORE_GTE_64",
    note: "D1 can diagnose stored Hunter signals only; matches rejected before hunter_signals insertion are not reconstructable retrospectively.",
    summary: {
      hunter_entries: classified.length,
      unmatched: count("HUNTER_ONLY"),
      matched,
      matched_no_odds: count("MATCHED_NO_ODDS"),
      bet_ready: ready,
      bet_ready_odds_over_1_50: over150,
      bet_ready_odds_at_or_below_1_50: atOrBelow150,
      telegram_sent: classified.filter(x => x.telegram_sent).length,
      goals: classified.filter(x => x.result === "GOAL HIT").length,
      no_goals: classified.filter(x => x.result === "NO GOAL").length,
      open: classified.filter(x => x.result !== "GOAL HIT" && x.result !== "NO GOAL").length
    },
    signals: classified
  };
}

async function buildYesterdayPipelineDiagnosticsMessage(env) {
  const data = await buildYesterdayPipelineDiagnostics(env);
  const x = data.summary || {};
  let message = `🧪 YESTERDAY PIPELINE CHECK

📅 ${data.date}
🎯 LIVE FILTER: 10–21′ | Score >=64

📥 Hunter ENTRY: ${x.hunter_entries || 0}
❌ Unmatched: ${x.unmatched || 0}
🔗 Matched: ${x.matched || 0}
⏳ Matched / no odds: ${x.matched_no_odds || 0}
💰 BET READY: ${x.bet_ready || 0}

🎲 BET READY odds >1.50: ${x.bet_ready_odds_over_1_50 || 0}
🎲 BET READY odds <=1.50: ${x.bet_ready_odds_at_or_below_1_50 || 0}

📲 Telegram sent: ${x.telegram_sent || 0}
🟢 GOAL: ${x.goals || 0}
🔴 NO GOAL: ${x.no_goals || 0}
⏱ OPEN: ${x.open || 0}

━━━━━━━━━━━━━━━━
СИГНАЛИ
━━━━━━━━━━━━━━━━`;

  if (!data.signals?.length) {
    message += `\nНяма записани 10–21′ / Score >=64 Hunter сигнали за деня.`;
  } else {
    for (const row of data.signals) {
      const odds = row.entry_odds !== null && row.entry_odds !== undefined
        ? Number(row.entry_odds).toFixed(2) : "—";
      message += `\n\n${row.entry_minute}' | ${row.hunter_score}/100 | ${row.match}
${row.stage} | Event: ${row.cloudbet_event_id || "—"} | Odds: ${odds}
Telegram: ${row.telegram_sent ? "YES" : "NO"} | ${row.result || row.status || "—"}`;
    }
  }

  message += `\n\nℹ️ Това е D1 ретроспекция. Мачове, които не са стигнали до hunter_signals, не могат да се възстановят за вчера.`;
  return message;
}


// ============================================================
// V6.7.10.15 — PIPELINE DIAGNOSTICS
// ============================================================

async function buildPipelineDiagnostics(env, searchParams = null) {
  if (!env.DB) throw new Error("DB binding missing");

  const rawLimit = Number(searchParams?.get?.("limit") ?? 100);
  const limit = Math.max(1, Math.min(500, Number.isFinite(rawLimit) ? Math.floor(rawLimit) : 100));
  const date = String(searchParams?.get?.("date") || getSofiaTime(new Date()).date);
  const bounds = getSofiaDayUtcBounds(date);
  if (!bounds) throw new Error("INVALID_SOFIA_DATE");

  const result = await env.DB.prepare(`
    SELECT id, match_id, match_name, league, entry_time, entry_minute,
           hunter_score, cloudbet_event_id, entry_odds, cloudbet_max_stake,
           cloudbet_match, odds_available, matcher_score, telegram_message_id,
           status, result, created_at, updated_at
    FROM hunter_signals
    WHERE created_at >= ? AND created_at < ?
      AND entry_minute BETWEEN 10 AND 25
    ORDER BY created_at DESC
    LIMIT ?
  `).bind(bounds.start,bounds.end,limit).all();

  const summary = await env.DB.prepare(`
    SELECT COUNT(*) AS hunter_total,
      SUM(CASE WHEN cloudbet_event_id IS NOT NULL AND TRIM(CAST(cloudbet_event_id AS TEXT)) <> '' THEN 1 ELSE 0 END) AS event_id_total,
      SUM(CASE WHEN entry_odds IS NOT NULL AND entry_odds > 1 AND odds_available = 1 THEN 1 ELSE 0 END) AS odds_ready_total,
      SUM(CASE WHEN telegram_message_id IS NOT NULL THEN 1 ELSE 0 END) AS telegram_ready_total,
      SUM(CASE WHEN status='TRACKING' THEN 1 ELSE 0 END) AS tracking,
      SUM(CASE WHEN result='GOAL HIT' THEN 1 ELSE 0 END) AS goals,
      SUM(CASE WHEN result='NO GOAL' THEN 1 ELSE 0 END) AS no_goals
    FROM hunter_signals
    WHERE created_at >= ? AND created_at < ?
      AND entry_minute BETWEEN 10 AND 25
  `).bind(bounds.start,bounds.end).first();

  const signals=(result?.results || []).map(row=>{
    const hasEvent=row?.cloudbet_event_id!==null && row?.cloudbet_event_id!==undefined && String(row.cloudbet_event_id).trim()!=="";
    const odds=numberOrNull(row?.entry_odds);
    const oddsReady=hasEvent && odds!==null && odds>1 && Number(row?.odds_available||0)===1;
    const telegramSent=row?.telegram_message_id!==null && row?.telegram_message_id!==undefined && String(row.telegram_message_id).trim()!=="";
    return {
      id:row?.id??null, match_id:row?.match_id??null, match:row?.match_name??null,
      league:row?.league??null, entry_time:row?.entry_time??null,
      entry_minute:Number(row?.entry_minute??0), hunter_score:Number(row?.hunter_score??0),
      cloudbet:{
        matched:hasEvent,event_id:hasEvent?String(row.cloudbet_event_id):null,
        match:row?.cloudbet_match??null,matcher_score:numberOrNull(row?.matcher_score),
        entry_odds:odds,max_stake:numberOrNull(row?.cloudbet_max_stake),
        odds_available:Number(row?.odds_available||0)===1
      },
      pipeline:{hunter:true,event_id:hasEvent,odds_ready:oddsReady,telegram_entry_sent:telegramSent,bet_ready:oddsReady},
      football:{status:row?.status??null,result:row?.result??null},
      created_at:row?.created_at??null,updated_at:row?.updated_at??null
    };
  });

  const total=Number(summary?.hunter_total||0);
  const eventIds=Number(summary?.event_id_total||0);
  const oddsReady=Number(summary?.odds_ready_total||0);
  const telegramReady=Number(summary?.telegram_ready_total||0);

  return {
    success:true,version:"V6.7.10.18 10-25 ONLY + BETSTATS FIX",
    date,timezone:TIME_ZONE,population:"ALL_NORMAL_HUNTER_10_42",
    summary:{
      hunter_total:total,event_id_found:eventIds,event_id_missing:Math.max(0,total-eventIds),
      odds_ready:oddsReady,odds_missing:Math.max(0,total-oddsReady),
      telegram_bet_ready:telegramReady,telegram_not_sent:Math.max(0,total-telegramReady),
      tracking:Number(summary?.tracking||0),goals:Number(summary?.goals||0),no_goals:Number(summary?.no_goals||0)
    },
    signals
  };
}

async function buildPipelineDiagnosticsMessage(env) {
  const data=await buildPipelineDiagnostics(env,{get:(n)=>n==="limit"?"20":null});
  const x=data.summary||{};
  let message=`🧪 HUNTER PIPELINE DIAGNOSTICS

📅 ${data.date}
🎯 ALL HUNTER: ${x.hunter_total||0}
🔗 Event ID found: ${x.event_id_found||0}
❌ Event ID missing: ${x.event_id_missing||0}
🎲 Odds ready: ${x.odds_ready||0}
⏳ Odds missing: ${x.odds_missing||0}
📲 Telegram BET READY: ${x.telegram_bet_ready||0}
🙈 Telegram not sent: ${x.telegram_not_sent||0}

⚽ GOAL: ${x.goals||0}
🔴 NO GOAL: ${x.no_goals||0}
⏱ TRACKING: ${x.tracking||0}

━━━━━━━━━━━━━━━━
Последни сигнали
━━━━━━━━━━━━━━━━
`;
  for(const row of (data.signals||[])){
    const cb=row.cloudbet||{};
    message+=`\n${row.entry_minute}' | ${row.hunter_score}/100 | ${row.match}\nEvent: ${cb.event_id||"—"} | Odds: ${cb.entry_odds!==null&&cb.entry_odds!==undefined?Number(cb.entry_odds).toFixed(2):"—"} | Telegram: ${row.pipeline?.telegram_entry_sent?"YES":"NO"} | ${row.football?.result||row.football?.status||"—"}\n`;
  }
  message+=`\n💾 /stats = ALL Hunter 10–42\n✅ /betstats = BET READY only\n📲 ENTRY alerts = BET READY only`;
  return message;
}


// ============================================================
// STATS
// ============================================================


// ============================================================
// V6.7.10.34 — /2025stats
// Research/reporting only.
// Population: stored Hunter signals at entry minute 20–25 and Score >=60.
// No odds requirement. No change to live Telegram, Matcher or BET READY.
// Test window starts 2026-09-25 Sofia so the new 10–42 / Score >=60
// capture can be evaluated without older strategy periods dominating.
// ============================================================

async function get2025StatsRows(env, bounds) {
  if (!bounds) return [];

  const result = await env.DB
    .prepare(`
      SELECT
        entry_minute,
        hunter_score,
        result,
        goal_after_minutes
      FROM hunter_signals
      WHERE created_at >= ?
        AND created_at < ?
        AND entry_minute BETWEEN 20 AND 25
        AND hunter_score >= 60
      ORDER BY created_at ASC
    `)
    .bind(bounds.start, bounds.end)
    .all();

  return result?.results || [];
}


function summarize2025Rows(rows) {
  const source = Array.isArray(rows) ? rows : [];

  const summarize = (subset) => {
    const total = subset.length;
    const goals = subset.filter(x => x?.result === "GOAL HIT").length;
    const noGoals = subset.filter(x => x?.result === "NO GOAL").length;
    const open = Math.max(0, total - goals - noGoals);
    const resolved = goals + noGoals;
    const rate = resolved > 0 ? goals / resolved * 100 : 0;

    const goalTimes = subset
      .filter(x => x?.result === "GOAL HIT" && x?.goal_after_minutes !== null && x?.goal_after_minutes !== undefined)
      .map(x => Number(x.goal_after_minutes))
      .filter(Number.isFinite);

    const avgGoalAfter = goalTimes.length
      ? goalTimes.reduce((a, b) => a + b, 0) / goalTimes.length
      : null;

    return { total, goals, noGoals, open, resolved, rate, avgGoalAfter };
  };

  const total = summarize(source);

  const minutes = [];
  for (let minute = 20; minute <= 25; minute++) {
    minutes.push({
      label: `${minute}′`,
      minute,
      ...summarize(source.filter(x => Number(x?.entry_minute) === minute))
    });
  }

  // V6.7.10.34: exact Hunter Score values, not broad score buckets.
  // Include every integer score present in the 20–25′ sample, with a floor of 60–69
  // so the critical 64/65 boundary is always visible even when a value has 0 entries.
  const presentScores = source
    .map(x => Math.round(Number(x?.hunter_score)))
    .filter(score => Number.isFinite(score) && score >= 60 && score <= 100);

  const maxPresentScore = presentScores.length
    ? Math.max(...presentScores)
    : 69;

  const maxScore = Math.max(69, maxPresentScore);
  const scores = [];

  for (let score = 60; score <= maxScore; score++) {
    scores.push({
      label: String(score),
      score,
      ...summarize(
        source.filter(x => Math.round(Number(x?.hunter_score)) === score)
      )
    });
  }

  // Exact Score x Entry-minute matrix for 20/21/22/23/24/25.
  // Only scores with at least one entry are printed in the matrix to keep Telegram compact.
  const matrixScores = scores.filter(row => row.total > 0);
  const matrix = matrixScores.map(scoreRow => ({
    score: scoreRow.score,
    cells: minutes.map(minuteRow => ({
      minute: minuteRow.minute,
      ...summarize(
        source.filter(x =>
          Math.round(Number(x?.hunter_score)) === scoreRow.score &&
          Number(x?.entry_minute) === minuteRow.minute
        )
      )
    }))
  }));

  return { total, minutes, scores, matrix };
}


function format2025SummaryBlock(title, rows) {
  const stats = summarize2025Rows(rows);
  const s = stats.total;

  let text =
`${title}
ENTRY: ${s.total}
GOAL: ${s.goals}
NO GOAL: ${s.noGoals}
OPEN: ${s.open}
Success: ${s.rate.toFixed(1)}%
Avg time to GOAL: ${s.avgGoalAfter === null ? "—" : s.avgGoalAfter.toFixed(1) + " мин."}

⏱ ПО ТОЧНА ENTRY МИНУТА
`;

  for (const row of stats.minutes) {
    text += row.total
      ? `${row.label}: ${row.total} | ${row.goals}G ${row.noGoals}NG ${row.open}O | ${row.rate.toFixed(1)}%\n`
      : `${row.label}: 0 ENTRY\n`;
  }

  text += `\n🔥 ПО ТОЧЕН HUNTER SCORE\n`;

  for (const row of stats.scores) {
    text += row.total
      ? `${row.label}: ${row.total} | ${row.goals}G ${row.noGoals}NG ${row.open}O | ${row.rate.toFixed(1)}%\n`
      : `${row.label}: 0 ENTRY\n`;
  }

  text += `\n🧩 SCORE × ENTRY МИНУТА\n`;
  text += `Score | 20′ | 21′ | 22′ | 23′ | 24′ | 25′\n`;

  if (!stats.matrix.length) {
    text += `— няма сигнали —\n`;
  } else {
    for (const row of stats.matrix) {
      const cells = row.cells.map(cell => {
        if (!cell.total) return "—";
        if (cell.open > 0 && cell.resolved === 0) return `${cell.total}O`;
        if (cell.noGoals === 0 && cell.open === 0) return `${cell.total}G`;
        if (cell.goals === 0 && cell.open === 0) return `${cell.total}NG`;
        return `${cell.goals}G/${cell.noGoals}NG${cell.open ? `/${cell.open}O` : ""}`;
      });
      text += `${row.score} | ${cells.join(" | ")}\n`;
    }
  }

  text += `\nG=GOAL | NG=NO GOAL | O=OPEN`;
  return text.trim();
}

function formatLateCandidateBlock(rows) {
  const source = Array.isArray(rows) ? rows : [];
  const late = source.filter(x => {
    const minute = Number(x?.entry_minute);
    return minute >= 22 && minute <= 25;
  });

  const summarize = (subset) => {
    const total = subset.length;
    const goals = subset.filter(x => x?.result === "GOAL HIT").length;
    const noGoals = subset.filter(x => x?.result === "NO GOAL").length;
    const open = Math.max(0, total - goals - noGoals);
    const resolved = goals + noGoals;
    const rate = resolved > 0 ? goals / resolved * 100 : 0;
    return { total, goals, noGoals, open, resolved, rate };
  };

  let out = `🔬 LATE CANDIDATE 22–25′
`;
  out += `Observation only — НЕ влиза в BET READY
`;

  for (const threshold of [64, 65, 66, 67]) {
    const s = summarize(
      late.filter(x => Number(x?.hunter_score) >= threshold)
    );
    out += s.total
      ? `≥${threshold}: ${s.total} | ${s.goals}G ${s.noGoals}NG ${s.open}O | ${s.rate.toFixed(1)}%
`
      : `≥${threshold}: 0 ENTRY
`;
  }

  return out.trim();
}

async function build2025Stats(env) {
  const now = new Date();
  const local = getSofiaTime(now);
  const todayBounds = getSofiaDayUtcBounds(local.date);

  if (!todayBounds) {
    return "❌ /2025stats: неуспешно изчисляване на Sofia date bounds.";
  }

  // V6.7.10.36: both TEST and TODAY counters are reset from the exact
  // requested moment. Historical D1 rows remain untouched.
  const resetStart = STATS_2025_RESET_UTC;
  const todayStart =
    todayBounds.start > resetStart
      ? todayBounds.start
      : resetStart;

  const testBounds = {
    start: resetStart,
    end: todayBounds.end
  };

  const todayResetBounds = {
    start: todayStart,
    end: todayBounds.end
  };

  const [testRows, todayRows] = await Promise.all([
    get2025StatsRows(env, testBounds),
    get2025StatsRows(env, todayResetBounds)
  ]);

  return `📊 HUNTER 20–25′ ANALYSIS
Score ≥60 | STATS ONLY
Live/BET READY: 10–25′ Score ≥60

🔄 RESET: ${STATS_2025_RESET_LABEL}
Старите D1 записи са запазени.

━━━━━━━━━━━━━━━━
🧪 TEST ОТ RESET
━━━━━━━━━━━━━━━━
${format2025SummaryBlock("20–25′", testRows)}

${formatLateCandidateBlock(testRows)}

━━━━━━━━━━━━━━━━
📅 TODAY ${local.date} — ОТ RESET
━━━━━━━━━━━━━━━━
${format2025SummaryBlock("20–25′", todayRows)}

${formatLateCandidateBlock(todayRows)}

ℹ️ 20–21′ може да попадне в live ≥64.
22–25′ остава observation/stats only.
LATE CANDIDATE сравнява ≥64 / ≥65 / ≥66 / ≥67 без промяна на live стратегията.`;
}


async function buildStats(env) {

  const now =
    new Date();


  const local =
    getSofiaTime(
      now
    );


  const today =
    local.date;


  const currentMonth =
    getMonthKey(
      today
    );


  const monthlyHistory =
    await getMonthlyHistory(
      env,
      currentMonth
    );


  const currentDetails =
    await getCurrentMonthDetails(
      env,
      currentMonth
    );

  const currentMonthBounds = getSofiaMonthUtcBounds(currentMonth);
  const currentOddsStats = await getOddsStatsForBounds(env, currentMonthBounds);


  const dailyBounds =
    getSofiaDayUtcBounds(
      today
    );


  const daily =
    dailyBounds
      ? await env.DB
          .prepare(`
            SELECT

              COUNT(*) AS total,

              SUM(
                CASE
                  WHEN result = 'GOAL HIT'
                  THEN 1
                  ELSE 0
                END
              ) AS goals,

              SUM(
                CASE
                  WHEN result = 'NO GOAL'
                  THEN 1
                  ELSE 0
                END
              ) AS no_goals,

              AVG(
                CASE
                  WHEN result = 'GOAL HIT'
                  AND goal_after_minutes IS NOT NULL
                  THEN goal_after_minutes
                END
              ) AS avg_goal_after

            FROM hunter_signals

            WHERE created_at >= ?
              AND created_at < ?
              AND ${HUNTER_HISTORY_SQL}
          `)
          .bind(
            dailyBounds.start,
            dailyBounds.end
          )
          .first()
      : null;


  const dailyMinuteRows =
    await getHunterMinuteStatsForBounds(
      env,
      dailyBounds
    );


  const dailyTotal =
    Number(
      daily?.total || 0
    );


  const dailyGoals =
    Number(
      daily?.goals || 0
    );


  const dailyNoGoals =
    Number(
      daily?.no_goals || 0
    );


  const dailyResolved =
    dailyGoals +
    dailyNoGoals;


  const dailyRate =
    dailyResolved > 0
      ? dailyGoals /
        dailyResolved *
        100
      : 0;


  const dailyAvg =
    daily?.avg_goal_after !==
      null &&
    daily?.avg_goal_after !==
      undefined
      ? Number(
          daily.avg_goal_after
        )
      : null;


  let message =
`📊 HUNTER MONTHLY REPORT

📅 ${formatMonthLabel(
  currentMonth
)}

`;


  for (
    const monthStats of
      monthlyHistory
  ) {

    message +=
      formatMonthlyBlock(
        monthStats
      ) +
      "\n\n";
  }


  message +=
`━━━━━━━━━━━━━━━━
🎯 ${formatMonthLabel(currentMonth)} — ПО HUNTER SCORE
━━━━━━━━━━━━━━━━
`;


  const scoreMap =
    new Map();


  for (
    const row of
      currentDetails.scoreRows
  ) {

    scoreMap.set(
      row.score_group,
      row
    );
  }


  const scoreGroups = [
    "60–64",
    "65–69",
    "70–79",
    "80–89",
    "90–100"
  ];


  for (
    const group of
      scoreGroups
  ) {

    const row =
      scoreMap.get(group);


    if (!row) {

      message +=
        `${group}: 0 ENTRY\n`;

      continue;
    }


    const rowTotal =
      Number(
        row.total || 0
      );


    const rowGoals =
      Number(
        row.goals || 0
      );


    const rowNoGoals =
      Number(
        row.no_goals || 0
      );


    const rowResolved =
      rowGoals +
      rowNoGoals;


    const rowRate =
      rowResolved > 0
        ? rowGoals /
          rowResolved *
          100
        : 0;


    message +=
      `${group}: ` +
      `${rowTotal} ENTRY | ` +
      `${rowGoals} GOAL | ` +
      `${rowNoGoals} NO GOAL | ` +
      `${rowRate.toFixed(1)}%\n`;
  }


  message +=
`
━━━━━━━━━━━━━━━━
⚽ СРЕДНО ДО ГОЛ ПО SCORE
━━━━━━━━━━━━━━━━
`;


  for (
    const group of
      scoreGroups
  ) {

    const row =
      scoreMap.get(
        group
      );


    const rowAvg =
      row?.avg_goal_after !==
        null &&
      row?.avg_goal_after !==
        undefined
        ? Number(
            row.avg_goal_after
          )
        : null;


    message +=
      `${group}: ` +
      (
        rowAvg !== null
          ? rowAvg.toFixed(1) +
            " мин."
          : "—"
      ) +
      "\n";
  }


  message +=
`
━━━━━━━━━━━━━━━━
⏱ ${formatMonthLabel(currentMonth)} — ПО ENTRY МИНУТА
━━━━━━━━━━━━━━━━
`;


  message +=
    formatHunterMinuteStats(
      currentDetails.minuteRows
    );


  message +=
`
━━━━━━━━━━━━━━━━
🕐 ${formatMonthLabel(currentMonth)} — ПО ЧАС НА ENTRY
━━━━━━━━━━━━━━━━
`;


  for (
    const row of
      currentDetails.hourRows
  ) {

    const total =
      Number(
        row?.total || 0
      );


    const goals =
      Number(
        row?.goals || 0
      );


    const noGoals =
      Number(
        row?.no_goals || 0
      );


    const resolved =
      goals +
      noGoals;


    const rate =
      resolved > 0
        ? goals /
          resolved *
          100
        : 0;


    message +=
      `${row.hour_group}: ` +
      `${total} ENTRY | ` +
      `${goals} GOAL | ` +
      `${noGoals} NO GOAL | ` +
      `${rate.toFixed(1)}%\n`;
  }


  const leagueRows =
    Array.isArray(
      currentDetails.leagueRows
    )
      ? currentDetails.leagueRows
      : [];


  const strongestLeagues =
    [...leagueRows]
      .sort(
        (a, b) =>
          b.rate - a.rate ||
          b.resolved -
            a.resolved ||
          b.total - a.total ||
          a.league.localeCompare(
            b.league
          )
      )
      .slice(
        0,
        LEAGUE_TOP_COUNT
      );


  const strongestNames =
    new Set(
      strongestLeagues.map(
        row =>
          row.league
      )
    );


  const weakestLeagues =
    [...leagueRows]
      .filter(
        row =>
          !strongestNames.has(
            row.league
          ) ||
          leagueRows.length <=
            LEAGUE_TOP_COUNT
      )
      .sort(
        (a, b) =>
          a.rate - b.rate ||
          b.resolved -
            a.resolved ||
          b.total - a.total ||
          a.league.localeCompare(
            b.league
          )
      )
      .slice(
        0,
        LEAGUE_BOTTOM_COUNT
      );


  message +=
`
━━━━━━━━━━━━━━━━
🏆 ${formatMonthLabel(currentMonth)} — ТОП 10 ЛИГИ
━━━━━━━━━━━━━━━━
`;


  if (
    strongestLeagues.length ===
      0
  ) {

    message +=
      `Няма достатъчно данни за лиги (минимум ${MIN_LEAGUE_RESOLVED} приключили сигнала).\n`;

  } else {

    strongestLeagues.forEach(
      (row, index) => {

        message +=
          `${index + 1}. ${row.league}\n` +
          `   ${row.total} ENTRY | ` +
          `${row.goals} GOAL | ` +
          `${row.no_goals} NO GOAL | ` +
          `${row.rate.toFixed(1)}%\n`;
      }
    );
  }


  message +=
`
━━━━━━━━━━━━━━━━
⚠️ ${formatMonthLabel(currentMonth)} — 10 НАЙ-СЛАБИ ЛИГИ
━━━━━━━━━━━━━━━━
`;


  if (
    weakestLeagues.length ===
      0
  ) {

    message +=
      `Няма достатъчно данни за лиги (минимум ${MIN_LEAGUE_RESOLVED} приключили сигнала).\n`;

  } else {

    weakestLeagues.forEach(
      (row, index) => {

        message +=
          `${index + 1}. ${row.league}\n` +
          `   ${row.total} ENTRY | ` +
          `${row.goals} GOAL | ` +
          `${row.no_goals} NO GOAL | ` +
          `${row.rate.toFixed(1)}%\n`;
      }
    );
  }


  const oddsTotal = Number(currentOddsStats?.total || 0);
  const oddsGoals = Number(currentOddsStats?.goals || 0);
  const oddsNoGoals = Number(currentOddsStats?.no_goals || 0);
  const oddsResolved = oddsGoals + oddsNoGoals;
  const oddsRate = oddsResolved > 0 ? oddsGoals / oddsResolved * 100 : 0;
  const oddsAvg = numberOrNull(currentOddsStats?.avg_entry_odds);
  const oddsBets = Number(currentOddsStats?.financial_bets || 0);
  const oddsPL = Number(currentOddsStats?.profit_loss || 0);
  const oddsROI = oddsBets > 0 ? oddsPL / (oddsBets * REPORT_STAKE) * 100 : null;

  message += `
━━━━━━━━━━━━━━━━
💰 ${formatMonthLabel(currentMonth)} — ODDS / BET STATISTICS
━━━━━━━━━━━━━━━━
🎯 Qualified: ${oddsTotal}
🟢 GOAL: ${oddsGoals} | 🔴 NO GOAL: ${oddsNoGoals}
📈 Success: ${oddsRate.toFixed(1)}%
🎲 Avg odds: ${oddsAvg !== null ? oddsAvg.toFixed(2) : '—'}
💶 P/L: ${oddsBets > 0 ? (oddsPL >= 0 ? '+' : '') + oddsPL.toFixed(2) + ' EUR' : '—'}
📈 ROI: ${oddsROI !== null ? (oddsROI >= 0 ? '+' : '') + oddsROI.toFixed(1) + '%' : '—'}
🎟 bets: ${oddsBets}
🎯 Filter: entry_odds > 1 + Score 60/65/70/75/80
`;

  message +=
`
━━━━━━━━━━━━━━━━
📅 ДНЕШЕН ОТЧЕТ
━━━━━━━━━━━━━━━━

📅 ${today}

🎯 ENTRY: ${dailyTotal}

🟢 GOAL HIT: ${dailyGoals}

🔴 NO GOAL: ${dailyNoGoals}

📈 Успеваемост:
${dailyRate.toFixed(1)}%

⏱ Средно до гол:
${
  dailyAvg !== null
    ? dailyAvg.toFixed(1) +
      " мин."
    : "—"
}

━━━━━━━━━━━━━━━━
⏱ ДНЕС — ПО ENTRY МИНУТА
━━━━━━━━━━━━━━━━
${formatHunterMinuteStats(
  dailyMinuteRows
)}
━━━━━━━━━━━━━━━━
💾 Данните са от hunter_signals
📚 Hunter history: всички нормални ENTRY 10–42′
💰 Odds/ROI: отделно само entry_odds > 1 + Score 60/65/70/75/80
🕐 Daily timezone: Europe/Sofia
📊 Месеците се изчисляват по Europe/Sofia
━━━━━━━━━━━━━━━━
NEXT GOAL HUNTER
━━━━━━━━━━━━━━━━`;


  return message;
}


// ============================================================
// HOUR × ENTRY MINUTE
// ============================================================

async function buildHourMinuteStatsMessage(
  env
) {

  const now =
    new Date();


  const local =
    getSofiaTime(
      now
    );


  const currentMonth =
    getMonthKey(
      local.date
    );


  const details =
    await getCurrentMonthDetails(
      env,
      currentMonth
    );


  const rows =
    Array.isArray(
      details?.hourMinuteRows
    )
      ? details.hourMinuteRows
      : [];


  let message =
`🧭 ${formatMonthLabel(currentMonth)} — ЧАС × ENTRY МИНУТА

`;


  for (
    const hourGroup of
      ENTRY_HOUR_GROUPS
  ) {

    message +=
`━━━━━━━━━━━━━━━━
🕐 ${hourGroup.label}
━━━━━━━━━━━━━━━━
`;


    for (
      const minuteGroup of
        ENTRY_MINUTE_GROUPS
    ) {

      const row =
        rows.find(
          r =>
            r?.hour_group ===
              hourGroup.label &&
            r?.minute_group ===
              minuteGroup.label
        );


      const total =
        Number(
          row?.total || 0
        );


      const goals =
        Number(
          row?.goals || 0
        );


      const noGoals =
        Number(
          row?.no_goals || 0
        );


      const resolved =
        goals +
        noGoals;


      const rate =
        resolved > 0
          ? goals /
            resolved *
            100
          : 0;


      if (
        total === 0
      ) {

        message +=
          `${minuteGroup.label}: 0 ENTRY\n`;

      } else {

        message +=
          `${minuteGroup.label}: ` +
          `${total} ENTRY | ` +
          `${goals} GOAL | ` +
          `${noGoals} NO GOAL | ` +
          `${rate.toFixed(1)}%\n`;
      }
    }


    message +=
      "\n";
  }


  message +=
`💾 hunter_signals
📚 Всички Hunter ENTRY 10–42′ (без shadow 5–9′)
🕐 Europe/Sofia`;


  return message;
}


// ============================================================
// DAILY REPORT
// ============================================================

async function sendDailyReport(
  env,
  local
) {

  const reportDate =
    getPreviousSofiaDate(
      local.date
    );


  const already =
    await env.DB
      .prepare(`
        SELECT id
        FROM daily_reports
        WHERE report_date = ?
        LIMIT 1
      `)
      .bind(
        reportDate
      )
      .first();


  if (already)
    return;


  const reportBounds =
    getSofiaDayUtcBounds(
      reportDate
    );


  if (!reportBounds) {

    throw new Error(
      "Could not calculate Sofia UTC bounds for " +
      reportDate
    );
  }


  const stats =
    await env.DB
      .prepare(`
        SELECT

          COUNT(*) AS total,

          SUM(
            CASE
              WHEN result = 'GOAL HIT'
              THEN 1
              ELSE 0
            END
          ) AS goals,

          SUM(
            CASE
              WHEN result = 'NO GOAL'
              THEN 1
              ELSE 0
            END
          ) AS no_goals,

          AVG(
            CASE
              WHEN entry_odds IS NOT NULL
               AND entry_odds > 1
              THEN entry_odds
            END
          ) AS avg_entry_odds,

          SUM(
            CASE
              WHEN result IN ('GOAL HIT', 'NO GOAL')
               AND entry_odds IS NOT NULL
               AND entry_odds > 1
              THEN 1
              ELSE 0
            END
          ) AS financial_bets,

          SUM(
            CASE
              WHEN result = 'GOAL HIT'
               AND entry_odds IS NOT NULL
               AND entry_odds > 1
              THEN ? * (entry_odds - 1)

              WHEN result = 'NO GOAL'
               AND entry_odds IS NOT NULL
               AND entry_odds > 1
              THEN -?

              ELSE 0
            END
          ) AS profit_loss

        FROM hunter_signals

        WHERE created_at >= ?
          AND created_at < ?
          AND ${REPORT_ELIGIBLE_SQL}
      `)
      .bind(
        REPORT_STAKE,
        REPORT_STAKE,
        reportBounds.start,
        reportBounds.end
      )
      .first();


  const minuteRows =
    await getMinuteStatsForBounds(
      env,
      reportBounds
    );


  const total =
    Number(
      stats?.total || 0
    );


  const goals =
    Number(
      stats?.goals || 0
    );


  const noGoals =
    Number(
      stats?.no_goals || 0
    );


  const resolved =
    goals +
    noGoals;


  const rate =
    resolved > 0
      ? goals /
        resolved *
        100
      : 0;


  const open =
    Math.max(
      0,
      total -
      resolved
    );


  const avgEntryOdds =
    numberOrNull(
      stats?.avg_entry_odds
    );


  const breakEvenOdds =
    goals > 0 &&
    resolved > 0
      ? resolved /
        goals
      : null;


  const financialBets =
    Number(
      stats?.financial_bets || 0
    );


  const profitLoss =
    Number(
      stats?.profit_loss || 0
    );


  const roi =
    financialBets > 0
      ? profitLoss /
        (
          financialBets *
          REPORT_STAKE
        ) *
        100
      : null;


  // V6.7.10.0: the automatic midnight report uses the exact same
  // formatter, filters and minute/score groups as /today.
  const message = await buildTodayStats(
    env,
    reportDate,
    "📊 HUNTER DAILY FINAL"
  );


  await sendTelegram(
    env,
    message
  );


  await env.DB
    .prepare(`
      INSERT INTO daily_reports (

        report_date,
        total,
        goals,
        no_goals,
        success_rate,
        created_at

      )

      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .bind(
      reportDate,
      total,
      goals,
      noGoals,
      rate,
      new Date()
        .toISOString()
    )
    .run();
}



// V6.7.10.45 — OBSERVATION ONLY: exact public Cloudbet site-feed odds.
// A disabled selection can have a visible price. This NEVER affects BET READY,
// placed bets, existing odds, retries or automatic execution.
async function directSiteOddsLookupV50(eventId: any): Promise<{odds: number|null; status: string; reason: string}> {
  const id=String(eventId??'').trim();
  if (!/^\d+$/.test(id)) return {odds:null,status:'UNKNOWN',reason:'EVENT_ID_MISSING'};
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),4500);
  try {
    const url=new URL('https://www.cloudbet.com/sports-api/c/v6/sports/events/'+encodeURIComponent(id));
    url.searchParams.set('entities','all');
    url.searchParams.set('locale','en');
    url.searchParams.set('markets','soccer.total_goals_period_first_half');
    const response=await fetch(url.toString(),{method:'GET',headers:{accept:'application/json'},signal:controller.signal});
    if(!response.ok) return {odds:null,status:'UNKNOWN',reason:'DIRECT_HTTP_'+response.status};
    const payload:any=await response.json();
    const event:any=payload?.event??payload;
    if(event?.id!=null && String(event.id)!==id) return {odds:null,status:'UNKNOWN',reason:'EVENT_ID_MISMATCH'};
    const market=event?.markets?.['soccer.total_goals_period_first_half'];
    const submarket=market?.submarkets?.['period=1h'];
    const selections=Array.isArray(submarket?.selections)?submarket.selections:[];
    const selection=selections.find((x:any)=>String(x?.outcome??'').toLowerCase()==='over' && String(x?.params??'').toLowerCase()==='total=0.5');
    if(!selection) return {odds:null,status:'UNKNOWN',reason:'DIRECT_TARGET_NOT_FOUND'};
    const status=String(selection.status??'UNKNOWN').toUpperCase();
    if(status!=='SELECTION_ENABLED') return {odds:null,status,reason:'DIRECT_NOT_ENABLED'};
    const odds=numberOrNull(selection.price);
    if(odds===null||odds<=1) return {odds:null,status,reason:'DIRECT_PRICE_INVALID'};
    return {odds,status,reason:'DIRECT_ENABLED'};
  } catch(e:any) { return {odds:null,status:'UNKNOWN',reason:e?.name==='AbortError'?'DIRECT_TIMEOUT':'DIRECT_FETCH_ERROR'}; }
  finally {clearTimeout(timer);}
}
async function directSiteOddsObservationV45(eventId:any):Promise<string> {
  const r=await directSiteOddsLookupV50(eventId);
  return r.odds===null?'— ('+r.reason+')':r.odds.toFixed(2)+' ('+r.status+')';
}

// ============================================================
// TELEGRAM
// ============================================================

async function sendTelegram(
  env,
  message,
  replyToMessageId = null
) {

  const token =
    env.TELEGRAM_BOT_TOKEN;


  const chatId =
    env.TELEGRAM_CHAT_ID;


  const text =
    String(
      message || ""
    );


  if (!text)
    return null;


  const chunks =
    splitTelegramMessage(
      text,
      3900
    );


  let firstMessageId =
    null;


  for (
    let i = 0;
    i < chunks.length;
    i++
  ) {

    const body = {
      chat_id:
        chatId,

      text:
        chunks[i]
    };


    if (
      i === 0 &&
      replyToMessageId !==
        null &&
      replyToMessageId !==
        undefined &&
      String(
        replyToMessageId
      ) !== ""
    ) {

      body.reply_parameters = {
        message_id:
          Number(
            replyToMessageId
          )
      };
    }


    const response =
      await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method:
            "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body:
            JSON.stringify(
              body
            )
        }
      );


    const responseText =
      await response.text();


    if (!response.ok) {

      throw new Error(
        "Telegram HTTP " +
        response.status +
        " | " +
        responseText.substring(
          0,
          500
        )
      );
    }


    try {

      const result =
        JSON.parse(
          responseText
        );


      if (
        result?.ok === true &&
        result?.result?.message_id !==
          undefined
      ) {

        const messageId =
          Number(
            result.result.message_id
          );


        if (
          firstMessageId ===
            null
        ) {

          firstMessageId =
            messageId;
        }
      }

    } catch (error) {

      console.error(
        "TELEGRAM RESPONSE PARSE ERROR",
        error?.message ||
        String(error)
      );
    }
  }


  return firstMessageId;
}


function splitTelegramMessage(
  text,
  maxLength = 3900
) {

  const source =
    String(
      text || ""
    );


  if (
    source.length <=
      maxLength
  ) {

    return [
      source
    ];
  }


  const lines =
    source.split(
      "\n"
    );


  const chunks = [];


  let current =
    "";


  for (
    const line of lines
  ) {

    const candidate =
      current
        ? current +
          "\n" +
          line
        : line;


    if (
      candidate.length <=
        maxLength
    ) {

      current =
        candidate;

      continue;
    }


    if (current) {

      chunks.push(
        current
      );

      current =
        "";
    }


    if (
      line.length <=
        maxLength
    ) {

      current =
        line;

      continue;
    }


    let remaining =
      line;


    while (
      remaining.length >
        maxLength
    ) {

      chunks.push(
        remaining.slice(
          0,
          maxLength
        )
      );


      remaining =
        remaining.slice(
          maxLength
        );
    }


    current =
      remaining;
  }


  if (current) {

    chunks.push(
      current
    );
  }


  return chunks;
}


// ============================================================
// ENTRY MESSAGE — V6.7 CLOUDBET ODDS
// ============================================================

function formatEntryMessage(
  m,
  score,
  local,
  cloudbet = null,
  betReady = null,
  directSiteOdds = null
) {

  const home =
    m?.score?.home ??
    0;


  const away =
    m?.score?.away ??
    0;


  const minute =
    Number(
      m?.minute ?? 0
    );


  const minuteDisplay =
    m?.minute_display ||
    (
      minute +
      "'"
    );


  const league =
    m?.league ||
    m?.tournament ||
    m?.competition ||
    "LIVE";


  // ==========================================================
  // CLOUDBET MATCH STATUS
  // ==========================================================

  const eventId =
    cloudbet?.event_id ??
    null;


  const matched =
    cloudbet?.success ===
      true &&
    eventId !== null &&
    eventId !==
      undefined &&
    String(
      eventId
    ).trim() !== "";


  const directAiMatched =
    matched &&
    String(cloudbet?.match_source || "").toUpperCase() === "AI";

  let cloudbetText =
    matched
      ? directAiMatched
        ? "🔗 CLOUDBET: ✅ AI MATCHED"
        : "🔗 CLOUDBET: ✅ MATCHED"
      : "🔗 CLOUDBET: ❌ UNMATCHED";


  if (matched) {

    if (
      cloudbet?.match
    ) {

      cloudbetText +=
        `\n🎯 Cloudbet: ${cloudbet.match}`;
    }


    cloudbetText +=
      `\n🆔 Event: ${eventId}`;


    const matcherScore =
      numberOrNull(
        cloudbet?.matcher_score
      );


    if (matcherScore !== null) {
      if (directAiMatched) {
        cloudbetText += `
🤖 AI Match: ${(matcherScore * 100).toFixed(0)}%`;
      } else {
        cloudbetText += `
📊 Matcher: ${matcherScore.toFixed(3)}`;
      }
    }


    const price =
      numberOrNull(
        cloudbet?.price
      );


    if (
      cloudbet?.odds_available ===
        true &&
      price !== null
    ) {

      cloudbetText +=
        `\n🎲 Entry odds: ${price.toFixed(2)}`;

    } else {

      cloudbetText +=
        "\n🎲 Entry odds: WAITING";
    }
  }


  if (!matched && cloudbet) {
    const matcherReason = cloudbet?.matcher_reason ?? null;
    if (matcherReason) {
      cloudbetText += `\n🔎 Matcher: ${matcherReason}`;
    }

    const attempts = Number(cloudbet?.matcher_attempts ?? 0);
    if (attempts > 0) {
      cloudbetText += `\n🔁 Matcher attempts: ${attempts}`;
    }

    const minuteDiff = numberOrNull(cloudbet?.minute_difference);
    if (minuteDiff !== null) {
      cloudbetText += `\n⏱ Minute diff: ${minuteDiff}`;
    }
  }


  // ==========================================================
  // BET READY STATUS
  // ==========================================================

  // V6.7.9.3 HARD GUARD:
  // Bet Worker is PRE-FLIGHT only. It must never promote a rejected/stale
  // AI candidate into Telegram as a successful match.
  // The final Cloudbet identity is accepted ONLY from `cloudbet`, which is
  // already resolved by the Tracker's parallel Mechanical + AI matcher.
  // Therefore confidence 0%, rejected AI candidates and stale event_ids
  // can never become `✅ AI MATCHED` here.

  const waitingAction =
    betReady?.action === "WAITING_AI" ||
    betReady?.action === "PENDING_ODDS";

  const waitingReason =
    [
      "AI_MATCH_PENDING",
      "TARGET_ODDS_NOT_AVAILABLE",
      "EXACT_ODDS_EVENT_NOT_FOUND",
      "MATCHER_LIVE_FAILED",
      "CURRENT_ODDS_INVALID",
      "SELECTION_NOT_ENABLED",
      "MINUTE_UNKNOWN"
    ].includes(
      String(
        betReady?.reason || ""
      )
    );

  let betReadyText =
    "💰 BET READY: ❌ NO";

  if (
    betReady?.ready ===
      true
  ) {

    betReadyText =
      "💰 BET READY: ✅ YES (MANUAL)";

    const currentOdds =
      numberOrNull(
        betReady?.current_odds
      );

    if (
      currentOdds !== null
    ) {
      betReadyText +=
        `\n🎲 Current odds: ${currentOdds.toFixed(2)}`;
    }

    const maxStake =
      numberOrNull(
        betReady?.max_stake
      );

    if (
      maxStake !== null
    ) {
      betReadyText +=
        `\n💵 Max stake: ${maxStake.toFixed(2)}`;
    }

    const balance =
      numberOrNull(
        betReady
          ?.account_balance
      );

    if (
      balance !== null
    ) {
      betReadyText +=
        `\n💳 Balance: ${balance.toFixed(2)}`;
    }

  } else if (
    waitingAction ||
    waitingReason
  ) {

    betReadyText =
      "💰 BET READY: ⏳ WAITING";

    betReadyText +=
      `\nПричина: ${
        betReady?.reason ??
        "WAITING_FOR_AI_OR_ODDS"
      }`;

  } else {

    const reason =
      betReady?.reason ??
      (
        !matched
          ? (
              cloudbet?.matcher_reason ??
              "NO_CLOUDBET_EVENT_ID"
            )
          : "PREFLIGHT_NOT_READY"
      );

    betReadyText +=
      `\nПричина: ${reason}`;
  }


  return `🎯 HUNTER ENTRY

⚽ ${m?.match || "Unknown"}

🏆 ${league}

⏱ ${minuteDisplay}

📊 Резултат: ${home}:${away}

🔥 HUNTER SCORE: ${score}/100

${cloudbetText}
${directSiteOdds !== null ? '\nКоефициент от директно извличане: ' + directSiteOdds : ''}

${betReadyText}

🎯 Условие: 10–25′ | Score ≥60

🕐 ${local.text}

STATUS: TRACKING`;
}


// ============================================================
// GOAL MESSAGE
// ============================================================

function formatGoalMessage(
  existing,
  m,
  goalMinute,
  afterMinutes,
  source = "V27_SCORE"
) {

  return `🟢 GOAL HIT

⚽ ${existing.match_name}

🏆 ${existing.league}

📥 ENTRY:
${existing.entry_minute}'

⚽ ГОЛ:
${
  goalMinute !== null
    ? goalMinute + "'"
    : "—"
}

⏱ След ENTRY:
${
  afterMinutes !== null
    ? afterMinutes +
      " мин."
    : "—"
}

📊 HUNTER SCORE:
${existing.hunter_score}/100

📊 Резултат:
${m?.score?.home ?? 0}:${m?.score?.away ?? 0}

🔎 Потвърждение:
${String(source || "").startsWith("DF_SUI") ? "DF_SUI EVENT" : "V27 SCORE"}

RESULT: GOAL HIT`;
}


// ============================================================
// NO GOAL MESSAGE
// ============================================================

function formatNoGoalMessage(
  existing,
  m
) {

  return `🔴 NO GOAL

⚽ ${existing.match_name}

🏆 ${existing.league}

📥 ENTRY:
${existing.entry_minute}'

📊 HUNTER SCORE:
${existing.hunter_score}/100

⏱ КРАЙ НА 1H

Резултат:
${m?.score?.home ?? 0}:${m?.score?.away ?? 0}

RESULT: NO GOAL`;
}


// ============================================================
// SOFIA TIME
// ============================================================

function getSofiaTime(
  date
) {

  const parts =
    SOFIA_FORMATTER
      .formatToParts(
        date
      );


  const get =
    type =>
      parts.find(
        p =>
          p.type === type
      )?.value;


  const year =
    get("year");


  const month =
    get("month");


  const day =
    get("day");


  const hour =
    Number(
      get("hour")
    );


  const minute =
    Number(
      get("minute")
    );


  const second =
    Number(
      get("second")
    );


  return {
    date:
      `${year}-${month}-${day}`,

    hour,

    minute,

    second,

    text:
      `${day}.${month}.${year} ` +
      `${String(hour).padStart(2, "0")}:` +
      `${String(minute).padStart(2, "0")}:` +
      `${String(second).padStart(2, "0")}`
  };
}


// ============================================================
// PREVIOUS DATE
// ============================================================

function getPreviousSofiaDate(
  dateString
) {

  const parts =
    dateString
      .split("-")
      .map(
        Number
      );


  const d =
    new Date(
      Date.UTC(
        parts[0],
        parts[1] - 1,
        parts[2]
      )
    );


  d.setUTCDate(
    d.getUTCDate() -
    1
  );


  return (
    d.getUTCFullYear() +
    "-" +
    String(
      d.getUTCMonth() +
      1
    ).padStart(
      2,
      "0"
    ) +
    "-" +
    String(
      d.getUTCDate()
    ).padStart(
      2,
      "0"
    )
  );
}


// ============================================================
// NUMBER
// ============================================================

function numberOrNull(
  value
) {

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {

    return null;
  }


  const n =
    Number(
      value
    );


  return Number.isFinite(
    n
  )
    ? n
    : null;
}


// ============================================================
// CORS
// ============================================================

function corsHeaders() {

  return {
    "Access-Control-Allow-Origin":
      "*",

    "Access-Control-Allow-Methods":
      "GET,HEAD,POST,OPTIONS",

    "Access-Control-Allow-Headers":
      "Content-Type"
  };
}


// ============================================================
// JSON
// ============================================================

function json(
  data,
  status = 200
) {

  return new Response(
    JSON.stringify(
      data,
      null,
      2
    ),
    {
      status,

      headers: {
        "Content-Type":
          "application/json; charset=utf-8",

        ...corsHeaders(),

        "Cache-Control":
          "no-store"
      }
    }
  );
}



// V6.7.10.37 — isolated helper for /public-site-history only.
function getSofiaDateParts(value) {
  try {
    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return null;
    }

    const parts =
      new Intl.DateTimeFormat(
        "en-CA",
        {
          timeZone:
            "Europe/Sofia",
          year:
            "numeric",
          month:
            "2-digit",
          day:
            "2-digit",
          hour:
            "2-digit",
          minute:
            "2-digit",
          second:
            "2-digit",
          hourCycle:
            "h23"
        }
      )
        .formatToParts(date)
        .reduce(
          (acc, part) => {
            if (
              part.type !==
              "literal"
            ) {
              acc[part.type] =
                part.value;
            }
            return acc;
          },
          {}
        );

    return {
      date:
        `${parts.year}-${parts.month}-${parts.day}`,
      time:
        `${parts.hour}:${parts.minute}:${parts.second}`,
      hour:
        Number(
          parts.hour
        )
    };

  } catch {
    return null;
  }
}



// V6.7.10.54 — five minute CRON retries (+1,+2,+3,+4,+5), independent of Hunter signal lifecycle.
// The exact market is sourced only from the Bet Worker's /odds-debug same-event diagnostic.
async function ensureOddsRetryV44(env: any) {
  try { await env.DB.prepare(`ALTER TABLE hunter_signals ADD COLUMN bet_ready_at TEXT`).run(); }
  catch (_) { /* Column already exists on later CRON runs. */ }
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS hunter_odds_retry_v44 (
    match_id TEXT PRIMARY KEY, match_name TEXT, event_id TEXT, entry_time TEXT NOT NULL,
    entry_minute INTEGER, hunter_score REAL, initial_reason TEXT,
    state TEXT NOT NULL DEFAULT 'WAITING', attempt_count INTEGER NOT NULL DEFAULT 0,
    last_check_at TEXT, next_check_at TEXT, last_reason TEXT,
    found_at TEXT, found_odds REAL, notified_at TEXT, updated_at TEXT
  )`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS hunter_odds_retry_attempts_v44 (
    id INTEGER PRIMARY KEY AUTOINCREMENT, match_id TEXT NOT NULL,
    attempt_number INTEGER NOT NULL, checked_at TEXT NOT NULL,
    reason TEXT, event_id TEXT, odds REAL, http_status INTEGER,
    UNIQUE(match_id, attempt_number)
  )`).run();
}
async function oddsRetryRegister(env: any, r: any) {
  await ensureOddsRetryV44(env);
  const now = new Date().toISOString();
  const next = new Date(Date.parse(r.entry_time) + 60000).toISOString();
  await env.DB.prepare(`INSERT OR IGNORE INTO hunter_odds_retry_v44
    (match_id, match_name, event_id, entry_time, entry_minute, hunter_score,
     initial_reason, state, attempt_count, last_check_at, next_check_at, last_reason, updated_at)
    VALUES (?,?,?,?,?,?,?,'WAITING',0,?,?,?,?)`)
    .bind(String(r.match_id), r.match_name, r.event_id == null ? null : String(r.event_id),
      r.entry_time, r.entry_minute, r.hunter_score, r.initial_reason,
      now, next, r.initial_reason, now).run();
  // Initial odds lookup belongs to ENTRY, not to the five CRON retry attempts.
}
function exactOddsFromDebugV44(payload: any): number | null {
  const event = payload?.cloudbet_event;
  if (payload?.success !== true || event?.fetched !== true ||
      event?.same_event_id !== true || event?.exact_target_found !== true) return null;
  const target = event.exact_target;
  if (!target || typeof target !== 'object') return null;
  // Strict market identity: never infer from team-total or unrelated market nodes.
  const market = String(target.market_key ?? target.market ?? target.marketKey ?? '');
  const sub = String(target.submarket_key ?? target.submarket ?? target.period ?? '');
  const outcome = String(target.outcome ?? '').toLowerCase();
  const params = String(target.params ?? '').toLowerCase();
  const status = String(target.status ?? target.state ?? '').toUpperCase();
  if (market !== 'soccer.total_goals_period_first_half' || sub !== 'period=1h' ||
      outcome !== 'over' || params !== 'total=0.5' ||
      status !== 'SELECTION_ENABLED') return null;
  const price = numberOrNull(target.price ?? target.odds);
  return price !== null && price > 1 ? price : null;
}
async function processOddsRetryMinute(env: any) {
  await ensureOddsRetryV44(env);
  const now = new Date().toISOString();
  const due = await env.DB.prepare(`SELECT r.*, s.status AS hunter_status, s.entry_odds AS stored_odds,
    s.cloudbet_event_id AS stored_event_id, s.attack_score AS v2_attack,
    s.goal_pressure AS v2_pressure FROM hunter_odds_retry_v44 r
    LEFT JOIN hunter_signals s ON s.match_id=r.match_id
    WHERE r.state='WAITING' AND r.next_check_at <= ? ORDER BY r.entry_time LIMIT 40`)
    .bind(now).all();
  for (const row of due.results ?? []) {
    const id = String(row.match_id);
    if (!passesHunterV1BetReady({entry_minute:row.entry_minute,
      hunter_score:row.hunter_score,attack_score:row.v2_attack,
      goal_pressure:row.v2_pressure})) {
      await env.DB.prepare(`UPDATE hunter_odds_retry_v44 SET state='STOPPED',
        last_reason='V1_FILTERED',updated_at=? WHERE match_id=? AND state='WAITING'`)
        .bind(now,id).run();
      continue;
    }
    const age = Date.now() - Date.parse(String(row.entry_time));
    if (row.hunter_status !== 'TRACKING' || numberOrNull(row.stored_odds) > 1) {
      await env.DB.prepare(`UPDATE hunter_odds_retry_v44 SET state=?,updated_at=? WHERE match_id=? AND state='WAITING'`)
        .bind(numberOrNull(row.stored_odds)>1?'FOUND':'STOPPED', now, id).run();
      continue;
    }
    const attempt = Math.min(5, Number(row.attempt_count) + 1);
    let reason = 'EVENT_ID_MISSING', http: number | null = null, odds: number | null = null;
    const eventId = String(row.event_id ?? row.stored_event_id ?? '').trim();
    if (eventId && env.BET_WORKER) {
      try {
        const response = await env.BET_WORKER.fetch(new Request(
          'https://bet-worker.internal/odds-debug?event_id='+encodeURIComponent(eventId)));
        http = response.status;
        if (response.ok) {
          const payload = await response.json();
          odds = exactOddsFromDebugV44(payload);
          reason = odds !== null ? 'EXACT_TARGET_AVAILABLE' :
            payload?.cloudbet_event?.exact_target_found === true ? 'EXACT_TARGET_NOT_ENABLED_OR_UNVERIFIED' : 'TARGET_NOT_FOUND';
        } else reason = 'BET_WORKER_HTTP_'+response.status;
      } catch (e: any) { reason = 'BET_WORKER_ERROR_'+String(e?.message ?? e).slice(0,100); }
    } else if (!env.BET_WORKER) reason='BET_WORKER_BINDING_MISSING';
    if (odds === null && eventId) {
      const direct=await directSiteOddsLookupV50(eventId);
      if (direct.odds!==null) { odds=direct.odds; reason='DIRECT_ENABLED_MANUAL'; }
      else reason += '|'+direct.reason;
    }
    await env.DB.prepare(`INSERT OR IGNORE INTO hunter_odds_retry_attempts_v44
      (match_id,attempt_number,checked_at,reason,event_id,odds,http_status) VALUES (?,?,?,?,?,?,?)`)
      .bind(id,attempt,now,reason,eventId || null,odds,http).run();
    if (odds !== null && eventId) {
      // Fail closed: a quote alone does not prove a match is still 1H 0:0.
      let liveStillEligible = false;
      let liveReason = 'V27_UNAVAILABLE';
      try {
        if (!env.V27) {
          liveReason = 'V27_BINDING_MISSING';
        } else {
          const liveResponse = await env.V27.fetch(new Request('https://v27.internal/',
            {method:'GET',headers:{Accept:'application/json'}}));
          if (!liveResponse.ok) {
            liveReason = 'V27_HTTP_'+liveResponse.status;
          } else {
            const liveData:any = await liveResponse.json();
            const matches = Array.isArray(liveData?.matches) ? liveData.matches : [];
            const liveMatch = matches.find((m:any)=>String(m?.id??'')===id);
            if (liveData?.success !== true) liveReason = 'V27_SUCCESS_FALSE';
            else if (!liveMatch) liveReason = 'V27_MATCH_NOT_PRESENT';
            else {
              const minute = Number(liveMatch.minute);
              const period = String(liveMatch.period??'').toUpperCase();
              const firstHalf = period==='1H' || period==='FIRST' || period==='FIRST HALF' ||
                period==='1ST HALF' || period.includes('1H');
              const home = Number(liveMatch?.score?.home);
              const away = Number(liveMatch?.score?.away);
              if (!firstHalf) liveReason='NOT_FIRST_HALF_'+period.slice(0,30);
              else if (home!==0 || away!==0) liveReason='SCORE_NOT_0_0';
              else if (!Number.isFinite(minute) || minute<10 || minute>42) liveReason='MINUTE_NOT_ELIGIBLE';
              else { liveStillEligible=true; liveReason='LIVE_0_0_1H_CONFIRMED'; }
            }
          }
        }
      } catch (e:any) {
        liveReason='V27_RECHECK_ERROR_'+String(e?.message??e).slice(0,80);
        console.error('VIRTUAL_LIVE_RECHECK_ERROR',id,String(e?.message??e));
      }
      if (!liveStillEligible) {
        // A quote is not sufficient to declare BET READY. Keep an explicit reason.
        // A transient/unavailable feed may recover on the next minute; do not silently
        // mark a potentially valid quote as permanently STOPPED.
        const definitelyIneligible = liveReason==='SCORE_NOT_0_0' ||
          liveReason.startsWith('NOT_FIRST_HALF_') || liveReason==='MINUTE_NOT_ELIGIBLE';
        const next = new Date(Date.parse(String(row.entry_time)) + (attempt+1)*60000).toISOString();
        const state = definitelyIneligible ? 'STOPPED' : (attempt>=5 ? 'NOT_FOUND' : 'WAITING');
        await env.DB.prepare(`UPDATE hunter_odds_retry_v44 SET state=?,attempt_count=?,
          last_check_at=?,next_check_at=?,last_reason=?,updated_at=? WHERE match_id=? AND state='WAITING'`)
          .bind(state,attempt,now,next,'ODDS_'+reason+'|'+liveReason,now,id).run();
        await env.DB.prepare(`UPDATE hunter_odds_retry_attempts_v44 SET reason=? WHERE match_id=? AND attempt_number=?`)
          .bind(reason+'|'+liveReason,id,attempt).run();
        console.log('VIRTUAL_ODDS_RECHECK_BLOCKED',id,reason,odds,liveReason,state);
        continue;
      }
      // Re-check Hunter state atomically; callback must not turn an ended match into READY.
      const updated = await env.DB.prepare(`UPDATE hunter_signals SET entry_odds=?, odds_available=1,
        cloudbet_event_id=?, research_odds=?, research_odds_available=1,
        research_selection_status='SELECTION_ENABLED', research_event_id=?, research_lookup_at=?, bet_ready_at=?, updated_at=? WHERE match_id=? AND status='TRACKING'
        AND (entry_odds IS NULL OR entry_odds<=1) AND cloudbet_event_id=?`)
        .bind(odds,eventId,odds,eventId,now,now,now,id,eventId).run();
      if (Number(updated.meta?.changes ?? 0) > 0) {
        await env.DB.prepare(`UPDATE hunter_odds_retry_v44 SET state='FOUND', attempt_count=?,
          found_at=?,found_odds=?,last_reason=?,last_check_at=?,updated_at=? WHERE match_id=?`)
          .bind(attempt,now,odds,reason,now,now,id).run();
        const text = `🎯 HUNTER ENTRY — BET READY (MANUAL)\n📊 LIVE 10–21′ · Score ≥60\n\n⚽ ${row.match_name}\n📥 VIRTUAL ENTRY: ${row.entry_minute}'\n🔥 HUNTER SCORE: ${row.hunter_score}/100\n🎲 1H OVER 0.5: ${odds.toFixed(2)}\n🆔 Event: ${eventId}\n\n🔄 BET READY АКТИВИРАН: ${getSofiaTime(new Date()).text}\n🔄 ODDS FOUND: Проверка №${attempt}\n⏳ След ${Math.max(0,Math.round(age/60000))} мин.`;
        const messageId = await sendTelegram(env,text);
        if (messageId != null) {
          await env.DB.prepare(`UPDATE hunter_signals SET telegram_message_id=? WHERE match_id=? AND status='TRACKING'`)
            .bind(messageId,id).run();
          await env.DB.prepare(`UPDATE hunter_odds_retry_v44 SET notified_at=? WHERE match_id=?`).bind(now,id).run();
        }
        continue;
      }
      reason = reason+'|SIGNAL_UPDATE_REJECTED_STATE_OR_EVENT_ID';
      await env.DB.prepare(`UPDATE hunter_odds_retry_attempts_v44 SET reason=? WHERE match_id=? AND attempt_number=?`)
        .bind(reason,id,attempt).run();
    }
    if (attempt >= 5) {
      const ended = await env.DB.prepare(`UPDATE hunter_odds_retry_v44 SET state='NOT_FOUND',
        attempt_count=?,last_check_at=?,last_reason=?,updated_at=? WHERE match_id=? AND state='WAITING'`)
        .bind(attempt,now,reason,now,id).run();
      if (Number(ended.meta?.changes ?? 0) > 0) {
        // VIRTUAL expires silently: do not send ODDS NOT FOUND to Telegram.
        console.log('VIRTUAL_ODDS_EXPIRED_SILENT', id, reason);
      }
    } else {
      // Five CRON retries are scheduled at ENTRY + 1, 2, 3, 4, 5 minutes.
      const next = new Date(Date.parse(String(row.entry_time)) + (attempt+1)*60000).toISOString();
      await env.DB.prepare(`UPDATE hunter_odds_retry_v44 SET attempt_count=?,last_check_at=?,
        next_check_at=?,last_reason=?,updated_at=? WHERE match_id=? AND state='WAITING'`)
        .bind(attempt,now,next,reason,now,id).run();
    }
  }
}
