# SKILL: Kucing TTS

Use this skill when a user wants Malay (Bahasa Melayu) text-to-speech in a browser or Node.js using the `@suarify/kucing-tts` npm package.

## What it is

- Lightweight Malay TTS from Suarify. Each voice is a single ~8 MB ONNX file (3.65M parameters).
- Runs locally with WebGPU/WASM in browsers, or CPU in Node.js 20+. No API key, no server round-trip.
- 16 voices: `elena`, `omar`, `gary`, `eda`, `gita`, `danial`, `arif`, `seri`, plus `_expression` variants.
- Demo: https://suarify.github.io/kucing-tts-js/ · HF Space: https://huggingface.co/spaces/Suarify/kucing-tts-web

## Install

```bash
npm i @suarify/kucing-tts
```

## Quick start

```js
import { speak } from '@suarify/kucing-tts';

const { audio, sampleRate, wav } = await speak(
  'Assalamualaikum, selamat pagi! Boleh saya bantu encik?',
  { voice: 'elena', speed: 1 }
);
// Browser: new Audio(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))).play()
// Node: writeFileSync('out.wav', Buffer.from(wav))
```

## Streaming

```js
import { stream, concatFloat32, encodeWav, SAMPLE_RATE } from '@suarify/kucing-tts';

const chunks = [];
for await (const pcm of stream('Selamat pagi.', { voice: 'omar' })) chunks.push(pcm);
const wav = encodeWav(concatFloat32(chunks), SAMPLE_RATE);
```

## Expression

Pick an `_expression` voice (e.g. `seri_expression`). Insert tags into the text:

```js
const { wav } = await speak('[marah] Awak jangan buat macam tu lagi!', { voice: 'seri_expression' });
```

Style tags: `sedih`, `gembira`, `marah`, `takut`, `terkejut`, `tenang`, `keliru`, `bingung`, `kecewa`, `penat`. Event tags: `ketawa`, `hela`, `nangis`, `tercungap` (event audio clips are fetched from the model repo).

## Key API

- `speak(text, opts)`, `stream(text, opts)`, `speakPCM(text, opts)`, `loadTTS(opts)`
- `encodeWav(audio, sampleRate)`, `concatFloat32(chunks)`, `downloadWav(wav, { filename })`
- `applyEffects(audio, { effects })`, `listFxParameters()`, `listFxPresets()`
- `listVoices()`, `listVersions()`, `resolveModel()`
- `normalize()`, `createG2P()`, `chunk()`
- `Kucing` / `KecilTTS` lower-level class with `from_pretrained()`
- `EXP_STYLES`, `EXP_EVENTS`, `runtimeInfo()`, `checkOnnxRuntime()`

Common options: `voice`, `model`, `version`, `speed`, `style`, `effects`, `device`, `dtype`, `progressCallback`.

## Effects

Use the same presets as the HF Space: `Warm + presence`, `Brighter`, `Haas double`, `Chorus thick`, `Drag tail`, `Small room`, `Smooth the robot`.

```js
const { wav } = await speak('Selamat malam.', {
  voice: 'elena',
  effects: { preset: 'Warm + presence', bdG: 4 },
});
```

## Guidance

- Prefer `speak()` for short utterances, `stream()` for longer text or low latency.
- Reuse `loadTTS()` instead of reloading models per request.
- On servers, call `checkOnnxRuntime()` at startup; browsers need no native runtime.
- Do not claim affiliation with Kitten TTS; Kucing is an independent Suarify model built from Apache-2.0 voice-reference audio.
- Built by Suarify: https://suarify.my
