# Edit federation map

Interference between merged rank-one knowledge edits in language models: code, measurements and
an interactive map.

**[Map](https://peterponyu.github.io/edit-federation-map/)** ·
**[Source](https://github.com/PeterPonyu/edit-federation-map)** ·
**[Numerical archive](https://doi.org/10.5281/zenodo.21405273)**

## Summary

Merged rank-one knowledge edits interfere non-monotonically. Aligned merge cross-talk changes
sign: high-gain layers damage member-target logits, while low-gain layers raise them, before a
crossover whose location varies by architecture.

Perturbation gain ranks the layers by regime, and within a regime a closed-form key-cosine
discriminant tracks the size of the cross-term. Both quantities follow from the closed form of
the editor, without a learned probe or a held-out fit.

## Measurements

- **22 ROME cells** across 7 architecture families spanning 1B to 20B, and **65,868 merge
  observations**.
- Ordering **Spearman(gain, constructive fraction) = −0.82** (preregistered bound ≤ −0.7); family-clustered 95% CI **[−0.88, −0.51]**.
- Gain cut at **8**, splitting the map into **13 high-gain** and **9 low-gain** cells.
- Constructive merges dominate the low-gain regime: Qwen2.5-14B reaches a constructive
  fraction of **81–88%**.
- Constructive cross-talk survives matching on solo installation and residual magnitude at
  Mistral-Nemo-12B, and reappears at a **held-out Llama-2-13B cell** outside the 22 cells.
- Group sizes with informative geometry: **g ≤ 5** at the reference cell, and larger at six
  further qualifying cells.
- Geometry-ordered selection at a 25% budget avoids **+0.647** member-target logits of drop
  versus random under fixed composition.
- A **prospective group-formation test** at Llama-3.2-1B L12 supports the primary geometry
  comparisons in all three seeds.

Figures and the 22-cell table: <https://peterponyu.github.io/edit-federation-map/measurements/>

## Reproduction

The GitHub tree and the Zenodo archive carry the experiment code, the edit vectors, the
per-cell operating curves, and the R figure pipeline.

From the archive root, make the result arrays visible to the analysis tree, then rebuild the
operating map, the signed reanalysis, cross-term alignment, matched-dose span, the gain
screen, the gain holdout, and the admission-benefit tables. The plots rebuild from the R
figure pipeline. All of these steps run on a CPU, without model weights.

Model checkpoints and the CounterFact and zsRE fact files are available from their original
sources.

## Interpretation

The two regimes are established on these 22 cells, and the group size with informative geometry
is specific to each cell. Gain ranks the layers by regime. The admission benefit is a
member-target quantity under fixed composition; the prospective run supports the primary
geometry comparisons, and its comparison at matched utility is mixed.

## Archive and license

Concept DOI (v1.0.0, 2026-07-17): <https://doi.org/10.5281/zenodo.21405273>

- Code: MIT
- Result arrays: CC BY 4.0
