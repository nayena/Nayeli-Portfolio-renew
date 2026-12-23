---
title: Three agents, one broken part
date: 2026-12-20
summary: How we split a repair problem into three small jobs at the SHPE 2026 hackathon.
project: Repair Triage
---

When a broken unit comes into a repair depot, a technician has a catalog number, a serial and a short description of what went wrong. At the SHPE 2026 hackathon, we built an app that turns those into a starting point: the top three likely causes, the parts to stage and the areas to inspect.

## One job each

Behind the app are three agents on Databricks:

- The first cleans and deduplicates raw repair orders.
- The second learns repair patterns for each product family.
- The third checks how good the predictions really are.

## The honest one

The third agent predicts 2026 repairs using only 2023 to 2025 patterns, then compares its accuracy against a baseline. We also kept post-repair notes out of the inputs, so the answers couldn't leak into the predictions.

We placed second of three teams in the final round, out of 27 finalists. The code is [on GitHub](https://github.com/Manny-UTA/rockwell-hackathon-shpe2026).
