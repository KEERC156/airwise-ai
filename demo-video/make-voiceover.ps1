param(
  [int]$Rate = 2
)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$work = Join-Path $root "work"
$clipsDirectory = Join-Path $work "voice-clips"
New-Item -ItemType Directory -Force -Path $clipsDirectory | Out-Null

Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voiceName = "Microsoft Hazel Desktop"
$availableVoices = $synth.GetInstalledVoices() | ForEach-Object { $_.VoiceInfo.Name }
if ($availableVoices -notcontains $voiceName) {
  throw "Required local voice is unavailable: $voiceName"
}
$synth.SelectVoice($voiceName)
$synth.Rate = $Rate

$paragraphs = (Get-Content (Join-Path $root "narration.txt") -Raw).Trim() -split "(?:\r?\n){2,}"
$manifest = @()
$index = 0
foreach ($sceneIndex in 0..($paragraphs.Count - 1)) {
  $sentences = [regex]::Split($paragraphs[$sceneIndex].Trim(), "(?<=[.!?])\s+") |
    Where-Object { $_.Trim() }
  foreach ($sentence in $sentences) {
    $spoken = $sentence.Trim()
    $spoken = $spoken -replace "Air-Wise A-I", "Airwise A I"
    $spoken = $spoken -replace "U-S A-Q-I", "U S, A Q I"
    $spoken = $spoken -replace "A-Q-I", "A Q I"
    $spoken = $spoken -replace "W-C-A-G", "W C A G"
    $clipPath = Join-Path $clipsDirectory ("{0:D3}.wav" -f $index)
    $synth.SetOutputToWaveFile($clipPath)
    $synth.Speak($spoken)
    $synth.SetOutputToNull()

    $caption = $sentence.Trim()
    $caption = $caption -replace "Air-Wise A-I", "AIRWISE AI"
    $caption = $caption -replace "U-S A-Q-I", "U.S. AQI"
    $caption = $caption -replace "A-Q-I", "AQI"
    $caption = $caption -replace "W-C-A-G", "WCAG"
    $caption = $caption -replace "sixty-eight", "68"
    $caption = $caption -replace "eleven files", "11 files"
    $caption = $caption -replace "twenty-four-hour", "24-hour"
    $caption = $caption -replace "PromptWars Challenge Six", "PromptWars Challenge 6"

    $manifest += [pscustomobject]@{
      scene = $sceneIndex + 1
      spoken = $spoken
      caption = $caption
      file = $clipPath
    }
    $index += 1
  }
}
$synth.Dispose()

$manifestPath = Join-Path $work "voice-manifest.json"
ConvertTo-Json -InputObject $manifest -Depth 4 | Set-Content -Path $manifestPath -Encoding UTF8

$python = Get-Command python -ErrorAction Stop
& $python.Source (Join-Path $root "merge-audio.py") --manifest $manifestPath --output (Join-Path $work "AIRWISE_AI_Voiceover.wav") --subtitles (Join-Path $root "subtitles.srt") --timing (Join-Path $work "timing.json")
if ($LASTEXITCODE -ne 0) {
  throw "Audio assembly failed with exit code $LASTEXITCODE."
}

$encoder = Join-Path $root "encode-mp3.mjs"
& node $encoder (Join-Path $work "AIRWISE_AI_Voiceover.wav") (Join-Path $root "AIRWISE_AI_Voiceover.mp3")
if ($LASTEXITCODE -ne 0) {
  throw "MP3 encoding failed with exit code $LASTEXITCODE."
}

Write-Output "Voice: $voiceName (en-GB), local Windows speech synthesis."
Write-Output "Rate setting: $Rate"
Write-Output "Audio: $(Join-Path $root 'AIRWISE_AI_Voiceover.mp3')"
Write-Output "Subtitles: $(Join-Path $root 'subtitles.srt')"
