# SKILL: @suarify/kucing-tts

Use this skill when a user wants **Malay (Bahasa Melayu) text-to-speech** in a browser, Node.js service, kiosk or edge device using Suarify's Kucing TTS package.

**Meta description:** Kucing TTS — lightweight, offline Malay (Bahasa Melayu) text-to-speech for browsers and Node.js. 16 small ONNX voices (~8 MB each), WebGPU/WASM, no API key, expression tone presets, built-in G2P, powered by transformers.js + Suarify.

**Keywords:** tts, text-to-speech, speech-synthesis, Malay, Bahasa Melayu, Bahasa Malaysia, Malaysian TTS, Malay TTS, offline TTS, local TTS, on-device, no cloud, ONNX, transformers.js, Hugging Face, WebGPU, WASM, Node.js, browser, edge AI, 8MB, small model, lightweight, expression, tone presets, voice bot, chatbot, IVR, call centre, kiosk, accessibility, G2P, WAV, streaming, Kucing TTS, Suarify.

## What it is

- Compact Malay TTS: each voice is one ~8 MB ONNX file (about 7.9M int8 weights, 8.46 MB file, WebGPU-safe `0.2` export).
- Runs locally with WebGPU/WASM in browsers, or on one CPU thread in Node.js 20+. No API key, no account, no per-request cost, nothing typed leaves the device.
- 16 voices: 8 standard + 8 expression variants.
- Demo: https://suarify.github.io/kucing-tts-js/ · HF Space: https://huggingface.co/spaces/Suarify/kucing-tts-web · npm: https://www.npmjs.com/package/@suarify/kucing-tts

## Install

```bash
npm i @suarify/kucing-tts
```

## Easy start

```js
import { speak } from '@suarify/kucing-tts';

const { audio, sampleRate, wav } = await speak(
  'Assalamualaikum, selamat pagi! Boleh saya bantu encik?',
  { voice: 'elena', speed: 1 }
);
// Browser: new Audio(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))).play()
// Node: writeFileSync('out.wav', Buffer.from(wav))
```

## Use cases → voice / settings

| Use case | Recommended voice | Settings / tags | Notes |
| --- | --- | --- | --- |
| Call centre / IVR prompts | `elena` (default, female) or `omar` (male) | `speed: 0.95`, effects `Warm + presence` | Clear, calm, professional. |
| Conversational agent / chatbot | `gary` (androgynous) or `eda` (soft female) | `speed: 1`, effects `Haas double` | Natural back-and-forth feel. |
| Expressive agent | `seri_expression`, `elena_expression`, etc. | `style: 'marah'`, `'gembira'`, `'sedih'` | Tone presets, not acted emotion. |
| Audiobook / narration | `gita` or `eda` | `speed: 0.9`, effects `Small room` | Slower, warmer, light reverb. |
| Malaysia Chinese / mixed-name text | `danial` or `arif` | `speed: 0.95` | Natural male-range F0. |
| Kiosk / Raspberry Pi / offline | any standard voice | `device: 'wasm'`, no effects | One CPU thread, no GPU. |
| Notifications / alerts | `omar` or `gary` | `speed: 1.1`, effects `Brighter` | Short, intelligible. |
| Accessibility / slower speech | `eda` or `seri` | `speed: 0.85` | Slower female voices. |
| Marketing / voiceover | `seri` or `gita_expression` | effects `Chorus thick` + `rvM: 0.2` | Thicker, polished sound. |

## Voice catalogue

Standard model ids: `Suarify/kucing-tts-<key>-0.2`
Expression model ids: `Suarify/kucing-tts-<key>-expression-0.2`

| Key | Voice | Expression key | Notes |
| --- | --- | --- | --- |
| `elena` | Female, calm and clear (default) | `elena_expression` | Safe default for most apps. |
| `omar` | Male, natural pitch | `omar_expression` | IVR, announcements. |
| `gary` | Androgynous, light F0 | `gary_expression` | Chatbots, neutral agents. |
| `eda` | Soft female, warm | `eda_expression` | Narration, accessibility. |
| `gita` | Soft female, gentle | `gita_expression` | Audiobooks. |
| `danial` | Male, natural range | `danial_expression` | Long-form narration. |
| `arif` | Male, F0 scaled down | `arif_expression` | Deeper male tone. |
| `seri` | Soft female, clear and bright | `seri_expression` | Voiceover, expressive tone presets. |

