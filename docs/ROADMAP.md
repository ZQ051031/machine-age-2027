# LabGuard AI roadmap

**Competition cutoff:** March 31, 2027 at 5:00 p.m. EDT (April 1 at 05:00 Asia/Shanghai). Aim to freeze the submission build, video, and copy by March 29. Dates below are targets, not completion claims.

| Priority | Target | Work | Done when |
| --- | --- | --- | --- |
| **P0 — Validate and publish** | As soon as possible | Enable GitHub Pages, smoke-test the deployed flows from a clean checkout, and review high-consequence records and rules against current supplier SDS and institutional EHS guidance. Document assumptions about form and concentration. | The Pages link opens in a fresh browser, all core demos work, and verified source references are distinguishable from representative records. |
| **P0 — Offline repeat visits** | Before March 12 | Add a scoped, versioned PWA service worker that precaches the built app shell and assets without external calls. Explain the initial online load, cached version, and update behavior. | All five workspaces work after an offline reload following a completed online visit. A new build updates without serving mixed versions. |
| **P1 — Pre-lab sign-off and SOP export** | Before March 19 | Add a printable sheet with inventory, conditions, conflicts, controls, checklist, SDS references, and blank reviewer sign-off. Allow institution-specific SOP references without claiming approval. | The output prints cleanly and clearly distinguishes a student review from institutional authorization. |
| **P1 — Dataset and SDS review tooling** | Before March 26 | Build a source-linked review pipeline and prototype local SDS PDF parsing for selected sections. Flag OCR failures, missing sections, and concentration mismatches for human review. Expand toward 150+ reagents only when added records have reviewable provenance and tests. | Imports never overwrite reviewed facts automatically. Each new entry records identity, form, source and review status; priority incompatibility rules gain regression examples. |
| **P2 — Multilingual presentation** | Time permitting before March 29 | Start with bilingual navigation and GHS labels from official terminology. Keep chemical identifiers unchanged and flag untranslated text. | A reviewer verifies hazard terminology and spacing in both languages; switching languages does not change the reasoning results. |
| **P3 — Optional grounded explanations** | Stretch; defer if it threatens release | Explore an opt-in local or bring-your-own-key cloud explanation layer over the engine’s structured facts. Keep the no-key path as the default; require explicit consent before sending any inventory or text to a cloud model. | The layer can only rephrase cited output, cannot override rules, and falls back to the same deterministic answer on error or missing credentials. |

## Release checklist

- Run the test suite and production build from a clean checkout.
- Check the published demo on desktop and mobile, including keyboard access, critical warnings, and unknown exposure limits.
- Verify the repo, demo URL, and video links. Re-record any segment that no longer matches the release.
- Confirm the safety disclaimer remains prominent and the submission does not imply SDS/EHS certification or a cloud LLM.
