import fs from "node:fs";
import { Mp3Encoder } from "./work/audio-tools/node_modules/@breezystack/lamejs/dist/lamejs.js";

function readWave(filePath) {
  const buffer = fs.readFileSync(filePath);
  if (buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error("Narration source is not a RIFF/WAVE file.");
  }

  let channels;
  let sampleRate;
  let bitsPerSample;
  let dataOffset;
  let dataLength;
  for (let offset = 12; offset + 8 <= buffer.length;) {
    const chunk = buffer.toString("ascii", offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (chunk === "fmt ") {
      if (buffer.readUInt16LE(start) !== 1) {
        throw new Error("Narration WAV must contain uncompressed PCM audio.");
      }
      channels = buffer.readUInt16LE(start + 2);
      sampleRate = buffer.readUInt32LE(start + 4);
      bitsPerSample = buffer.readUInt16LE(start + 14);
    } else if (chunk === "data") {
      dataOffset = start;
      dataLength = size;
      break;
    }
    offset = start + size + (size % 2);
  }

  if (
    !channels ||
    !sampleRate ||
    bitsPerSample !== 16 ||
    dataOffset === undefined ||
    dataLength === undefined
  ) {
    throw new Error("Narration WAV has an unsupported or incomplete PCM format.");
  }

  const sampleCount = Math.floor(dataLength / 2);
  const samples = new Int16Array(sampleCount);
  for (let index = 0; index < sampleCount; index += 1) {
    samples[index] = buffer.readInt16LE(dataOffset + index * 2);
  }
  return { channels, sampleRate, samples };
}

function encode(inputPath, outputPath) {
  const { channels, sampleRate, samples } = readWave(inputPath);
  if (channels !== 1 && channels !== 2) {
    throw new Error(`Unsupported narration channel count: ${channels}`);
  }

  const encoder = new Mp3Encoder(channels, sampleRate, 128);
  const encoded = [];
  const framesPerChunk = 1152;
  const totalFrames = Math.floor(samples.length / channels);

  for (let startFrame = 0; startFrame < totalFrames; startFrame += framesPerChunk) {
    const frameCount = Math.min(framesPerChunk, totalFrames - startFrame);
    const startSample = startFrame * channels;
    const endSample = startSample + frameCount * channels;
    let bytes;
    if (channels === 1) {
      bytes = encoder.encodeBuffer(samples.subarray(startSample, endSample));
    } else {
      const left = new Int16Array(frameCount);
      const right = new Int16Array(frameCount);
      for (let frame = 0; frame < frameCount; frame += 1) {
        left[frame] = samples[startSample + frame * 2];
        right[frame] = samples[startSample + frame * 2 + 1];
      }
      bytes = encoder.encodeBuffer(left, right);
    }
    if (bytes.length) encoded.push(Buffer.from(bytes));
  }

  const finalBytes = encoder.flush();
  if (finalBytes.length) encoded.push(Buffer.from(finalBytes));
  fs.writeFileSync(outputPath, Buffer.concat(encoded));
  console.log(`Encoded ${sampleRate} Hz ${channels}-channel narration as 128 kbps MP3.`);
}

try {
  if (process.argv.length !== 4) {
    throw new Error("Usage: node encode-mp3.js <input.wav> <output.mp3>");
  }
  encode(process.argv[2], process.argv[3]);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