Get the full catalogue at runtime:

```js
import { listVoices, listVersions } from '@suarify/kucing-tts';
console.log(listVoices());          // names, labels, model ids, cards
console.log(listVersions('elena')); // versions for one speaker
```

## Version selection

All current models are `0.2` (WebGPU-safe: no float64 ops, clamped int64 slice bounds). Pick by voice key, or pass a raw model id:

```js
await speak('Selamat pagi.', { voice: 'elena' });
await speak('Selamat pagi.', { model: 'Suarify/kucing-tts-elena-0.2' });
await speak('Selamat pagi.', { voice: 'elena_expression', style: 'tenang' });
```

## Expression voices and tone presets

Expression model ids end in `-expression-0.2`. The package takes a `style` option. Each preset sets three multipliers on the same voice: `f0_scale`, `energy` and `rate`. These are tone presets, not acted emotion, and no preset falls back to the standard voice. With no `style`, all three stay at 1.

| Tag | f0_scale | energy | rate | Reads as |
| --- | ---: | ---: | ---: | --- |
| `[sedih]` | 0.80 | 0.72 | 0.90 | Lower and softer, slower |
| `[gembira]` | 1.16 | 1.18 | 1.07 | Higher and brighter, faster |
| `[marah]` | 0.94 | 1.30 | 1.05 | Louder, slightly faster |
| `[takut]` | 1.22 | 0.82 | 1.04 | Higher and softer |
| `[terkejut]` | 1.28 | 1.25 | 1.08 | Highest and loudest |
| `[tenang]` | 0.92 | 0.85 | 0.88 | Lower and slower |
| `[keliru]` / `[bingung]` | 1.10 | 0.82 | 0.96 | Higher and softer |
| `[kecewa]` | 0.84 | 0.65 | 0.88 | Lower, quietest, slower |
| `[penat]` | 0.86 | 0.70 | 0.84 | Lower, quiet, slowest |

`rate` is folded into `speed` before synthesis. The combined value is clamped to 0.6 to 1.1, so a fast preset plus a high `speed` cannot clip consonants.

```js
const { wav } = await speak('Awak jangan buat macam tu lagi!', {
  voice: 'seri_expression',
  style: 'marah',
});
```

