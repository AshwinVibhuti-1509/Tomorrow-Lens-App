# Tomorrow Lens

> See tomorrow before choosing today.

## Gadget Overview

Tomorrow Lens is a futuristic decision-exploration gadget
inspired by Doraemon's 4D Pocket. It allows people to
explore possible futures before making important decisions.

## Problem

People often make important decisions without understanding
their potential long-term consequences, risks or alternatives.

## Solution

Tomorrow Lens transforms decisions into interactive branching
timelines, allowing users to compare possible outcomes through
transparent, adjustable scenario simulations.

## Planned Key Features

- Interactive branching future timelines
- Side-by-side scenario comparison
- Adjustable decision variables
- Risk and uncertainty visualization
- Dynamic outcome simulation
- Responsive futuristic interface

## Inventor

Ashwin R Vibhuti

## Development Status

Mission 01 - Initial gadget blueprint.

## Gadget Upgrade: Ripple Effect Engine

Explore how one decision can produce interconnected
short-term and long-term consequences.

Every simulated outcome will disclose its assumptions
and uncertainty rather than claim to predict the future.

Users can adjust parameters and compare alternative paths
without changing their original scenario.

## Mission 02 — Interactive Simulator (Implemented)

### Live Features Implemented

- **Decision Laboratory & Simulator:** Three built-in preset scenarios (*Exam Strategy*, *Skill Growth*, and *Project Timing*), editable decision title and alternative labels, four adjustable parameters (*Effort*, *Consistency*, *Uncertainty*, *Available Time* on a 0–100 scale), graceful empty/invalid input handling, and manual **Explore Futures** recalculation.
- **Interactive Branching Timeline:** SVG branching timeline comparing Path A and Path B from a shared decision origin across **Short-Term**, **Medium-Term**, and **Long-Term** nodes, uncertainty halo bands responsive to the Uncertainty slider, and an interactive node inspector detailing contributing factors and score ranges.
- **Side-by-Side Outcome Comparison:** Comparative 0–100 gauges and deltas (`A − B`) for **Preparedness**, **Opportunity**, **Time Pressure** (lower is calmer), and **Sustainability**, plus composite balance scores labeled as illustrative model outputs.
- **Ripple Effect Engine:** Interactive causal diagram connecting **Effort**, **Consistency**, and **Available Time** to outcome drivers and time horizons using live deterministic `+10`/`−10` probe deltas.
- **Local Scenario Management:** Save, name, reload, delete, and reset scenarios in browser `localStorage` with schema validation and corrupted-storage recovery.
- **Centralized Theme Tokens:** All colors, typography, spacing, borders, shadows, and motion live in `src/styles/tokens.css`.

### Model Assumptions & Disclaimer

Scores are produced deterministically in the browser on a bounded **0–100** illustrative scale with an uncertainty spread band bounded to **±4 to ±28**. Tomorrow Lens is a transparent scenario simulator for exploring tradeoffs — it is **not** a scientifically validated prediction engine.

### Run Locally

```bash
# Install dependencies (on Windows PowerShell, use npm.cmd if script execution is blocked)
npm.cmd install

# Start the development server
npm.cmd run dev

# Build for production
npm.cmd run build

# Preview the production build
npm.cmd run preview
```
