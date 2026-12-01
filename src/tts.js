// Kucing TTS: Malay text -> phonemes -> small ONNX model (transformers.js) -> 24 kHz audio.
// Adapted from https://huggingface.co/spaces/Suarify/kucing-tts-web/blob/main/kucing.js
//
//   import { Kucing } from 'kucing-tts';
//   const tts = await Kucing.load();                      // WebGPU in browsers, CPU in Node
//   const { audio, sampleRate } = await tts.speak('Selamat pagi, boleh saya bantu?');
//
// Inputs: input_ids (int64 [1,T]), speed (float32 [1]) and, for expression models,
// f0_scale and energy (float32 [1]).
import { normalize } from './g2p/ms_norm.js';
import { chunk } from './g2p/ms_g2p.js';
import { createG2P, G2P_OPTIONS } from './g2p/index.js';

export const SAMPLE_RATE = 24000;
export const DEFAULT_MODEL = 'Suarify/kucing-tts-elena-0.2';
export const EXP_REPO = 'Suarify/kucing-tts-seri-expression-0.2';
// f0_scale and energy multipliers used by the expression model in the HF Space.
// [f0_scale, energy, rate]. These are tone presets on the same voice, not acted emotion:
// they shift pitch, output loudness and speaking rate.
export const EXP_STYLES = Object.freeze({
  sedih: [0.80, 0.72, 0.90], gembira: [1.16, 1.18, 1.07], marah: [0.94, 1.30, 1.05],
  takut: [1.22, 0.82, 1.04], terkejut: [1.28, 1.25, 1.08], tenang: [0.92, 0.85, 0.88],
  keliru: [1.10, 0.82, 0.96], bingung: [1.10, 0.82, 0.96], kecewa: [0.84, 0.65, 0.88],
  penat: [0.86, 0.70, 0.84],
});
export const EXP_EVENTS = Object.freeze(['ketawa', 'hela', 'nangis', 'tercungap']);
const MAX_PHONEMES = 400;                       // trained on single sentences of at most 400 phonemes
export const FIRST_MAX = 60;                    // streaming: first piece at most this many phonemes, sound starts early
export const LATER_MAX = 160;                   // streaming: every later piece at most this many phonemes
export { G2P_OPTIONS };

