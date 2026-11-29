# AIRWISE AI — MVP demo storyboard

The cut follows the locally synthesized narration and its sentence-timed English captions. App scenes use Playwright recordings of the isolated production build; title, architecture, and closing cards are original graphics.

| Time | Scene | Picture and demonstration | Integrity notes |
|---|---|---|---|
| 00:00–00:15.6 | Problem and introduction | Original AIRWISE AI title card and tagline, with restrained motion. | Frames air quality as decision support; no environmental-impact claims. |
| 00:15.6–00:32.9 | Air-quality intelligence | Search Delhi, show modeled U.S. AQI, the 24-hour chart, pollutant profile, source time, and timezone. | Open-Meteo data is explicitly modeled, not a local sensor reading. Captured Delhi response: source time 2026-11-25 23:30 Asia/Kolkata. Values are time-sensitive. |
| 00:32.9–00:51.6 | Smart Day Planner | Select outdoor exercise, a morning preference, sensitive guidance, and the child household preset; show evidence-backed Plans A, B, and C. | The captured forecast has no lower-AQI window meeting the cautious threshold. The interface does not call any hour safe. |
| 00:51.6–01:11.1 | Ask Airwise | Submit the requested family-and-child question in the real assistant UI. | The isolated runtime has no Gemini credential. The actual “Gemini is not configured” error is shown; no generated answer is invented and no paid provider request is made. |
| 01:11.1–01:26.7 | Indoor Air Advisor | Select a household condition and enter 25 m², 2.7 m, and 5 ACH; show the room-volume and airflow estimate. | The actual result is 67.5 m³ room volume, 338 m³/h target airflow, and 199 CFM. This is an engineering estimate, not an indoor measurement. |
| 01:26.7–01:43.2 | Sustainable transport | Compare a 12 km Metro trip with a car using the calculator and chart. | The captured estimates are 0.420 kg versus 2.304 kg CO₂e. They are estimated transport emissions, not measured emissions, AQI, or personal exposure. |
| 01:43.2–02:01.7 | Passport and community | Complete one daily action, show one-of-three progress in the Impact Passport, then show the generated Delhi community advisory. | Progress is stored in this isolated browser only. The advisory states its source context and that it is not an official emergency alert. |
| 02:01.7–02:30.0 | Technical overview | Original stack and data-flow graphic; name all six evaluation areas and verified engineering evidence. | Test count, lint, TypeScript, and build are evidence-backed. Security, optional integrations, and reduced-motion statements reflect repository evidence; no WCAG-compliance claim is made. |
| 02:30.0–02:51.5 | Closing | Original brand card with the requested closing message and PromptWars Challenge 6 attribution. | Final duration remains under the three-minute limit. |

## Production treatment

- 16:9 presentation, 1920 × 1080 final encode at 30 fps.
- Dark green AIRWISE-inspired palette, restrained title-card zoom, and readable lower-third captions synchronized to the narration.
- App footage remains the main visual content; no stock footage or synthetic app screens are used.
- No background music was added because no suitably licensed local track was available.
