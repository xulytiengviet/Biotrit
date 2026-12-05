# Hardware acceptance — not yet HIL verified
1. Run JS, Rust, C/JS wire tests and ESP-IDF build. Keep exact firmware revision/configuration.
2. Bench only: compare known generator input and raw ADC, measure gain, clipping, anti-alias, jitter p50/p95/p99, packet loss and effective rate. Record power and RAM.
3. BioGAP: verify packet capture against BioGUI, endian, gain, rate, channel order, multiplex settings; validate counter/timestamp wrap, board identity and sync pulse.
4. SilentWear: confirm original HDF keys/units, channel mapping, rate and label timeline; reproduce baseline separately. Do not call imported data GOLD.
5. Human use requires independent electrical safety review, appropriate isolated acquisition, consent and ethics approval. No direct electrodes on ESP32. No clinical or safety-critical use.
6. Multi-device fusion requires clock offset/drift measurement, explicit resampling/anti-aliasing and independent validation; not provided in v0.2.
