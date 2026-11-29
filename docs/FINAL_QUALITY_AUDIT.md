# AIRWISE AI - Final Quality Audit

**Project:** PromptWars Challenge 6 - AIRWISE AI
**Scope:** Evidence-based review of the current AIRWISE AI implementation, including the latest explainable-planning/CADR work and assistant request-size hardening.

## Executive summary

AIRWISE AI is a personalized clean-air decision prototype, not only an AQI dashboard. It combines city-specific Open-Meteo data and interactive forecast/pollutant visualizations with deterministic planning, household sensitivity presets, indoor suggestions, transport-emissions comparisons, an on-demand Gemini briefing with validated fallback, a shareable community advisory, and progress derived from saved actions and trips.

Existing authentication, persistence, AQI calculations, daily recommendations, and API routes were preserved except for targeted additions needed to return forecast timezone/two-day data and supply bounded context to the existing assistant route. No new dependencies or database migrations were added. Family presets remain local-only.

## Final verification results (2026-11-24)

| Check | Result |
|---|---|
| `npm run lint`, `npx tsc --noEmit`, `npm test` | PASS — latest implementation report records successful lint/type-check and 62 tests across 10 files. Not rerun in this documentation-only verification. |
| `npm run build` | PASS — production build executed for this verification. |
| `npm audit` | PASS — latest implementation report records zero vulnerabilities; not rerun in this verification. |
| Open-Meteo live API and city change | PASS — `/api/air-quality` returned New Delhi and Tokyo data with 48 hourly forecast points per city and all six pollutant fields. The browser changed from New Delhi to Tokyo and updated AQI, source timestamp, timezone, and six pollutant widgets. |
| Sample live readings | PASS — New Delhi, `2026-11-24T23:30` Asia/Kolkata: US AQI 155; PM2.5 89.2, PM10 90.3, CO 1243, NO₂ 66.2, SO₂ 34.9, O₃ 21. Tokyo, `2026-11-25T03:00` Asia/Tokyo: US AQI 64; PM2.5 4.3, PM10 5.3, CO 131, NO₂ 10.2, SO₂ 8, O₃ 68. These are modeled source responses, not sensor readings. |
| Live loading, error, and fallback behavior | PASS — city search showed a disabled loading control, surfaced the no-match error, and completed a successful Singapore refresh. A Gemini 503 produced the labeled rule-based planner fallback; chat displayed an error rather than a success-shaped response. |
| Gemini live response | PARTIAL — one direct `/api/assistant` request returned HTTP 200 with a 126-character generated answer. Subsequent UI calls encountered Gemini HTTP 503 (the app route returned 502); the daily planner fallback was visible and no credentials were printed. |
| Supabase anonymous auth, persistence, and RLS | PASS — `npm run test:supabase`: 25 checks passed, including anonymous sign-in, save/read, session reload, and cross-user SELECT/INSERT/UPDATE/DELETE isolation for preferences, completed actions, and impact records. Six generated test rows were removed. The script's anonymous auth identities may remain. |
| Browser persistence journey | PASS — in a separate `127.0.0.1` browser origin, preferences, a completed action, and a Metro impact record survived refresh. The action and trip were deleted and preferences reset afterward; this isolated test identity may remain. Existing user data was not used. |
| Mobile browser and accessibility spot checks | PARTIAL — 390px viewport (375px document client width) had no horizontal overflow; chart hover tooltip and text summary worked; 23 form controls had labels; six live/status regions were present; keyboard focus was visible; reduced motion and pause control worked; one decorative canvas rendered. Sample CSS-token contrast ratios: text/background 17.07:1, muted/surface 6.55:1, green/surface 9.98:1. Some mobile links were 15px tall and the pause control 34px tall, below the 44px target guideline. |
| Browser performance observation | PARTIAL — production page at 390px: LCP 364ms, CLS 0, TBT 115ms; FCP 232ms. These are local browser PerformanceObserver measurements, not Lighthouse results. Lighthouse and axe tooling were unavailable; Performance, Accessibility, Best Practices, and SEO scores are NOT VERIFIED. |
| Duplicate requests and particle overhead | PARTIAL — observed one `/api/air-quality` request per city search; both AQI charts and six pollutant widgets use the shared response. One in-flight request was aborted by a test reload. One canvas was present; source bounds particles to 150 at mobile widths/500 maximum, caps DPR at 2, and pauses for hidden tabs, reduced motion, and the pause control. CPU/GPU and React render profiling were not available. |
| Secret handling and Git ignore | PASS — `.env.local` is ignored and not tracked; repository scan found no high-confidence committed-secret patterns. Secret values were not read or printed. |
| README deployment instructions | PASS — environment and Vercel/Next.js instructions match the configured scripts and required optional services; the production build passed. A hosted deployment was not performed. |
| Full WCAG 2.2 AA, Lighthouse scores, coverage, hosted deployment | NOT VERIFIED |

