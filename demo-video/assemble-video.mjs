import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const work = path.join(root, "work");
const ffmpeg = "C:\\Program Files\\BlueStacks_nxt\\ffmpeg.exe";
const timing = JSON.parse(await fs.readFile(path.join(work, "timing.json"), "utf8"));
const capture = JSON.parse(await fs.readFile(path.join(work, "capture-timing.json"), "utf8"));
const captureVideo = path.join(work, "captures", "airwise-app-scenes.webm");
const cards = path.join(work, "cards");
const subtitlesDir = path.join(work, "subtitle-overlays");
const outputVideo = path.join(root, "AIRWISE_AI_MVP_Demo.mp4");
const mediaSeconds = (value) => Number(value.toFixed(6));
const scenes = timing.scenes;
const eventByName = new Map(capture.sceneEvents.map((event) => [event.name, event]));
const appScenes = [
  "scene-2-air-quality",
  "scene-3-personal-planner",
  "scene-4-assistant",
  "scene-5-indoor-advisor",
  "scene-6-transport-estimates",
  "scene-7-passport-and-community",
];
const appIntervals = appScenes.map((name, index) => {
  const event = eventByName.get(name);
  if (!event) throw new Error(`Missing capture timing event: ${name}`);
  return {
    start: capture.timelineOffsetSeconds + event.atSeconds,
    duration: scenes[index + 1].end - scenes[index + 1].start,
  };
});

const args = ["-hide_banner", "-y", "-i", captureVideo];
for (const filename of ["intro.jpg", "technical.jpg", "closing.jpg"]) {
  args.push("-loop", "1", "-framerate", "30", "-i", path.join(cards, filename));
}
const subtitleText = await fs.readFile(path.join(root, "subtitles.srt"), "utf8");
const cues = subtitleText.trim().split(/\r?\n\r?\n/).map((block) => {
  const lines = block.split(/\r?\n/);
  const [start, end] = lines[1].split(" --> ");
  const toSeconds = (value) => {
    const [hours, minutes, seconds] = value.replace(",", ".").split(":");
    return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
  };
  return { start: toSeconds(start), end: toSeconds(end) };
});
for (let index = 0; index < cues.length; index += 1) {
  const caption = path.join(
    subtitlesDir,
    `caption-${String(index + 1).padStart(2, "0")}.jpg`,
  );
  args.push("-loop", "1", "-framerate", "30", "-i", caption);
}
args.push(
  "-f",
  "lavfi",
  "-i",
  "color=c=0xFF00FF:s=1920x1080:r=30",
);
args.push("-i", path.join(work, "AIRWISE_AI_Voiceover.wav"));

const filters = [];
const cardSceneIndices = [
  { input: 1, scene: scenes[0], label: "v0" },
  { input: 2, scene: scenes[7], label: "v7" },
  { input: 3, scene: scenes[8], label: "v8" },
];
for (const { input, scene, label } of cardSceneIndices) {
  const duration = mediaSeconds(scene.end - scene.start);
  filters.push(
    `[${input}:v]scale=1920:1080:in_range=pc:out_range=tv:flags=lanczos,trim=duration=${duration},setpts=PTS-STARTPTS,zoompan=z='min(zoom+0.00005,1.03)':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1920x1080:fps=30,setsar=1,format=yuv420p[${label}]`,
  );
}
const appLabels = [];
for (let index = 0; index < appIntervals.length; index += 1) {
  const label = `v${index + 1}`;
  const { start, duration } = appIntervals[index];
  filters.push(
    `[0:v]trim=start=${mediaSeconds(start)}:duration=${mediaSeconds(duration)},setpts=PTS-STARTPTS,fps=30,scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p[${label}]`,
  );
  appLabels.push(`[${label}]`);
}
const visualOrder = ["[v0]", ...appLabels, "[v7]", "[v8]"].join("");
filters.push(`${visualOrder}concat=n=9:v=1:a=0[base]`);

