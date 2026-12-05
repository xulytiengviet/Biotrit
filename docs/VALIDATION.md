# Release gates
Research preview: deterministic software assertions and synthetic timing only.
Before alpha: reproduce SilentWear baseline, approve collection protocol, validate hardware ADC/clock/anti-alias and consent.
Before beta: group split by subject, session and duplicate recording; compare same subjects and compute budgets for CQN vs CVNSS4.0 and FP32 vs INT8 vs W1.58A8. Report CER/WER, tone error rate, macro-F1, abstention coverage/error, rest false alarms, p50/p95 latency, peak RAM and energy. Include voiced/whisper/silent modes separately and dialect.
Before stable: independent corpus, per-subject confidence intervals, hardware measurement, security and licensing review, reproducibility. Proposed targets not achieved: personal commands F1 >=95%, unseen subjects >=85%, tone accuracy >=90%, quantized F1 drop <=2 percentage points. No claims until measured.