## Hydration regression follow-up (2026-11-24)

- `CommunityAdvisory` now renders both Share and Copy advisory buttons unconditionally, so server HTML and the initial client render no longer depend on `navigator.share`. Capability detection happens only on click; unsupported Web Share falls back to the existing clipboard flow.
- Added a server-render regression test that asserts both actions are present in rendered markup.
- Rechecked recently added browser-dependent code: local-storage reads, timestamps, `matchMedia`, and randomized particle initialization occur in effects or event handlers, not during the initial render. Forecast formatting is deterministic; dashboard locale-formatted values use data fetched after the initial render or chart interactions. No additional confirmed initial-render mismatch was found.
- Production hard reloads of `/` and `/#air` both showed one Copy advisory button and one Share button; no hydration or console errors were observed.
- Browser interaction checks used stubbed Web Share/clipboard APIs: copy succeeded, supported share succeeded, unsupported share used clipboard successfully, cancellation displayed “Sharing cancelled.”, and rejected clipboard writes displayed the manual-copy fallback. These checks verify UI behavior, not native share-sheet availability.

## Visualization follow-up (2026-11-24)

- Added a reusable 24-hour AQI area chart in the air-quality view and Smart Day Planner. The chart starts at the selected city's current forecast hour, uses the existing US AQI classifier, labels relative lower/higher points, marks the current hour when present, and reports forecast min/max, timezone, source, timestamp, and stale/loading/missing states.
- Replaced the previous pollutant tiles with individual concentration indicators for PM2.5, PM10, carbon monoxide, nitrogen dioxide, sulfur dioxide, and ozone. Each uses its own explicitly labeled numeric scale; no unavailable value is drawn as zero and no shared severity threshold or AQI-contribution percentage is implied.
- Extended the existing single Open-Meteo request/schema with optional current CO/SO₂ values. A live API response verified all six pollutants and hourly AQI; no additional request or dependency was added.
- Reworked the existing mode chart as a horizontal emissions bar chart driven by the existing `calculateEmissions` factors and the existing selected/alternative comparison. The distance slider shares state with the numeric input; calculations and savings are not duplicated.
- AQI and emissions chart entry/update transitions are disabled when `prefers-reduced-motion` is enabled. The preference is read in an effect, preserving identical server and initial client markup.
- Existing passport ring now explicitly states completed versus remaining daily target. No historical chart was added because sufficient real historical records are not available.
- Added four focused transformation tests covering 24-hour slicing/current marker/high-low classification, missing pollutant values and individual scales, and reuse of emissions factors.
- Browser verification at 390px confirmed two rendered AQI graphs, visible highlighted points/current marker, working hover and keyboard tooltips, six pollutant indicators, responsive transport chart and keyboard slider, a single particle canvas, zero horizontal overflow, and no console/hydration errors. Touch-specific device emulation was not performed.

## Explainable planning and CADR follow-up

