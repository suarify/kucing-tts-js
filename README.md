# @suarify/kucing-tts

[![npm version](https://img.shields.io/npm/v/@suarify/kucing-tts)](https://www.npmjs.com/package/@suarify/kucing-tts)
[![license](https://img.shields.io/npm/l/@suarify/kucing-tts)](LICENSE)

**Kucing TTS** — lightweight Malay text-to-speech voices for **browsers and Node.js**.

- Four compact voices: **Elena**, **Omar**, **Gary**, **Eda**, plus **Seri** — an expression model with emotion styles.
- ~8 MB ONNX models via [transformers.js](https://github.com/huggingface/transformers.js): WebGPU in browsers, CPU in Node, no API key.
- Malay normalization + G2P bundled; no extra lexicon files to serve.
- `Float32Array` PCM, 24 kHz WAV, streaming, effects presets and the HF Space's effect chain.

Original demo: [Kucing TTS Hugging Face Space](https://huggingface.co/spaces/Suarify/kucing-tts-web) · [Space files](https://huggingface.co/spaces/Suarify/kucing-tts-web/tree/main)

## Install

```bash
npm i @suarify/kucing-tts
```

Node 20+ for server-side use.

## Quick start

```js
import { speak } from '@suarify/kucing-tts';

const { wav, sampleRate } = await speak(
  'Assalamualaikum, selamat pagi! Boleh saya bantu encik?',
  { voice: 'elena', speed: 1 }
);

// Browser:
new Audio(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))).play();

// Node:
// writeFileSync('out.wav', Buffer.from(wav));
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

### Expression styles (Seri model)

```js
import { speak, EXP_STYLES } from '@suarify/kucing-tts';

const { wav } = await speak('Selamat malam, ini ujian.', {
  voice: 'seri',
  style: 'gembira',   // sedih | gembira | marah | takut | terkejut | tenang | ...
});
// The expression model adds f0_scale and energy inputs from EXP_STYLES.
```

## Voices

16 voices from the Space: `elena` (default), `omar`, `gary`, `eda`, `gita`, `danial`, `arif`, `seri`, plus an `_expression` variant of each (`elena_expression`, `omar_expression`, …, `seri_expression`).

Standard voices are named `Suarify/kucing-tts-<name>-0.1`; expression voices are `Suarify/kucing-tts-<name>-expression-0.1`. `listVoices()` and `listVersions()` return the full catalogue with labels, cards and model ids for building selectors.

Expression voices accept `style` tags such as `sedih`, `gembira`, `marah`, `takut`, `terkejut`, `tenang`, `keliru`, `kecewa`, `penat`, plus events in `EXP_EVENTS` (`ketawa`, `hela`, `nangis`, `tercungap`).

## API

- `speak(text, options)`, `stream(text, options)`, `speakPCM(text, options)`, `loadTTS(options)`
- `Kucing` / `KecilTTS` lower-level class, `from_pretrained()`
- `encodeWav()`, `concatFloat32()`, `downloadWav()`
- `applyEffects()`, `listFxParameters()`, `listFxPresets()`, `FX_DEFAULTS`
- `normalize()`, `createG2P()`, `G2P`, `chunk()`
- `listVoices()`, `listVersions()`, `resolveModel()`
- `EXP_REPO`, `EXP_STYLES`, `EXP_EVENTS`
- `runtimeInfo()`, `checkOnnxRuntime()` — server-side native ONNX preflight

Common options: `voice`, `version`, `model`, `speed`, `style`, `effects`, `device`, `dtype`, `progressCallback`.

## Testing samples

- [`sample/client-side-testing`](sample/client-side-testing) — zero-build browser demo with all voices, expression styles, effects and code snippets.
- [`sample/external-consumer-test`](sample/external-consumer-test) — standalone frontend that installs `@suarify/kucing-tts` from npm and runs every feature.
- [`sample/external-server-test`](sample/external-server-test) — standalone Node server that installs the package from npm; `node validate.mjs` prints raw JSON and frequency checks.

Live demo: [https://suarify.github.io/kucing-tts-js/](https://suarify.github.io/kucing-tts-js/) (from the `gh-pages` branch). The canonical browser demo is the [Hugging Face Space](https://huggingface.co/spaces/Suarify/kucing-tts-web).

## Server-side ONNX

Node inference uses the native `onnxruntime-node` binding (Node 20+). Call `checkOnnxRuntime()` at startup. Browsers use WASM/WebGPU and need no native runtime.

If a local/static-hosted browser demo fails with a `Mul` kernel error under transformers.js WASM/WebGPU, use the canonical [Hugging Face Space](https://huggingface.co/spaces/Suarify/kucing-tts-web), which hosts the same models in the supported runtime environment. Non-inference APIs (catalogue, G2P, WAV/effects, runtime checks) work everywhere.

Built by [Suarify](https://suarify.my). Models are Apache-2.0; see [`NOTICE`](NOTICE) for credits.
