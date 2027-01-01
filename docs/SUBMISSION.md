# Devpost submission fields

## Project Name

LabGuard AI

## Tagline

Spot incompatible storage, review PPE, and plan waste before lab work begins.

## Description

LabGuard AI is a browser-based chemical laboratory safety copilot for chemistry undergraduates and small labs. A supplier SDS describes one product; LabGuard helps students review hazards across a shared inventory. Select chemicals from 74 reference entries, see incompatibilities with segregation guidance, assess experiment conditions with a transparent risk score, plan separate waste streams, and review hazard-specific emergency response cards. Ask a plain-language question to see the matched chemicals, evidence, and rule steps. Four teaching presets help users get started.

The demo needs no account, API key, or paid service. After loading, all reasoning runs locally in the browser. LabGuard is an educational aid, not a substitute for the current supplier SDS, institutional EHS procedures, or instructor review.

## AI Implementation

LabGuard uses on-device symbolic reasoning, not a hosted LLM. A structured 74-chemical knowledge base describes GHS classes, reactivity tags, aliases, PPE guidance, storage groups, waste streams, and emergency response profiles. Explicit named-pair, tag-based, and multi-chemical rules connect hazards to consequences and segregation guidance. Structured experiment inputs drive an itemized 0–100 screening score and a dynamic pre-lab checklist. The question interface matches names, aliases, CAS numbers, and formulas, routes intents by keywords, and shows its supporting facts and reasoning steps. Ambiguous identities are surfaced. Numerical exposure limits are not stored or invented; the app directs users to SDS Section 8 and applicable authoritative guidance.

## Demo Link

https://zq051031.github.io/machine-age-2027/

*Before pasting: verify that GitHub Pages has deployed and that the link loads and runs the core flows in a fresh browser session.*

## GitHub Repo

https://github.com/ZQ051031/machine-age-2027

## Tech Stack

React 18, TypeScript, Vite, Vitest, CSS and SVG, GitHub Actions, GitHub Pages.

## Team Info

Alan (ZQ051031) — solo

## Challenges

Chemical safety depends on product concentration, physical form, scale, and local rules. The main challenge was identifying serious modeled hazards without overstating the coverage of a small reference dataset. The app distinguishes reactive waste hazards from classification issues, treats missing exposure values explicitly, and does not turn a score or unchecked rule into permission to proceed.

## Accomplishments

- Built five connected, on-device safety workspaces and a searchable 74-chemical reference, with no inference server or credentials.
- Made conflict explanations, risk factors, waste classifications, and query evidence visible rather than returning unexplained recommendations.
- Added keyboard-accessible tabs, a chemical profile dialog, responsive layouts, four presets, and 39 automated tests across three files.

## What's Next

Verify repeat-visit offline caching, cross-check priority records and rules against current supplier SDS and institutional procedures, and add a printable, reviewable pre-lab record. Expand the reference data and support multilingual GHS labels without letting an optional explanation model override safety rules.