export function splitSentences(text) {
  return text.split(/(?<=[.!?…])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
}

// Loaded lazily so simply importing this package does not load the native
// onnxruntime-node binding on servers that cannot support it.
let TF;
async function loadTransformers() {
  if (!TF) TF = await import('@huggingface/transformers');
  return TF;
}

export class Kucing {
  constructor(model, g2p, device, tf) {
    this.model = model;
    this.g2p = g2p;
    this.device = device;
    this.tf = tf;
  }

  // model: Hugging Face repo id, or a folder name under modelRoot when local is true.
  // device: 'auto' (WebGPU when the browser has it and it works, else WASM), 'webgpu', 'wasm' or 'cpu' (Node).
  static async load({ model = DEFAULT_MODEL, g2p, dtype = 'q8', device = 'auto', local = false, modelRoot, sessionOptions, progressCallback } = {}) {
    const inNode = typeof window === 'undefined';
    const { StyleTextToSpeech2Model, Tensor, env } = await loadTransformers();
    if (local) { env.allowLocalModels = true; env.allowRemoteModels = false; env.localModelPath = modelRoot; }
    // Embedded pages (e.g. the Hugging Face Space iframe) are not cross-origin isolated, so
    // SharedArrayBuffer is unavailable and ORT's threaded WASM cannot start. Single-threaded WASM
    // needs no SAB and is the only backend an embed can use when WebGPU is denied.
    if (!inNode && typeof self !== 'undefined' && !self.crossOriginIsolated && env.backends?.onnx?.wasm) {
      env.backends.onnx.wasm.numThreads = 1;
    }
    // navigator.gpu can exist while the page is denied an adapter (embedded frames), so ask for one.
    const webgpuOk = async () => {
      if (inNode || typeof navigator === 'undefined' || !navigator.gpu) return false;
      try { return !!(await navigator.gpu.requestAdapter()); } catch { return false; }
    };
    const tries = device !== 'auto' ? [device] : inNode ? ['cpu'] : ((await webgpuOk()) ? ['webgpu', 'wasm'] : ['wasm']);
    const rules = g2p || createG2P(G2P_OPTIONS);
    let lastErr;
    for (const d of tries) {
      try {
        const options = { dtype, device: d, ...(sessionOptions ? { session_options: sessionOptions } : {}) };
        if (progressCallback) options.progress_callback = progressCallback;
        const m = await StyleTextToSpeech2Model.from_pretrained(model, options);
        const inst = new Kucing(m, rules, d, { Tensor });
        inst.expressive = model.includes('-expression-') || model === EXP_REPO;
        await inst.synth(inst.phonemize('Selamat pagi.')[0]);       // warm-up: surfaces unsupported operators now, not on first use
        return inst;
      } catch (e) { lastErr = e; console.warn(`Kucing: device ${d} failed`, e); }
    }
    throw lastErr;
  }

  // Alias matching the model repo examples.
  static from_pretrained(model = DEFAULT_MODEL, options = {}) {
    return this.load({ ...options, model });
  }

  phonemize(text) {
    const out = [];
    for (const sent of splitSentences(normalize(text))) {
      const ph = this.g2p.phonemize(sent);
      if (!/\p{L}/u.test(ph)) continue;         // punctuation alone is not speech
      out.push(...(ph.length <= MAX_PHONEMES ? [ph] : chunk(ph, MAX_PHONEMES)));
    }
    return out;
  }

  ids(phonemes) { return this.g2p.tokens(phonemes); }

  async synth(phonemes, speed = 1.0, style = null) {
    const { Tensor } = this.tf;
    const ids = this.ids(phonemes);
    const input_ids = new Tensor('int64', BigInt64Array.from(ids, (v) => BigInt(v)), [1, ids.length]);
    let f0 = 1, energy = 1, rate = 1;
    if (this.expressive && style && EXP_STYLES[style]) [f0, energy, rate] = EXP_STYLES[style];
    // clamp the combined rate so a fast preset plus a high speed option cannot clip consonants
    const eff = Math.min(1.1, Math.max(0.6, speed * rate));
    const feed = { input_ids, speed: new Tensor('float32', new Float32Array([eff]), [1]) };
    if (this.expressive) {
      feed.f0_scale = new Tensor('float32', new Float32Array([f0]), [1]);
      feed.energy = new Tensor('float32', new Float32Array([energy]), [1]);
    }
    const out = await this.model(feed);
    return out.waveform.data;
  }

  // Cut a phoneme string at commas only: first piece at most firstLimit symbols, later pieces at most
  // laterLimit. A piece with no comma inside its limit is kept whole, so comma-free texts never change.
  static splitCommas(phonemes, firstLimit, laterLimit) {
    const out = [];
    let rest = phonemes.trim();
    let first = true;
    for (;;) {
      const limit = first ? firstLimit : laterLimit;
      if (rest.length <= limit) { out.push(rest); return out; }
      const cut = rest.lastIndexOf(',', limit);
      if (cut < 0) { out.push(rest); return out; }
      out.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut + 1).trim();
      first = false;
      if (!rest) return out;
    }
  }

  // Phoneme pieces for streaming: sentences as phonemize() makes them, with pieces that exceed the
  // streaming limit cut at commas.
  pieces(text, firstMax = FIRST_MAX) {
    const out = [];
    for (const ph of this.phonemize(text)) out.push(...Kucing.splitCommas(ph, firstMax, LATER_MAX));
    return out;
  }

  // Yields one Float32Array per piece at SAMPLE_RATE; a pause-length gap between pieces. The consumer
  // gets the first piece before the rest is synthesised.
  async *stream(text, { speed = 1.0, pause = 0.12, firstMax = FIRST_MAX, style = null } = {}) {
    const gap = new Float32Array(Math.round(pause * SAMPLE_RATE));
    let emitted = false;
    for (const p of this.pieces(text, firstMax)) {
      if (!/\p{L}/u.test(p)) continue;          // punctuation alone is not speech
      if (emitted) yield gap.slice();
      yield await this.synth(p, speed, style);
      emitted = true;
    }
  }

  async speak(text, opts = {}) {
    const parts = [];
    let total = 0;
    for await (const y of this.stream(text, opts)) { parts.push(y); total += y.length; }
    const audio = new Float32Array(total);
    let o = 0;
    for (const p of parts) { audio.set(p, o); o += p.length; }
    return { audio, sampleRate: SAMPLE_RATE };
  }
}

// Alias kept for compatibility with the shared Kecil engine.
export const KecilTTS = Kucing;
