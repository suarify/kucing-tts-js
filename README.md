# @suarify/kucing-tts

[![npm version](https://img.shields.io/npm/v/@suarify/kucing-tts)](https://www.npmjs.com/package/@suarify/kucing-tts)
[![license](https://img.shields.io/npm/l/@suarify/kucing-tts)](LICENSE)

**Kucing TTS** — lightweight Malay text-to-speech for **browsers and Node.js**. One small ONNX file per voice, no API key, no server round-trip.

**Live demo:** [suarify.github.io/kucing-tts-js](https://suarify.github.io/kucing-tts-js/) · [Hugging Face Space](https://huggingface.co/spaces/Suarify/kucing-tts-web)

**Language:** Bahasa Melayu / Malay (`ms`) · **Size:** ~8 MB per voice · **Runs on:** CPU, WebGPU/WASM, Node.js 20+

![Kucing TTS browser demo](https://raw.githubusercontent.com/suarify/kucing-tts-js/main/docs/screenshot.jpg)

Original Space files: [Hugging Face Space tree](https://huggingface.co/spaces/Suarify/kucing-tts-web/tree/main)

## Easy start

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