const captionInputStart = 4;
const colorInput = captionInputStart + cues.length;
const gapDurations = [];
let cursor = 0;
for (let index = 0; index < cues.length; index += 1) {
  if (cues[index].start > cursor) gapDurations.push(cues[index].start - cursor);
  cursor = cues[index].end;
}
if (cursor < timing.audioDurationSeconds) {
  gapDurations.push(timing.audioDurationSeconds - cursor);
}
const colorSplitLabels = gapDurations.map((_, index) => `gapSource${index}`);
filters.push(
  `[${colorInput}:v]split=${gapDurations.length}${colorSplitLabels.map((label) => `[${label}]`).join("")}`,
);

const captionSequence = [];
let gapIndex = 0;
cursor = 0;
for (let index = 0; index < cues.length; index += 1) {
  const { start, end } = cues[index];
  if (start > cursor) {
    const gapLabel = `gap${gapIndex}`;
    filters.push(
      `[${colorSplitLabels[gapIndex]}]trim=duration=${mediaSeconds(start - cursor)},setpts=PTS-STARTPTS,format=rgb24,colorkey=0xFF00FF:0.54:0.0,format=rgba,setsar=1[${gapLabel}]`,
    );
    captionSequence.push(`[${gapLabel}]`);
    gapIndex += 1;
  }
  const captionLabel = `caption${index}`;
  filters.push(
    `[${captionInputStart + index}:v]trim=duration=${mediaSeconds(end - start)},setpts=PTS-STARTPTS,scale=1920:1080:in_range=pc:out_range=full,format=rgb24,colorkey=0xFF00FF:0.54:0.0,format=rgba,setsar=1[${captionLabel}]`,
  );
  captionSequence.push(`[${captionLabel}]`);
  cursor = end;
}
if (cursor < timing.audioDurationSeconds) {
  const gapLabel = `gap${gapIndex}`;
  filters.push(
    `[${colorSplitLabels[gapIndex]}]trim=duration=${mediaSeconds(timing.audioDurationSeconds - cursor)},setpts=PTS-STARTPTS,format=rgb24,colorkey=0xFF00FF:0.54:0.0,format=rgba,setsar=1[${gapLabel}]`,
  );
  captionSequence.push(`[${gapLabel}]`);
}
const captionParts = captionSequence.length;
filters.push(
  `${captionSequence.join("")}concat=n=${captionParts}:v=1:a=0[captionTrack]`,
  `[base][captionTrack]overlay=x=0:y=0:shortest=0:eof_action=pass:format=auto[captioned]`,
);
const audioInput = colorInput + 1;
const duration = mediaSeconds(timing.audioDurationSeconds);
const audioFadeStart = mediaSeconds(Math.max(0, duration - 0.45));
filters.push(
  `[captioned]format=yuv420p[vout]`,
  `[${audioInput}:a]aresample=48000,afade=t=out:st=${audioFadeStart}:d=0.45[aout]`,
);
args.push(
  "-filter_complex",
  filters.join(";"),
  "-map",
  "[vout]",
  "-map",
  "[aout]",
  "-t",
  String(duration),
  "-c:v",
  "libopenh264",
  "-rc_mode:v",
  "off",
  "-qp:v",
  "20",
  "-r",
  "30",
  "-pix_fmt",
  "yuv420p",
  "-c:a",
  "aac",
  "-b:a",
  "192k",
  "-ar",
  "48000",
  "-map_metadata",
  "-1",
  "-metadata",
  "title=AIRWISE AI MVP Demonstration",
  "-movflags",
  "+faststart",
  outputVideo,
);

await fs.rm(outputVideo, { force: true });
const result = spawnSync(ffmpeg, args, { stdio: "inherit", windowsHide: true });
if (result.error) throw result.error;
if (result.status !== 0) {
  throw new Error(`FFmpeg failed with exit code ${result.status ?? "unknown"}.`);
}
console.log(`Created ${outputVideo} (${duration.toFixed(3)} seconds).`);
