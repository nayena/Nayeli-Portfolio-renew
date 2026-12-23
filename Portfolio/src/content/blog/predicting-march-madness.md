---
title: Teaching a model to fill out a bracket
date: 2026-12-22
summary: What 1,070 tournament games taught Daniel and me about momentum, free throws and not trusting a model too much.
project: March Madness
---

For the 2026 Brandeis Datathon, Daniel and I picked a question that sounds simple: can data predict tournament chaos?

We pulled together 1,070 NCAA tournament games from 2008 to 2025 and looked for what separates a deep run from an early exit.

## Don't let the model peek

The easiest way to get a great score is to cheat by accident. If a stat already includes the tournament, the model has seen the answers. So we used only pre-tournament numbers, and we validated season by season so it never trained on future games.

## Four opinions are better than one

From the data we built 48 features comparing each pair of teams. Then we blended four models:

- LightGBM
- CatBoost
- logistic regression
- a simple baseline that only knows the seeds

The last two are there to keep the predictions from getting overconfident. We also calibrated the probabilities, so a 70% pick really wins about 70% of the time.

## What surprised us

The strongest predictors weren't what fans expect. Late-season momentum, free throw percentage and assist rate mattered most.

The final model scored a 0.188 Brier score across 17 seasons of backtesting, and picked Duke to win the 2026 title over Arizona. We took 2nd place in the Brandeis Business School among graduate students.

The code is [on GitHub](https://github.com/nayena/Datathon-MarchMadnessPredictor).
