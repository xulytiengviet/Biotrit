# Integration contracts
Pin commit + license + digest before adding dependencies. No upstream code copied.
- Rhythm: https://github.com/xulytiengviet/Rhythm — acquisition/experimental signal adapter.
- SilentWear/BioGAP: https://github.com/pulp-bio/SilentWear and https://github.com/pulp-bio/BioGAP — acquisition and baseline; not built here.
- AusculPatch: https://github.com/bach-dt/2026_AusculPatch — reference DSP, verify reuse rights.
- TriNet: https://github.com/xulytiengviet/TriNet — currently documents BitNet; require adapter and compatible model metadata before integration.
- trit-engine: https://github.com/xulytiengviet/trit-engine — currently documents Orbiq; not assumed to be a generic ternary library.
- B27-G2P: https://github.com/xulytiengviet/B27-G2P — phoneme(code) may return missing; preserve unknown and ambiguity. B27 compression is not the Base27 symbol table.
- microsoft/BitNet: https://github.com/microsoft/BitNet — W1.58A8 concept; custom encoder requires export/architecture verification.
- Student/Bila-TTS: downstream contextual ranking and synthesis, never authoritative correction of uncertain sensor evidence.

Adapter ABI v1: input {sampleIndex, rateHz, channelIds, samples, units, clockId}; align/resample before core. Backend input {features, shape, featureVersion, scalerId}; output {logits, vocabId, candidates}. Codec contract {version, sha256, encode(text), decode(code), inspect(code)}; require explicit permissions and ambiguity policy. These are integration specifications, not shipped vendor adapters.
