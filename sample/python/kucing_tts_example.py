"""Kucing TTS Python example - Seri voice, ~8 MB ONNX, one CPU thread.

There is no pip package yet: the Python source ships inside each Hugging Face
model repo. This example downloads that repo once, then imports `kucing` from
the cached copy.

Install:
    pip install onnxruntime numpy huggingface_hub soundfile

Run:
    python sample/python/kucing_tts_example.py
"""

import importlib.util
import os
import sys
import types

import soundfile as sf
from huggingface_hub import snapshot_download

REPO = "Suarify/kucing-tts-seri-0.2"
VOICE_CLASS = "Seri"
TEXT = "Assalamualaikum, selamat pagi."
OUT = "kucing-out.wav"

# Downloads once; huggingface_hub caches it locally afterwards.
repo = snapshot_download(REPO, allow_patterns=["kucing/*", "onnx/model_quantized.onnx"])

# Load the model's tts.py directly: some repos' __init__.py exports the wrong
# class name, so a normal `from kucing import Seri` can fail.
pkg_dir = os.path.join(repo, "kucing")
pkg = types.ModuleType("kucing")
pkg.__path__ = [pkg_dir]
sys.modules["kucing"] = pkg
spec = importlib.util.spec_from_file_location("kucing.tts", os.path.join(pkg_dir, "tts.py"))
mod = importlib.util.module_from_spec(spec)
sys.modules["kucing.tts"] = mod
spec.loader.exec_module(mod)

tts = getattr(mod, VOICE_CLASS)(os.path.join(repo, "onnx", "model_quantized.onnx"))
audio = tts(TEXT)  # float32 @ 24 kHz
sf.write(OUT, audio, mod.SAMPLE_RATE)  # 16-bit PCM mono WAV
print(f"{OUT}: {len(audio) / mod.SAMPLE_RATE:.2f} s @ {mod.SAMPLE_RATE} Hz")

# Other voices: change REPO and VOICE_CLASS, e.g.
# REPO = "Suarify/kucing-tts-elena-0.2"; VOICE_CLASS = "Elena"
