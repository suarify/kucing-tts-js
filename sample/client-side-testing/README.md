# Client-side testing

A zero-build browser page that imports the package source directly and checks the full feature set.

## UI flow

1. **Try It** and **Available voices & versions** are collapsed by default. Opening **Try It** automatically starts loading the model.
2. Pick Elena, Omar, Gary, Eda or the **Seri** expression model. Expression styles appear in the dropdown and are passed as `style` to the engine.
3. Use **Generate audio**: stream is on by default; uncheck for buffered `speak()`. Audio autoplays with a waveform, duration and download button.
4. **Effects** uses the same knobs/presets as the Hugging Face Space. **Sample code** shows copyable, tryable snippets that follow your settings.

The header and loader use the **animated cat GIF** built from `C:\workspace\kucing-image\frames`. The page's visual styling (Kemplu/Nunito fonts, navy/teal palette, brush background, rounded cards, summary toggles, stats/waveform) follows the [Kucing TTS Hugging Face Space](https://huggingface.co/spaces/Suarify/kucing-tts-web). Footer links point to that Space, the companion [Kecil TTS GitHub repo](https://github.com/suarify/kecil-tts-js) and the npm package.

All model-based snippets go through the single central loader instead of loading separately per row. If local WASM/WebGPU cannot run the model, the page shows a link to the HF Space — it does **not** embed the Space.

## Run

From this folder, serve over HTTP (ES modules and import maps do not work from `file://`):

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/sample/client-side-testing/>.

The import map maps `@huggingface/transformers` to its jsDelivr ESM build, so no bundler is needed.