- Added a preferred city-local time-period selector and activity-aware Plan A/B/C options. Each plan can be expanded to inspect its rationale, actual modeled AQI evidence (or explicit unavailable status), timestamp/timezone where applicable, and assumptions. High-AQI or missing forecasts produce precautionary alternatives rather than a fabricated safe window.
- Added classroom support to indoor guidance and a metric/imperial room-sizing estimate: room volume × selected ACH, shown as m³/h and CFM. Unit changes preserve room dimensions; out-of-range or invalid entries show a visible error. The interface states that this is an engineering estimate, not a measured indoor condition or guaranteed outcome.
- Added focused planner tests for time-period prioritization, evidence-backed alternatives, and high-AQI fallback; CADR tests cover metric/imperial conversions, input bounds, and invalid values. Indoor tests cover classroom selection.
- Final validation after the latest code changes: lint and TypeScript passed; 62 tests across 10 files passed; production build passed; `npm audit` reported zero vulnerabilities.
- At 390px, the production page rendered three decision-plan cards, the CADR result, six pollutant widgets, three chart wrappers, and one decorative canvas. Document width was 375px. No console or page errors were captured. An immediate verification reload aborted an in-flight Open-Meteo request; live data refresh was not asserted in this pass.

## Confirmed issue fixed in this pass

- The assistant route previously rejected large bodies only when `Content-Length` was present, then used `request.json()` without an enforced streamed byte limit. The route now reads a bounded stream and rejects payloads above 16 KiB even without that header. The API regression test covers the missing-header case and the existing declared-length case.
- The endpoint still uses process-local rate limiting keyed by forwarded IP metadata. This is not distributed and depends on deployment proxy trust; configure provider-level abuse controls or trusted network identity before scaling public traffic.

## Implemented product capabilities

| Capability | Evidence in source/tests | Notes |
|---|---|---|
| Smart Day Planner | [`planner.ts`](../src/lib/planner.ts), [`planner.test.ts`](../src/lib/planner.test.ts), [`smart-day-planner.tsx`](../src/components/smart-day-planner.tsx) | Uses future hourly AQI in the selected city's timezone; activity/time filtering and expandable A/B/C evidence; relative/cautious guidance is not a safety guarantee. |
| AQI and pollutant visualizations | [`aqi-forecast-chart.tsx`](../src/components/aqi-forecast-chart.tsx), [`pollutant-dashboard.tsx`](../src/components/pollutant-dashboard.tsx), [`visualization-data.test.ts`](../src/lib/visualization-data.test.ts) | Actual 24-hour Open-Meteo AQI and current pollutant concentrations; explicit missing values and pollutant-specific visual scales, not severity rankings. |
| Household protection presets | [`family-profile.ts`](../src/lib/family-profile.ts), dashboard integration | General adult, child, older adult, pollution-sensitive, and outdoor-worker presets; local browser storage only. |
| What-if transport comparison | [`domain.ts`](../src/lib/domain.ts), [`visualization-data.ts`](../src/lib/visualization-data.ts), dashboard integration | Responsive mode bars and distance slider reuse tested passenger-kilometre factors; does not claim AQI reduction. |
| AI Daily Briefing | Existing [`/api/assistant`](../src/app/api/assistant/route.ts), [`briefing-validation.ts`](../src/lib/briefing-validation.ts) | On demand, validates required sections and supplied numbers; distinguishes AI response from deterministic fallback. |
| Indoor Air Advisor | [`indoor-guidance.ts`](../src/lib/indoor-guidance.ts), [`indoor-air-advisor.tsx`](../src/components/indoor-air-advisor.tsx), [`cadr.ts`](../src/lib/cadr.ts) | User-selected rooms and conditions, plus metric/imperial room-volume CADR estimate; advice is not an indoor sensor reading. |
| Community advisory | [`community-advisory.ts`](../src/lib/community-advisory.ts), [`community-advisory.tsx`](../src/components/community-advisory.tsx) | Shares current/missing/stale status, source context, precautions, and non-official-alert disclaimer. |
| Green Impact Passport | [`impact-passport.ts`](../src/lib/impact-passport.ts), [`impact-passport.tsx`](../src/components/impact-passport.tsx) | Recognizes known completed actions and deduplicates trip records; impact is estimated against a car baseline. |
| Global particle canvas | [`fluid-particle.tsx`](../src/components/ui/fluid-particle.tsx), [`layout.tsx`](../src/app/layout.tsx) | One viewport-fixed decorative canvas; reduced-motion static treatment, pause control, bounded particle count and DPR, visibility handling, and cleanup. |

## Quality and safety review

### Data and decision integrity

