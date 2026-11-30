// Regenerate VOICES/VOICE_VERSIONS from the Kucing TTS web Space's SPEAKERS table.
import fs from 'node:fs';

const p = new URL('../src/index.js', import.meta.url);
let s = fs.readFileSync(p, 'utf8');
const html = await (await fetch('https://huggingface.co/spaces/Suarify/kucing-tts-web/raw/main/index.html')).text();
const re = /(\w+): \{ name: '([^']+)', sub: '([^']+)'[\s\S]*?versions: \[\['([^']+)'/g;
let m;
const rows = [];
while ((m = re.exec(html))) rows.push({ key: m[1], name: m[2], sub: m[3], id: m[4] });

const versionOf = (id) => id.match(/-(v?\d+(?:\.\d+)?)$/)?.[1] ?? '0.2';
const versions = rows.map((r) => `  ${r.key}: Object.freeze([{ id: '${r.id}', label: '${versionOf(r.id)} (${r.name})' }]),`).join('\n');
const voices = rows.map((r) => {
  const exp = r.key.includes('_expression');
  const gender = exp ? 'expressive'
    : (r.sub.includes('female') ? 'female' : r.sub.includes('male') ? 'male' : 'androgynous');
  const note = exp ? 'Expression model with style tags.' : 'Independent Suarify model.';
  return `  ${r.key}: voiceInfo('${r.key}', '${r.name}', '${gender}', '${r.sub}', 'https://huggingface.co/${r.id}', '${note}', ${exp}),`;
}).join('\n');

const block = `// All voices offered by the Kucing TTS web Space.
export const VOICE_VERSIONS = Object.freeze({
${versions}
});

const voiceInfo = (key, name, gender, sub, card, note, expressive = false) => Object.freeze({
  name, gender, sub, card, note, expressive, model: VOICE_VERSIONS[key][0].id,
});

export const VOICES = Object.freeze({
${voices}
});

`;
const start = s.indexOf('// All voices offered');
const end = s.indexOf('export const DEFAULT_VOICE', start);
if (start < 0 || end < 0) throw new Error('voice block markers not found');
fs.writeFileSync(p, s.slice(0, start) + block + s.slice(end));
console.log(`synced ${rows.length} voices`);
