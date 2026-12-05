# BioTrit — CVNSS4.0 Native Bio-Signal Core v0.2.0
Nền tảng nghiên cứu xử lý tín hiệu sinh học → DSP → trit → ngữ âm tiếng Việt. Research preview; chưa có dữ liệu GOLD, mô hình huấn luyện hoặc kiểm chứng thiết bị/người thật.

## Quickstart
Node.js 22+, không dependency runtime:
```sh
npm test
npm run demo
npm run bench
npm run validate -- /path/to/manifest.jsonl
```
Rust reference: `cargo test --manifest-path native/Cargo.toml --offline`.
Browser: chạy HTTP server tại root rồi mở `studio/index.html`. Không gửi dữ liệu lên cloud.

## Architecture
Sensor/AFE/ADC (external) → synchronized samples → causal DSP → windows → features → training-only calibration → FP32/INT8/trit paths → encoder backend → CTC → candidate abstention → CVNSS4.0 codec (external) → text/TTS.
- JS reference: ring buffer, causal one-pole filters, signal quality, calibration, 5-trit packing, Base27 numeric index, W1.58A8 reference dot, CTC greedy and abstention.
- Native Rust: portable reference kernel; no claim of SIMD/ESP32/GAP9 speed.
- Data: schema and validator only; no personal data or fabricated GOLD. Synthetic examples are not speech.
- External codec: do not redistribute proprietary converter; no guessed character table. Pin codec and G2P versions; retain ambiguity and original text.
- TriNet/BitNet integration is an interface contract, not compatible checkpoint or trained model.
- Research only. Not a clinical device. Use isolated acquisition and approved consent before collecting human signals.

[Architecture](docs/ARCHITECTURE.md) · [Dataset](datasets/README.md) · [Benchmark gates](docs/VALIDATION.md) · [Integration](docs/INTEGRATION.md)

## Streaming API
Use `BioTritPipeline` from `src/pipeline.mjs` to run causal filtering, aligned windows, quality gate and calibrated FP/INT8/trit paths. It returns `no_model` unless an explicit version-matched backend is supplied. See [Model contract](docs/MODEL_CONTRACT.md).

## Hardware integration v0.2
BioGAP EXG packet adapter; SilentWear HDF replay export; ESP32-S3 bench firmware and BT2 CRC32 serial protocol; explicit clock/sequence gap handling. `npm run hardware` runs synthetic transport/DSP integration. See [adapters](adapters/README.md), [protocol](docs/HARDWARE_PROTOCOL.md), [firmware](firmware/esp32s3/README.md), [acceptance](docs/HARDWARE_ACCEPTANCE.md). No physical hardware verified, no GOLD, no direct BLE connection.

[Hardware quickstart](docs/HARDWARE_QUICKSTART.md) · Generic sEMG ingress: `src/semg.mjs`.