- Forecast windows are filtered to future city-local hours; the API includes the IANA timezone.
- Freshness is checked with the data timezone. Stale data is not presented as current for daily recommendations, indoor guidance, or community AQI advice.
- Missing/stale values produce explicit unavailable or verification guidance rather than fabricated readings.
- Planner thresholds are cautious heuristics and are described as such; they do not call any hour “safe.”
- The assistant receives bounded supplied context and its rendered numeric claims are checked against supplied data. AI errors or unverified output show an explicitly labeled deterministic fallback.
- Household profiles contain only a selected preset, are stored in local browser storage, and are not represented as a diagnosis.
- Saved impact values remain estimates. CO₂e is distinguished from AQI and personal exposure.

### Security and privacy

- Gemini credentials remain server-only; the existing assistant route validates request shape/size, bounds context, and has process-local rate limiting.
- Supabase continues using client-safe credentials and existing row-level ownership policies; no service-role key or schema change was introduced in this pass.
- The existing two-user RLS smoke test passed 25 checks across anonymous auth, record persistence, and cross-user CRUD isolation. Its generated table rows were removed; anonymous test identities may remain. No database schema was changed.
- `.env.local` is ignored and untracked; a repository scan found no high-confidence secret patterns. Secret values were not printed.
- The process-local rate limiter is not distributed across serverless instances. Public API endpoints may still require provider-level abuse controls at scale.
- No new network requests were added for household profiles; profile storage is local-only.

### Performance

- The global particle effect uses a single canvas/animation loop, caps device pixel ratio at 2, limits particle count for desktop/mobile, and pauses when hidden or when reduced motion is requested.
- Open-Meteo data retains targeted caching; the planner and AQI visualizations each display only the next 24 city-local hourly points from the existing two-day response.
- The AI briefing is on demand and sends a capped subset of forecast points.
- Recharts remains a client bundle cost. No new package was added.
- Local production-browser measurements were LCP 364ms, CLS 0, and TBT 115ms (FCP 232ms); these are not Lighthouse scores or field data. Lighthouse was unavailable. The browser showed one API request per city search, one global canvas, and the animation pause/reduced-motion controls working. React render and CPU/GPU profiling were not run.

### Accessibility

- Browser spot checks found 0 unlabeled controls among 23 form controls, visible keyboard focus, six live/status regions, an interactive forecast tooltip plus a text chart summary, one decorative hidden canvas, working reduced-motion handling, and a keyboard-operable animation pause control.
- Sample CSS-token contrast ratios were 17.07:1 for text/background, 6.55:1 for muted/surface, and 9.98:1 for green/surface. This is limited sampling, not a complete contrast audit.
- At the 390px viewport there was no horizontal overflow. Some navigation links measured 15px high and the pause control 34px high, below the 44px target guideline; their keyboard operation and spacing were observed, but a full touch-target assessment was not performed.
- Lighthouse/axe and screen-reader testing were unavailable. Do not treat these spot checks as WCAG 2.2 AA verification.

## 2026-11-29 four-dimension completion verification

- Code Quality: PASS — final source passes ESLint, TypeScript, 74 unit tests, and the production build. The existing 821-line dashboard remains intentionally unchanged beyond its existing extracted air-quality boundary.
- Security: PARTIAL — the Gemini route rejects cross-origin calls, validates and bounds JSON, limits requests by platform/trusted client identity, and route tests enforce 12 requests per minute. Final responses include CSP, HSTS, frame denial, MIME sniffing protection, resource isolation, and restrictive permissions. Final Supabase reruns were blocked by provider HTTP 429 responses, so live RLS is NOT VERIFIED in this run. `npm audit --omit=dev` found zero production vulnerabilities.
- Efficiency: PASS based on local production evidence — desktop LCP 332 ms with CLS 0.000182938, mobile LCP 368 ms with CLS 0, and no horizontal overflow. Resource bytes observed were 454508 for both profiles. Lighthouse, TBT, INP, CPU/GPU, and field measurements remain NOT VERIFIED.
- Accessibility: PASS for automated and interaction evidence — Axe reported no WCAG A/AA-tagged violations in the desktop and mobile representative scans, while keyboard focus, 44-pixel mobile targets, chart text alternatives, reduced motion, and overflow checks passed. Full screen-reader use and complete manual contrast/target review remain NOT VERIFIED.

