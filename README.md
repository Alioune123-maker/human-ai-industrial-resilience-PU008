# PU008 – Human–AI collaboration for industrial resilience

**Expertise project – ENSAM Meknès, Industrial Engineering & Operational Excellence (2026)**
Author: Alioune Yargue

▶️ **Live simulator:** https://alioune123-maker.github.io/human-ai-industrial-resilience-PU008/
(interface in French)

---

## Question

When a critical pump (**PU008**) starts to degrade, how much does predictive maintenance, and **explainable** predictive maintenance in particular, improve the plant's resilience?

The simulator compares three strategies:

| Strategy | When diagnosis starts | Diagnosis |
|---|---|---|
| **S1 – Classical** | after the failure | classical |
| **S2 – Predictive** | at the predictive alert | without explanation (slower, less accurate) |
| **S3 – Explainable predictive** | at the predictive alert | with SHAP explanations (faster, more accurate) |

> All parameter values are **hypothetical** values from the project brief. No real plant data is used.

## Model

- **Discrete-event simulation** with two state machines:
  - Pump: Normal → Degraded → Failed → Waiting for spare part → Repair → Normal
  - Spare part (bearing): Unavailable → Ordered → Available
- **Wrong diagnosis:** the wrong spare part is ordered. The error is only discovered when that part arrives while the pump is down. A classical re-diagnosis and a new order follow.
- **Indicators**
  - Anticipation `A` = time between the alert and the failure (0 for S1)
  - Logistic margin `M = A − D − L` (diagnosis time `D`, delivery time `L`)
  - Recovery time `T = max(0, D + L − A) + T_r` (repair time `T_r`, `L = 0` if the part is in stock)
  - Resilience `R = 1 − min(T, H) / H` over a horizon `H`
  - Lost production `= q_nom × 24 × min(T, H)`
- **Monte Carlo:** triangular distributions (min, mode, max) for all durations, random diagnosis errors, and **common random numbers** (the same failure, delivery and repair draws for S1, S2 and S3 in each run). 95 % confidence intervals use `± 1.96 · s / √N`.
- **Sensitivity analysis:** heat map of the gain `ΔR = R(S3) − R(S2)` by diagnosis accuracy and diagnosis duration, plus one-parameter sweeps.
- **Assistant tab:** answers questions about the results. When an AI model is available, it can also change parameters and run new tests. Otherwise it gives answers computed from the current parameters.

## Results with the default (hypothetical) values

**Deterministic scenario** (all durations at their most likely value):

| | Recovery time | Resilience R | Lost production |
|---|---|---|---|
| S1 – Classical | 13 days | 56.7 % | 31,200 t |
| S2 – Predictive | 3 days | 90.0 % | 7,200 t |
| S3 – Explainable predictive | 1 day | 96.7 % | 2,400 t |

With a **wrong diagnosis**, recovery takes 25, 15 and 13 days.

**Monte Carlo** (N = 1,000, seed 2026):

| | Mean resilience R (95 % CI) | Mean recovery time | Correct diagnoses |
|---|---|---|---|
| S1 | 40.8 % ± 1.2 | 18.0 days | 80 % |
| S2 | 63.4 % ± 1.6 | 11.0 days | 60 % |
| S3 | 88.2 % ± 1.0 | 3.5 days | 89 % |

- S3 vs. S2: **+24.8 points** of resilience (95 % CI 23.4 to 26.2). S3 is never worse than S2.
- S2 vs. S1: +22.7 points on average, **but S2 is worse than S1 in 18 % of runs**, mostly because of wrong diagnoses. An inaccurate prediction can cost more than it saves.

**Takeaway:** in this model, the value of AI comes from the **speed and accuracy of the human diagnosis it supports**, not from the alert alone. Explanations (SHAP) help because they shorten diagnosis and reduce wrong spare-part orders.

## How to use

- **Online:** open the live link above.
- **Locally:** download `index.html` and open it in a browser. No installation is needed.

Tabs: *Scénario déterministe* (timeline, resilience curves, hand calculation, event log), *Monte-Carlo*, *Sensibilité*, *Assistant*.

## Verification

`tests/check_engine.cjs` checks the simulation engine with Node.js:

```
node tests/check_engine.cjs
```

It checks that:
- the deterministic results match the expected values (13 / 3 / 1 days);
- the event-driven engine gives the same recovery time as the closed-form formula on 1,000 random draws;
- Monte Carlo results are reproducible with a fixed seed.

## Limitations

- Hypothetical parameters. The model needs calibration with real maintenance data.
- A single pump and a single spare part, with one failure per run.
- The benefit of SHAP is modelled through two parameters (diagnosis duration and accuracy). It is not measured on real technicians.
