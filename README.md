# Conflux

A minimal 35 × 35 strategy game with permanent connected-component capture.

## Run
Open `index.html` locally. No dependencies or build step.

## Rules
- Blue plays circles; red plays X marks.
- Five or more uncaptured marks in a row horizontally, vertically or diagonally trigger capture.
- The entire eight-directionally connected component of occupied, uncaptured cells is captured, regardless of original mark color.
- Captured cells are permanent, owned and blocked.
- Includes a simple local heuristic bot and local two-player mode.
- Territory totals are shown; no win threshold is enforced.

## Hosting
Cloudflare Worker entrypoint: `worker.js`.