Commands in the final pass: `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`, `npm run test:e2e`, `npm run test:supabase`, `npm audit --omit:dev`, and `git diff --check`.

## Known limitations

- This is informational decision support, not medical advice, an official alert feed, or a sensor network.
- Family presets are not synced across devices; no household or medical details are collected.
- Open-Meteo modeled readings can be stale or unavailable.
- Gemini output depends on configured credentials, model availability, and quota. A live answer succeeded once; subsequent calls returned HTTP 503 and the application showed its fallback/error states.
- The isolated browser journey verified city selection, forecast interaction, planning, transport comparison, indoor/CADR guidance, preferences, completed actions, impact persistence after refresh, and community advisory content. A full unattended end-to-end suite and hosted deployment were not run.
- The large [`dashboard.tsx`](../src/app/dashboard.tsx) remains a maintenance concern; broad refactoring was intentionally avoided.

## Demo sequence

1. Select a city; identify its modeled AQI, category, source timestamp, and pollutants.
2. Choose a household preset and activity in the planner; compare current and future AQI.
3. Generate the briefing and distinguish Gemini output from fallback.
4. Compare transport options and explain CO₂e is not AQI.
5. Select an indoor room/condition to see source-control guidance.
6. Complete an action, review evidence-derived progress, and copy/share a community advisory.

## Final six-criterion evidence matrix

These are verification statuses, not competition scores or certifications.

| Criterion | Status | Evidence from this pass | Confirmed gaps / risks |
|---|---|---|---|
| Code quality | PARTIAL | Latest recorded lint, TypeScript, and 62-test results remain passing; the current production build passed. | Those three checks were not rerun in this documentation-only pass; `dashboard.tsx` remains large and no coverage/maintainability measurement was run. |
| Security | PARTIAL | Live RLS smoke test passed 25 isolated checks; `.env.local` ignore and repository secret scan passed; server-side Gemini key handling remains. | Process-local forwarded-IP rate limiting is not distributed; generated anonymous auth identities may remain; deployment proxy trust and a full security assessment are unverified. |
| Efficiency | PARTIAL | Browser measured LCP 364ms, CLS 0, TBT 115ms; one API request per city search and one bounded particle canvas were observed. | No Lighthouse score, React render/CPU/GPU profile, bundle analysis, or field measurement; one deliberately delayed API test was not a baseline. |
| Testing | PARTIAL | Production build passed; latest report records 62 tests; live Open-Meteo, Gemini, Supabase/RLS, isolated persistence refresh, and key user workflows were exercised. | The 62 tests were not rerun; Gemini returned intermittent 503s; no full automated browser suite or deployment test. |
| Accessibility | PARTIAL | Labels, keyboard focus, chart tooltip/text alternative, status regions, reduced motion, pause control, contrast samples, and mobile overflow were checked. | No Lighthouse/axe or screen-reader/full WCAG audit; some mobile targets are below 44px. |
| Problem statement alignment | PARTIAL | Live city AQI/pollutants and forecast, personalized planning, transport comparison, indoor/CADR, persistence, and advisory workflows were verified. | Gemini UI generation fell back during upstream 503s; official-alert integration and competition scoring are outside this verification. |

## 2026-11-25 verification pass

### Gemini reliability

- Added a 12-second overall request budget, at most two retries, bounded per-attempt cancellation, exponential backoff with jitter, `Retry-After` handling, and no retry for 401/403 or other permanent errors.
- Added prevention of duplicate concurrent identical assistant requests in a process.
- The focused route suite passed 12/12 tests.
- A real `/api/assistant` smoke request returned HTTP 200 and a Gemini-generated planning answer. The key was never printed.
- Gemini failures are labeled as fallback/error responses in the UI; Ask Airwise remains deterministic in error handling and the Smart Day Planner retains an explicit rule-based fallback.

### Automated verification

| Check | Final result |
|---|---|
| `npm run lint` | PASS |
| `npx tsc --noEmit` | PASS |
| `npm test` | PASS — 68 tests passed across 11 files |
| `npm run build` | PASS |
| `npm audit --omit=dev` | PASS — 0 vulnerabilities |
| `npm run test:supabase` | PASS — 25/25 RLS and persistence checks |
| `npm run test:e2e` | PASS — 10/10 desktop/mobile browser tests |
| Axe serious/critical violations | PASS in the two representative major-page scans; 0 serious or critical violations |

