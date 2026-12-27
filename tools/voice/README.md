# Voice

Renders the English audio on the owner's Mac. No account, no cost, nothing is sent anywhere. The site and its checks do not need any of this: only the finished clips are committed.

- `npm install` here, then put the models in `models/` (git-ignored):
  - `kokoro/`: `config.json`, `tokenizer.json`, `tokenizer_config.json`, `onnx/model_fp16.onnx` from `onnx-community/Kokoro-82M-v1.0-ONNX` on Hugging Face (Apache 2.0)
  - `whisper/`: the config files, `onnx/encoder_model_quantized.onnx` and `onnx/decoder_model_merged_quantized.onnx` from `onnx-community/whisper-base.en` (used only to check the clips)
  - `vits-piper-en_US-ljspeech-medium/` from the `tts-models` release of sherpa-onnx (public domain data; only for the comparison page)
- `node samples.mjs` writes `out/samples.html`, the page for choosing a voice.

Not used, on purpose: the Mac's `say` voices (Apple's licence does not allow publishing them) and Piper's LibriTTS voice (tuned from a voice whose data is for research only).
