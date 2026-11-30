# @suarify/kucing-tts

[![npm version](https://img.shields.io/npm/v/@suarify/kucing-tts)](https://www.npmjs.com/package/@suarify/kucing-tts)
[![license](https://img.shields.io/npm/l/@suarify/kucing-tts)](LICENSE)

## Why Kucing TTS

**Malay speech that stays on the device.** Kucing TTS is a compact Bahasa Melayu text-to-speech engine for browsers and Node.js. Each voice is a single ONNX file ~8 MB, so a page loads fast, works without an internet connection after the first download, and never sends what a user types to a server. No API key, no account, no per-request cost.

- **Small and fast** — a ~8 MB voice model loads in a browser tab and starts speaking in well under a second on a normal laptop.
- **Private by design** — synthesis runs locally with WebGPU or WASM; typed text and audio do not leave the device.
- **No GPU needed** — one CPU thread is enough, so it works on kiosks, Raspberry Pi, mini PCs and older laptops.
- **Malay, properly localized** — Bahasa Melayu normalization and G2P are built in, including everyday Malaysian English words and local pronunciation.
- **Where it fits** — IVR and call-centre prompts, voice bots, kiosks and vending machines, offline Android/iOS helpers, accessible reading for websites, e-learning, and Node.js services that need speech without a cloud dependency.
- **Voices** — 16 voices: Elena, Omar, Gary, Eda, Gita, Arif, Seri and Danial, plus expression variants.
- **Expression voices** — [sedih], [gembira], [ketawa] and more, on their own voice models.

## Try it

[![Kucing TTS live demo](https://raw.githubusercontent.com/suarify/kucing-tts-js/main/docs/screenshot.jpg)](https://suarify.github.io/kucing-tts-js/)

Open the [live demo](https://suarify.github.io/kucing-tts-js/) or the [Hugging Face Space](https://huggingface.co/spaces/Suarify/kucing-tts-web) to type Malay text and listen in the browser.

## Get started

```bash
npm i @suarify/kucing-tts
```

```js
import { speak } from '@suarify/kucing-tts';

const { wav, sampleRate } = await speak(
  'Selamat pagi, boleh saya bantu encik hari ini?',
  { voice: 'elena' }
);

// Browser: play it immediately
new Audio(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))).play();
// Node.js: import { writeFileSync } from 'node:fs';
//          writeFileSync('out.wav', Buffer.from(wav));
```

```bash
npm i @suarify/kucing-tts
```

```js
import { speak } from '@suarify/kucing-tts';

const { wav, sampleRate } = await speak(
  'Assalamualaikum, selamat pagi! Boleh saya bantu encik?',
  { voice: 'elena' } // elena | omar | gary | eda | gita | danial | arif | seri
);

// Browser:
new Audio(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))).play();
// Node: writeFileSync('out.wav', Buffer.from(wav));
```

### Streaming

```js
import { stream, concatFloat32, encodeWav, SAMPLE_RATE } from '@suarify/kucing-tts';

const chunks = [];
for await (const pcm of stream('Selamat pagi, boleh saya bantu?', { voice: 'omar' })) {
  chunks.push(pcm);
}
const wav = encodeWav(concatFloat32(chunks), SAMPLE_RATE);
```

### Expression voices

Expression is a voice variant, e.g. `elena_expression`, `omar_expression`, … `seri_expression`. Pick it directly, or pass a `model` id from `listVoices()`:

```js
const { wav } = await speak('Selamat malam.', { voice: 'seri_expression' });
// Optional style tag: { voice: 'seri_expression', style: 'gembira' }
```

## Use cases

- **Web frontends** — in-browser Malay speech with WebGPU (WASM fallback), nothing typed leaves the device.
- **Node services** — generate WAV server-side for IVR, call-centre prompts, kiosks and notifications.
- **Edge devices** — 8 MB models run on one CPU thread, no GPU and no per-request cost.
- **Expression** — emotion/style tags for more natural conversational voices.
- **Offline / on-premise** — one ONNX file per voice, cached locally.

## Why this package

- 16 voices and expression variants behind one small API.
- Malay normalization + G2P are bundled; no extra lexicon files to serve.
- Outputs `Float32Array` PCM, ready WAV, streaming and the same effect chain/presets as the HF Space.
- Uses the Space's WebGPU-safe **0.2** ONNX exports (no float64 ops, clamped int64 slice bounds), so it runs in browsers including GitHub Pages.
- `checkOnnxRuntime()` / `runtimeInfo()` give a clear preflight on servers.

## Voices

Standard voices: `Suarify/kucing-tts-<name>-0.2`; expression voices: `Suarify/kucing-tts-<name>-expression-0.2`. `listVoices()` and `listVersions()` return the full catalogue with labels, cards and model ids.

Expression styles include `sedih`, `gembira`, `marah`, `takut`, `terkejut`, `tenang`, `keliru`, `kecewa`, `penat`; events in `EXP_EVENTS` include `ketawa`, `hela`, `nangis`, `tercungap`.

## API

- `speak(text, options)`, `stream(text, options)`, `speakPCM(text, options)`, `loadTTS(options)`
- `Kucing` / `KecilTTS` lower-level class, `from_pretrained()`
- `encodeWav()`, `concatFloat32()`, `downloadWav()`
- `applyEffects()`, `listFxParameters()`, `listFxPresets()`, `FX_DEFAULTS`
- `normalize()`, `createG2P()`, `G2P`, `chunk()`
- `listVoices()`, `listVersions()`, `resolveModel()`
- `EXP_REPO`, `EXP_STYLES`, `EXP_EVENTS`
- `runtimeInfo()`, `checkOnnxRuntime()`

Common options: `voice`, `model`, `version`, `speed`, `style`, `effects`, `device`, `dtype`, `progressCallback`.

## Testing samples

- [`sample/client-side-testing`](sample/client-side-testing) — zero-build browser demo with all voices, expression variants, effects and code snippets.
- [`sample/external-consumer-test`](sample/external-consumer-test) — standalone frontend installing `@suarify/kucing-tts` from npm.
- [`sample/external-server-test`](sample/external-server-test) — standalone Node server installing the package from npm; `node validate.mjs` prints raw JSON and frequency checks.

## Server-side ONNX

Node inference uses the native `onnxruntime-node` binding (Node 20+). Call `checkOnnxRuntime()` at startup. Browsers use WASM/WebGPU and need no native runtime.

## Motivation & inspiration

I could not find a lightweight **Malay / Bahasa Melayu Kitten-style TTS** that was small enough — under 10 MB, easy to use from JavaScript, and able to run on a plain CPU without a GPU or paid API. Kucing TTS fills that gap: compact Suarify voices (3.65M parameters, ~8 MB ONNX) that work in a browser tab or on one CPU thread.

Technically, only reference audio synthesized from Kitten TTS 2's Apache-2.0 pico-en Eleanor voice vector was used; no Kitten weights, code or voice vectors are redistributed. Kucing TTS is an independent Suarify model and is not affiliated with or endorsed by the Kitten TTS authors.

Built by [Suarify](https://suarify.my). Models are Apache-2.0; see [`NOTICE`](NOTICE) for credits.