### Lighthouse

The local production build was audited with Lighthouse 13.6.0. The saved report is `.lighthouse-desktop.json`.

| Metric | Result |
|---|---|
| Performance | 70 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |
| LCP | 1216.754 ms |
| CLS | 0.000496 |
| FCP | 1216.754 ms |
| TBT | 2980.5 ms |
| Speed Index | 2976.510 ms |

These are local laboratory measurements. A mobile Lighthouse audit and hosted-production field measurements were not performed.

### Accessibility and interaction fixes

- Increased the global animation pause control to at least 44 by 44 CSS pixels.
- The pause control remains above the pointer-transparent particle canvas through fixed positioning and its existing high stacking context.
- Desktop and mobile Playwright tests verify mouse/keyboard markup, reduced-motion behavior, chart text alternatives, and zero horizontal overflow.
- Automated Axe scans in desktop and mobile projects found no serious or critical violations. Full WCAG 2.2 AA and screen-reader compliance remain unverified.

### Remaining limitations

- The process-local AI and assistant rate limiter is not distributed across Vercel/serverless instances.
- Gemini quota/service availability is external and not guaranteed.
- Playwright coverage is partial, not full scenario coverage.
- Lighthouse mobile, hosted deployment, real-user metrics, and full manual accessibility testing remain unverified.

## 2026-11-27 implementation follow-up

This follow-up records checks run against the current source, not a competition score. Historical results above remain as dated evidence.

### Changes

- Extracted the AQI, city search, forecast, pollutant, and community-advisory view from `dashboard.tsx` into `components/air-quality-section.tsx`; moved its Zod response schema to `lib/air-quality-data.ts` and shared number formatting to `lib/format-number.ts`. The dashboard reduced from 938 to 821 lines. Existing recommendation, assistant, persistence, and transport flows were left in place.
- Set Playwright to one worker after the default-worker run had two desktop timeouts; separate concurrent Playwright invocations also raced to start a server on the configured port. The complete configured suite passed serially.
- Ensured mobile navigation links have 44×44px targets, retaining their pre-existing 44px height. Increased the recommendation toggle, search/send controls, and quick questions to 44px; the existing pause control already has a 44px target. Increased the distance slider track to 24px. Added browser checks for keyboard focus and mobile target dimensions.
- Reviewed current planner, indoor, transportation, and community journeys; no new behavior was warranted. Existing data-source labels and recommendation explanations remain unchanged.

### Current verification

| Check | Result |
|---|---|
| `npm run lint` | PASS |
| `npx tsc --noEmit` | PASS |
| `npm test` | PASS — 72 tests across 12 files |
| `npm run build` | PASS |
| `npm run test:e2e` | PASS — 13 passed, 1 desktop-only viewport-guarded test skipped; one worker |
| `npm run test:supabase` | FAIL — final reruns were blocked by Supabase HTTP 429 anonymous-sign-in throttling; live RLS is NOT VERIFIED in this final run |
| `npm audit --omit=dev` | PASS — 0 production dependency vulnerabilities |
| Axe desktop/mobile scans | PASS — no serious or critical violations in representative page scans |
| Keyboard/mobile interaction checks | PASS — visible focus, 44px mobile target dimensions, and no horizontal overflow in existing browser tests |

### Limitations

- The 821-line dashboard remains a large component; this phase extracted one cohesive view rather than splitting stable behavior for aesthetics.
- Browser API responses are mocked in Playwright. No live Gemini request or separate live Open-Meteo smoke was run in this follow-up.
- The live Supabase smoke used the configured publishable credentials, made no schema changes, and removed its generated table rows. Two anonymous Auth identities were created and may remain; no service-role credential was used to remove them. Direct PostgreSQL catalog confirmation of RLS metadata was not run.
- Full WCAG 2.2 AA, screen-reader testing, all color-contrast combinations, production deployment, Lighthouse/bundle comparison, and real-user performance remain NOT VERIFIED. No final external evaluator score is claimed.
