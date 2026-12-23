---
title: When cleaning up audio makes it worse
date: 2026-12-21
summary: Our first speech model hurt recordings that were already clean. Changing what it learned from fixed it.
project: Speech Denoising
---

This fall I worked with a team of five on a model that removes background noise from speech. Typing, doors, a copy machine: the sounds that make a call hard to follow.

The model turns audio into a spectrogram, predicts which parts are speech and which are noise, and rebuilds a cleaner recording.

## Version one was too eager

Our first version removed too much. At low noise levels it hurt audio that was already clean, so the "improved" recording scored worse than the original.

## Changing the target

What fixed it was training the model directly against an Ideal Ratio Mask, which describes how much of each part of the sound to keep. Speech quality (PESQ) rose from 2.08 to 2.29, and it improved at every noise level.

## Testing it fairly

We split the data by speaker, so the model was tested on a voice it had never heard. We also fixed the random seed so anyone can reproduce the results exactly.

The [final presentation](/speech-denoise-presentation.pdf) has the charts and the before-and-after spectrograms.
