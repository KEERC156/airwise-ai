import argparse
import json
import re
import textwrap
import wave
from pathlib import Path


def srt_time(seconds: float) -> str:
    milliseconds = round(seconds * 1000)
    hours, milliseconds = divmod(milliseconds, 3_600_000)
    minutes, milliseconds = divmod(milliseconds, 60_000)
    whole_seconds, milliseconds = divmod(milliseconds, 1000)
    return f"{hours:02}:{minutes:02}:{whole_seconds:02},{milliseconds:03}"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--subtitles", required=True)
    parser.add_argument("--timing", required=True)
    args = parser.parse_args()

    manifest_path = Path(args.manifest)
    manifest = json.loads(manifest_path.read_text(encoding="utf-8-sig"))
    if not manifest:
        raise ValueError("The narration produced no audio clips.")

    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    parts = []
    audio_cursor = 0.0
    cues = []
    scenes = []
    active_scene = None
    scene_start = 0.0
    speech_seconds = 0.0
    audio_params = None

    for index, item in enumerate(manifest):
        with wave.open(item["file"], "rb") as clip:
            params = clip.getparams()
            frames = clip.readframes(params.nframes)
        current_format = (params.nchannels, params.sampwidth, params.framerate, params.comptype)
        if audio_params is None:
            audio_params = params
        elif current_format != (
            audio_params.nchannels,
            audio_params.sampwidth,
            audio_params.framerate,
            audio_params.comptype,
        ):
            raise ValueError(f"Inconsistent WAV format in {item['file']}.")

        scene = int(item["scene"])
        if active_scene is None:
            active_scene = scene
            scene_start = audio_cursor
        elif scene != active_scene:
            if active_scene != scene - 1:
                raise ValueError("Narration scene numbering must be consecutive.")
            scenes.append({"scene": active_scene, "start": scene_start, "end": audio_cursor})
            active_scene = scene
            scene_start = audio_cursor

        duration = params.nframes / params.framerate
        start = audio_cursor
        end = start + duration
        caption = "\n".join(textwrap.wrap(item["caption"], width=52, break_long_words=False))
        cues.append(
            {
                "scene": scene,
                "start": start,
                "end": end,
                "text": item["caption"],
            }
        )
        parts.append(frames)
        speech_seconds += duration
        audio_cursor = end

        is_last_in_scene = (
            index + 1 == len(manifest) or int(manifest[index + 1]["scene"]) != scene
        )
        gap_frames = round((0.32 if is_last_in_scene else 0.06) * audio_params.framerate)
        gap = b"\0" * gap_frames * audio_params.nchannels * audio_params.sampwidth
        parts.append(gap)
        audio_cursor += gap_frames / audio_params.framerate

    scenes.append({"scene": int(active_scene), "start": scene_start, "end": audio_cursor})

    with wave.open(str(output_path), "wb") as output:
        output.setnchannels(audio_params.nchannels)
        output.setsampwidth(audio_params.sampwidth)
        output.setframerate(audio_params.framerate)
        output.writeframes(b"".join(parts))

    srt_blocks = [
        f"{index}\n{srt_time(cue['start'])} --> {srt_time(cue['end'])}\n{chr(10).join(textwrap.wrap(cue['text'], width=52, break_long_words=False))}"
        for index, cue in enumerate(cues, start=1)
    ]
    Path(args.subtitles).write_text("\n\n".join(srt_blocks) + "\n", encoding="utf-8")

    narration = Path(__file__).with_name("narration.txt").read_text(encoding="utf-8")
    word_count = len(re.findall(r"\b[\w]+(?:[’'-][\w]+)*\b", narration))
    timing = {
        "audioDurationSeconds": round(audio_cursor, 3),
        "spokenDurationSeconds": round(speech_seconds, 3),
        "wordsPerMinute": round(word_count / speech_seconds * 60, 1),
        "wordCount": word_count,
        "cueCount": len(cues),
        "scenes": scenes,
        "cues": cues,
    }
    Path(args.timing).write_text(json.dumps(timing, indent=2), encoding="utf-8")
    print(
        f"Created {word_count} words, {len(cues)} subtitle cues, "
        f"{audio_cursor:.2f}s audio at {timing['wordsPerMinute']:.1f} spoken WPM."
    )


if __name__ == "__main__":
    main()
