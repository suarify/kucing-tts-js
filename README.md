# @suarify/kucing-tts

<img src="https://raw.githubusercontent.com/suarify/kucing-tts-js/main/sample/client-side-testing/kucing-logo.png" alt="Kucing TTS cat logo" width="160" />

[![npm version](https://img.shields.io/npm/v/@suarify/kucing-tts)](https://www.npmjs.com/package/@suarify/kucing-tts)
[![license](https://img.shields.io/npm/l/@suarify/kucing-tts)](LICENSE)

**Links:** [npm](https://www.npmjs.com/package/@suarify/kucing-tts) · [Hugging Face Space](https://huggingface.co/spaces/Suarify/kucing-tts-web) · [GitHub Pages demo](https://suarify.github.io/kucing-tts-js/) · [SKILL.md](https://github.com/suarify/kucing-tts-js/blob/main/SKILL.md)

Malay text to speech for browsers and Node.js. Each voice is one small ONNX file, about 8 MB, so pages load fast and synthesis runs on the device. No API key, no account, no per request cost.

<!-- meta description -->
> **Kucing TTS** — lightweight, offline **Malay (Bahasa Melayu)** text-to-speech for browsers and Node.js. 16 small ONNX voices (~8 MB each), WebGPU/WASM, no API key, expression tone presets, built-in G2P, powered by transformers.js + Suarify.

**Keywords:** tts, text-to-speech, speech-synthesis, Malay, Bahasa Melayu, Bahasa Malaysia, Malaysian TTS, Malay TTS, offline TTS, local TTS, on-device, no cloud, ONNX, transformers.js, Hugging Face, WebGPU, WASM, Node.js, browser, edge AI, 8MB, small model, lightweight, expression, tone presets, voice bot, chatbot, IVR, kiosk, accessibility, G2P, WAV, streaming, Kucing TTS, Suarify. (Full machine-readable list in [`package.json`](package.json).)

## Why Kucing TTS

- Small and fast. A single voice model loads in a browser tab and starts speaking quickly on a normal laptop.
- Private by design. Synthesis runs locally with WebGPU or WASM, so typed text and audio do not leave the device.
- No GPU needed. One CPU thread is enough for kiosks, edge devices and older laptops.
- Malay, properly localized. Normalization and G2P are built in, including everyday Malaysian English words.
- 16 voices. Eight standard speakers plus variants with tone presets and event clips.
- Tone presets. [sedih], [gembira] and more change pitch, loudness and speaking rate; [ketawa] and friends are real clips. No tag uses the standard voice.

Good fits include IVR and call centre prompts, voice bots, kiosks, offline helpers, accessible reading, e-learning and Node.js services that need speech without a cloud dependency.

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
  'Assalamualaikum, selamat pagi! Boleh saya bantu encik?',
  { voice: 'elena', speed: 1 }
);

// Browser
new Audio(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))).play();
// Node.js
// import { writeFileSync } from 'node:fs';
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

### Expression voices (tone presets)

Expression voices are named like `elena_expression`, `omar_expression`, and `seri_expression`. The package applies a tone preset through the `style` option. Inline `[tag]` parsing and event clip playback live in the [live demo](https://suarify.github.io/kucing-tts-js/), not in the library.

```js
const { wav } = await speak('Awak jangan buat macam tu lagi!', {
  voice: 'seri_expression',
  style: 'marah',
});
```

Tone presets include `sedih`, `gembira`, `marah`, `takut`, `terkejut`, `tenang`, `keliru`, `kecewa`, `penat`. Each sets pitch, loudness and speaking rate, not acted emotion. Events include `ketawa`, `hela`, `nangis`, `tercungap` and play real clips in the demo. Without a preset the expression model runs at neutral pitch, loudness and rate, so it still differs from the standard voice.

For a full agent guide with use cases, voice tables, effect knobs and many examples, read [SKILL.md](https://github.com/suarify/kucing-tts-js/blob/main/SKILL.md).

## Voices

Standard model ids use `Suarify/kucing-tts-<name>-0.2`. Expression ids use `Suarify/kucing-tts-<name>-expression-0.2`. The `0.2` exports are WebGPU safe.

Speakers: `elena` (default), `omar`, `gary`, `eda`, `gita`, `danial`, `arif`, `seri`. Each has an `_expression` variant.

```js
import { listVoices, listVersions, resolveModel } from '@suarify/kucing-tts';
console.log(listVoices());
console.log(listVersions('elena'));
console.log(resolveModel('elena', { version: 'v0.2 (Elena)' }));
```

## Effects

Effects mirror the Hugging Face Space. Presets: `No effects`, `Warm + presence`, `Brighter`, `Haas double`, `Chorus thick`, `Drag tail`, `Small room`, `Smooth the robot`.

```js
const { wav } = await speak('Selamat malam.', {
  voice: 'seri',
  effects: { preset: 'Small room', prG: 3, rvM: 0.18 },
});
```

Knobs include `bdG`, `prG`, `aiG`, `exM`, `l2G`, `l2D`, `l2M`, `l2R`, `l2P`, `ecM`, `ecT`, `ecF`, `rvM`, `rvD`, `mG`. See [SKILL.md](https://github.com/suarify/kucing-tts-js/blob/main/SKILL.md) for ranges and defaults.

## API

- `speak`, `stream`, `speakPCM`, `loadTTS`
- `Kucing` / `KecilTTS`, `from_pretrained`
- `encodeWav`, `concatFloat32`, `downloadWav`
- `applyEffects`, `listFxParameters`, `listFxPresets`, `FX_DEFAULTS`
- `normalize`, `createG2P`, `G2P`, `chunk`
- `listVoices`, `listVersions`, `resolveModel`
- `EXP_REPO`, `EXP_STYLES`, `EXP_EVENTS`
- `runtimeInfo`, `checkOnnxRuntime`

Common options include `voice`, `model`, `version`, `speed`, `style`, `effects`, `device`, `dtype`, `progressCallback`.

## Testing samples

- [`sample/client-side-testing`](sample/client-side-testing) browser demo.
- [`sample/external-consumer-test`](sample/external-consumer-test) standalone npm frontend test.
- [`sample/external-server-test`](sample/external-server-test) standalone npm server test.

## Server-side ONNX

Node inference uses the native `onnxruntime-node` binding, Node 20+. Call `checkOnnxRuntime()` at startup. Browsers use WASM or WebGPU and need no native runtime.

## Technical specifications

Numbers below come from the published model cards. They are measured on the released ONNX weights, not on a different training checkpoint.

| Spec | Value |
| --- | --- |
| Weights in the ONNX | about 7.9 M (7,795,388 int8 weights, counted from the released file) |
| ONNX file | 8.46 MB (8.06 MiB), int8 weights with fp16 constants and generated DFT bases |
| Total model repo | about 8.7 MB including G2P, config and inference code |
| Output | 24 kHz mono, float32 |
| CPU speed | about 24x real time on one ONNX Runtime thread |
| Browser speed | about 4.4x real time on WASM |
| Runtime | WebGPU or WASM in the browser, ONNX Runtime in Node.js |
| Voices | 16 model ids, 8 standard speakers and 8 expression variants |

### Recognition benchmark

Measured with Whisper large-v3 on 40 held-out Malay sentences that were never used in training. Character error rate, lower is better.

| Reference | Mean CER | Median CER |
| --- | ---: | ---: |
| Kucing Elena (student) | 8.43% | 4.0% |
| Teacher clips | 11.64% | 4.85% |

```mermaid
xychart-beta
    title "Elena: CER on 40 held-out Malay sentences (lower is better)"
    x-axis ["Student mean", "Student median", "Teacher mean", "Teacher median"]
    y-axis "Character error rate (%)" 0 --> 12
    bar [8.43, 4.0, 11.64, 4.85]
```

Per voice, on the same kind of 40-sentence test:

| Voice | Mean CER | Median CER | Notes |
| --- | ---: | ---: | --- |
| Elena | 8.43% | 4.0% | Default voice. Teacher clips: 11.64% / 4.85%. |
| Omar | 16.78% | 12.60% | Whisper reads low male pitch less reliably. Teacher clips: 12.01% / 4.13%. |
| Gary | 24.97% | 19.55% | Androgynous high pitch is harder for Whisper. Teacher clips: 12.01% / 4.13%. |
| Eda, Gita, Seri, Danial, Arif | not measured | not measured | No score published yet. |

CER is not WER. Whisper transcription is an imperfect proxy for human listening, so listen to a voice before you ship it. There is no published UTMOS or listening test for Kucing, and the expression variants have no separate CER score. An unmeasured cell means unknown, not zero.

### Size in the Suarify family

Both packages ship one ONNX file per voice, and the files are almost the same size. The Kucing ONNX holds the same number of int8 weights as the Kecil one (7,795,388), so the two families are not different in parameter count.

| Family | Weights in the ONNX | ONNX file |
| --- | ---: | ---: |
| Kucing TTS | 7.9 M | 8.46 MB |
| Kecil TTS | 7.9 M | 8.47 MB |

```mermaid
xychart-beta
    title "Weights per voice (millions)"
    x-axis ["Kucing TTS", "Kecil TTS"]
    y-axis "Parameters (M)" 0 --> 10
    bar [7.9, 7.9]
```

See [Kecil TTS](https://github.com/suarify/kecil-tts-js) for the other family.

### Signal path

Malay text is normalized and converted to phonemes by a bundled rule based G2P, then rendered by one ONNX acoustic and decoder model into a 24 kHz waveform. Everything runs on the device. The same weights power the browser demo and the Node.js API.

## How it compares to other small TTS models

Small open TTS models are plentiful, but published Malay voices are rare. Most tiny systems are English only. The multilingual ones usually cover Bahasa Indonesia, which is related to Bahasa Melayu but not interchangeable, and their G2P and training data target different vowels and rhythm.

| System | Inference parameters | Download size | Languages | Bahasa Melayu | License |
| --- | ---: | --- | --- | --- | --- |
| sanoTTS heart-nano | 0.294 M | 337 KB int8 | 16 | No | GPL-3.0 project, MIT runtime |
| sanoTTS amy | 1.46 M | 2.8 MB fp16 | 16 | No | GPL-3.0 project, MIT runtime |
| TinyTTS | 1.62 M | 3.4 MB fp16 | English only | No | Apache-2.0 |
| Inflect Nano v1 | 4.63 M | about 18 MB ONNX | English only | No | Apache-2.0 |
| Kitten TTS 2 pico | 7.2 M | 8 MB int8 | 8 | No | Apache-2.0 |
| Kucing TTS | 7.9 M | 8.46 MB int8 | Bahasa Melayu | Yes | Apache-2.0 |
| Kecil TTS | 7.9 M | 8.47 MB int8 | Bahasa Melayu | Yes | CC BY 4.0 |
| Kitten TTS nano 0.8 | 15 M | 25 MB int8 | English only | No | Apache-2.0 |
| Piper | about 63 M | about 60 MB per voice | many locales | No | engine GPL-3.0, voices vary |
| Kokoro 82M | 82 M | about 330 MB fp32 | 8 | No | Apache-2.0 |

Figures come from each project's own README or model card. We did not rerun their benchmarks. Parameter counts are inference-time totals where published.

```mermaid
xychart-beta
    title "Inference parameters under 10 M (millions)"
    x-axis ["sano nano", "sano amy", "TinyTTS", "Inflect", "Kitten pico", "Kucing", "Kecil"]
    y-axis "Parameters (M)" 0 --> 10
    bar [0.294, 1.46, 1.62, 4.632, 7.2, 7.9, 7.9]
```

Piper and Kokoro are off this chart at about 63 M and 82 M. They are far larger and still have no Malay voice.

What this means in practice:

- None of the systems above ships a Bahasa Melayu voice. sanoTTS lists Indonesian (Bahasa) among its 16 languages, not Malay. Kitten TTS 2 pico and nano cover eight languages, none of them Malay. Kokoro v1.0 has eight languages, also no Malay. Piper has Indonesian voices but no Malay in its official voice list. A [sherpa-onnx feature request from January 2026](https://github.com/k2-fsa/sherpa-onnx/issues/3028) explicitly lists Malay as missing.
- An Indonesian model is not a drop-in replacement. Malay vowels, word stress and daily English loanwords differ, and the G2P is trained for the other language.
- Do not rank quality numbers across projects. sanoTTS reports SCOREQ 4.13 and UTMOS 4.10 on its own 24 English sentences, while Kecil Yati reports 2.275 UTMOS on 80 Malay sentences. Different languages, sets and harnesses.
- If Malay on a plain CPU or in a browser is the requirement, Kucing TTS is among very few options that ship it as a finished npm API.

## Known limitations and measured error rates

Recognition scores use Whisper large-v3 character error rate, shown as median / capped mean. Whisper itself misreads about 9% of characters in the training clips, so 0% is not realistic. Differences under about 1.5 points are noise.

| Model family | Measured CER | Notes |
| --- | --- | --- |
| Kucing TTS (Elena) | 8.43% mean / 4.0% median | 40 held-out Malay sentences. Omar 16.78% / 12.60%, Gary 24.97% / 19.55%. Other voices and expression variants have no published CER. |

Caveats users should know:

- Long or rare words, names, acronyms and English loanwords can be mispronounced because the G2P is rule based.
- There is no published code switch score, so treat mixed Malay and English as higher risk.
- Audio quality is not studio grade. These are tiny CPU first models, so expect some muffling, reduced prosody and high frequency damp.
- Tone presets change pitch, loudness and rate, and event tags play clips in the demo. Neither makes speech clearer.
- Very long text is chunked, which can change pacing and prosody.
- Synthetic speech should be disclosed to listeners.

Mitigations: prefer Elena, keep sentences short, spell names the way they should be read, use speed 0.9 to 1.0, apply mild EQ if needed, and use a larger cloud TTS service for studio grade output.

## Motivation and inspiration

I could not find a lightweight Malay TTS that was small enough, easy to use from JavaScript, and able to run on a plain CPU without a GPU or paid API. Kucing TTS fills that gap with compact Suarify voices that work in a browser tab or on one CPU thread.

Built by [Suarify](https://suarify.my). Models are Apache-2.0. See [NOTICE](NOTICE) for credits.