Events from `EXP_EVENTS` are `ketawa` (laugh), `hela` (sigh), `nangis` (cry) and `tercungap` (panting). These are clip names, not model settings. The [live demo](https://suarify.github.io/kucing-tts-js/) parses inline `[tag]` text, keeps the current style until the next style tag, and fetches `events/<tag>.wav` from the model repo.

The npm package does not parse inline tags or load event clips. Pass `style` directly, one call per segment, and mix the audio yourself if you need events.

## Streaming

```js
import { stream, concatFloat32, encodeWav, SAMPLE_RATE } from '@suarify/kucing-tts';

const chunks = [];
for await (const pcm of stream('Selamat pagi, boleh saya bantu?', { voice: 'omar' })) {
  chunks.push(pcm); // play each chunk as it arrives
}
const wav = encodeWav(concatFloat32(chunks), SAMPLE_RATE);
```

Streaming works with expression voices too. `stream()` takes one `style` value for the whole stream, so use separate calls for different presets.

## Effects chain

Effects mirror the HF Space. Pass `effects` as a preset name or a parameter object.

Presets: `No effects`, `Warm + presence`, `Brighter`, `Haas double`, `Chorus thick`, `Drag tail`, `Small room`, `Smooth the robot`.

| Group | Key | Range | Default | Meaning |
| --- | --- | --- | --- | --- |
| Tone | `bdG` | -9..9 | 0 | Body dB (350 Hz peaking) |
| Tone | `prG` | -9..9 | 0 | Presence dB (2.8 kHz peaking) |
| Tone | `aiG` | -9..9 | 0 | Air dB (7 kHz shelf) |
| Tone | `exM` | 0..1 | 0 | Exciter amount |
| Second layer | `l2G` | 0..0.8 | 0 | Doubling/chorus level |
| Second layer | `l2D` | 4..60 ms | 18 | Delay |
| Second layer | `l2M` | 0..6 ms | 1.5 | Wobble depth |
| Second layer | `l2R` | 0.1..9 Hz | 0.7 | Wobble rate |
| Second layer | `l2P` | -1..1 | 0.4 | Pan |
| Echo tail | `ecM` | 0..0.7 | 0 | Echo mix |
| Echo tail | `ecT` | 40..500 ms | 120 | Echo time |
| Echo tail | `ecF` | 0..0.8 | 0.3 | Feedback |
| Room | `rvM` | 0..0.5 | 0 | Reverb mix |
| Room | `rvD` | 0.2..2.5 s | 0.6 | Reverb decay |
| Output | `mG` | -9..6 dB | 0 | Output gain |

Examples:

```js
// Preset
await speak('Selamat malam.', { voice: 'elena', effects: 'Warm + presence' });

// Custom knobs
await speak('Selamat malam.', {
  voice: 'seri',
  effects: { preset: 'Small room', prG: 3, aiG: 2, rvM: 0.18, mG: -1 },
});

// Inspect available knobs/presets
import { listFxParameters, listFxPresets, applyEffects } from '@suarify/kucing-tts';
console.log(listFxParameters(), listFxPresets());
const shaped = applyEffects(audio, { sampleRate, effects: { bdG: 3, ecM: 0.2 } });
```

## Core API

- `speak(text, options)` → `{ audio, sampleRate, wav }`
- `stream(text, options)` → async iterator of `Float32Array` chunks
- `speakPCM(text, options)` → collected PCM
- `loadTTS(options)` → cached model instance
- `encodeWav(audio, sampleRate)`, `concatFloat32(chunks)`, `downloadWav(wav, { filename })`
- `applyEffects(audio, { sampleRate, effects })`
- `normalize(text)`, `createG2P()`, `G2P`, `chunk()`
- `listVoices()`, `listVersions(voice?)`, `resolveModel(voice, { version, model })`
- `Kucing` / `KecilTTS` class with `load()`, `from_pretrained()`, `phonemize()`, `pieces()`, `synth()`
- `EXP_REPO`, `EXP_STYLES`, `EXP_EVENTS`
- `runtimeInfo()`, `checkOnnxRuntime()`

Common options: `voice`, `model`, `version`, `speed`, `style`, `effects`, `device` (`auto`/`webgpu`/`wasm`/`cpu`), `dtype`, `progressCallback`, `local`, `modelRoot`.

## More examples

```js
// Reuse a loaded model with progress reporting
import { loadTTS } from '@suarify/kucing-tts';
const tts = await loadTTS({ voice: 'elena', progressCallback: (p) => console.log(p.status, p.file) });
const r = await tts.speak('Selamat pagi.');

// Local / offline model folder
const offline = await loadTTS({ local: true, modelRoot: './models', model: 'kucing-tts-elena-0.2' });

// Different device
await speak('Selamat pagi.', { voice: 'omar', device: 'wasm' });
```

## Known limitations and measured error rates

Recognition scores use Whisper large-v3 character error rate, shown as median / capped mean. Whisper itself misreads about 9% of characters in the training clips, so 0% is not realistic. Differences under about 1.5 points are noise.

| Model family | Measured CER | Notes |
| --- | --- | --- |
| Kucing TTS (Elena) | 8.43% mean / 4.0% median | 40 held-out Malay sentences. Omar 16.78% / 12.60%, Gary 24.97% / 19.55%. Other voices and expression variants have no published CER. |

Tell users:

- Long or rare words, names, acronyms and English loanwords can be mispronounced because the G2P is rule based.
- There is no published code switch score, so treat mixed Malay and English as higher risk.
- Audio quality is not studio grade. These are tiny CPU first models, so expect some muffling, reduced prosody and high frequency damp.
- Tone presets change pitch, loudness and rate, and event tags play clips in the demo. Neither makes speech clearer.
- Very long text is chunked, which can change pacing and prosody.
- The speech is synthetic and should be disclosed.

Mitigations: prefer Elena, keep sentences short, spell names the way they should be read, use speed 0.9 to 1.0, apply mild EQ if needed, and recommend a larger cloud TTS service for studio grade output.

## Server guidance

- Node 20+ required for `onnxruntime-node`. Call `checkOnnxRuntime()` at startup.
- Browser demos need no native runtime.
- Cache model instances with `loadTTS()`; models are ~8 MB each.
- This is synthetic speech. Disclose it when used.

Credits: built by Suarify (https://suarify.my). Kucing is independent and not affiliated with Kitten TTS; only Apache-2.0 voice-reference audio was used. See `NOTICE`.
