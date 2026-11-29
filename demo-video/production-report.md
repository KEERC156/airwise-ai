# AIRWISE AI MVP demo — production report

## Deliverables

- Output directory: `D:\Projects\airwise-ai\demo-video`
- Video: `D:\Projects\airwise-ai\demo-video\AIRWISE_AI_MVP_Demo.mp4`
- Voice-over: `D:\Projects\airwise-ai\demo-video\AIRWISE_AI_Voiceover.mp3`
- Narration: `D:\Projects\airwise-ai\demo-video\narration.txt`
- English captions: `D:\Projects\airwise-ai\demo-video\subtitles.srt`
- Thumbnail: `D:\Projects\airwise-ai\demo-video\thumbnail.png`
- Storyboard: `D:\Projects\airwise-ai\demo-video\storyboard.md`
- Production report: `D:\Projects\airwise-ai\demo-video\production-report.md`
- Playwright capture script: `D:\Projects\airwise-ai\demo-video\record-demo.mjs`

## Output specification

- Duration: 171.60 seconds (under the 180-second limit)
- Frame size: 1920 × 1080, 16:9
- Frame rate: 30 FPS
- Container/video: MP4 / H.264
- Audio in MP4: AAC narration; standalone narration is MP3
- Captions: English captions burned into the video, with the synchronized SRT supplied separately. No selectable subtitle stream is embedded.

## Demonstrated application behavior

The app footage is a Playwright recording of the isolated production build and occupies approximately 106 seconds of the cut. It shows:

- New Delhi modeled U.S. AQI, six pollutant indicators, the 24-hour forecast, source time, and timezone.
- Smart Day Planner activity, preferred-time, sensitivity, and household-preset controls, with evidence-backed Plans A, B, and C.
- The real Ask Airwise interaction and its truthful “Gemini is not configured” state.
- Indoor Air Advisor guidance and the CADR estimate: 25 m², 2.7 m, 5 ACH; 67.5 m³ room volume, 338 m³/h, and 199 CFM.
- A 12 km Metro-versus-car emissions estimate: 0.420 kg versus 2.304 kg CO₂e.
- Completing an action, one-of-three Impact Passport progress, and the community advisory.
- The documented technology stack and all six hackathon evaluation areas.

Values shown for AQI are modeled, time-sensitive Open-Meteo data, not sensor readings. CADR is an engineering estimate, not an indoor measurement. Transport CO₂e values are estimates, not measured emissions, AQI, or personal exposure. Passport progress in this isolated recording is browser-local.

## Technical evidence and limitations

The existing quality-audit documentation records 68 automated tests passing across 11 files, plus passing lint, TypeScript validation, and production-build checks. These are reported as existing evidence, not tests newly executed for video production. The same repository evidence documents server-side Gemini credential handling, Supabase row-level ownership policies and behavioral RLS tests, and reduced-motion support. No WCAG-compliance claim is made.

The demo runtime intentionally had no Gemini credential. The Gemini question was submitted in the real UI, which displayed its configuration error; no AI answer was fabricated and no provider request was made. Supabase was not configured in the isolated runtime, so the demonstrated progress is local-only.

The local system voice is Microsoft Hazel Desktop (English, en-GB), not the requested Indian English voice. No suitable local Indian-English voice or suitably licensed music was available; no background music was added. The MP4 has burned-in captions and an SRT sidecar, but not a selectable subtitle stream because the available FFmpeg build lacks a SubRip decoder.

Only files under `demo-video/` were created or changed for production. Application source, dependencies, environment files, and production configuration were not modified. No credentials or private user data were included in the recording.

## Verification

- Final MP4 probe: 1920 × 1080, 30 FPS, H.264 video, AAC mono narration, 171.60 seconds.
- Full H.264 video decode: PASS.
- Chromium playback: PASS; media metadata loaded, playback advanced, and no media error was reported.
- Sampled opening, app, assistant, technical, and closing frames. Captions are readable and timed to the 34-cue SRT; the full narration and subtitle timeline ends before the video.
- Repository status confirms the app source, package manifests, environment files, and production configuration were not modified.
