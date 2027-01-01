# LabGuard AI

**An on-device chemical laboratory safety copilot for chemistry undergraduates and small labs.**

A lab inventory is more than a list of bottles. Storing incompatible reagents together, choosing gloves that do not resist a solvent, or pouring residues into the wrong waste container can turn routine work into an emergency. LabGuard AI brings those checks into one pre-lab workspace and shows the facts behind each warning.

> **Safety disclaimer — educational aid only.** LabGuard AI is not a substitute for the current supplier safety data sheet (SDS), institutional environmental health and safety (EHS) procedures, or instructor review. Use the supplier SDS and official GHS guidance as authoritative references and follow your institution’s requirements. A low score, a completed checklist, or the absence of a warning is not approval to proceed.

## Live demo

[LabGuard AI on GitHub Pages](https://zq051031.github.io/machine-age-2027/) — configured release URL; verify the site after the first successful Pages deployment.

Once the page is loaded, **all five workspaces run entirely offline in the browser**: no API key, login, backend, or paid service. Opening the hosted page for the first time requires a connection. Reloading or reopening the hosted page offline is not guaranteed in the current build; service-worker caching is on the roadmap. External references also require a connection.

## Feature tour

| Workspace | What to try |
| --- | --- |
| **Incompatibility Engine** | The starter inventory shows a critical nitric acid–ethanol storage conflict. Read the mechanism, consequence, segregation plan, and safer alternative. Then select **Prepare a phosphate buffer** to compare a lower-hazard inventory. |
| **Experiment Risk Assessment** | Load **Recrystallization planning**. Change the quantity tier, enter amounts, or toggle heating and supervision. The 0–100 score shows its contributing factors, flags controls and PPE, and builds a checkable pre-lab checklist that resets when the plan changes. |
| **Waste Segregation Advisor** | With the starter inventory selected, see why nitric acid and ethanol must not share a waste container. Review the proposed streams and labels. Halogenated/non-halogenated classification warnings are shown separately from reactive warnings. |
| **Emergency Response Cards** | Inspect the reference cards for hydrofluoric acid or an alkali metal. The cards put first actions first, flag specialized response materials, and list what not to do. |
| **Ask LabGuard On-Device AI** | Try “What gloves for dichloromethane?” or “What is the PEL for benzene?” See the matched chemicals, facts used, and rule steps. Numerical exposure limits are not inferred. |
| **74-chemical reference** | Search by name, formula, CAS number, alias, or category. Add an entry and choose **Inspect profile** for SVG GHS pictograms, hazard classes, PPE, storage, waste, and emergency guidance. Four teaching presets are available. |

A timed walkthrough is in [the demo script](docs/DEMO_SCRIPT.md).

## Architecture and AI implementation

| Layer | Responsibility |
| --- | --- |
| [React workspace](src/components/) | Inventories, preset selection, accessible tabs and dialogs, and editable risk inputs. The same inventory drives compatibility, waste, emergency, and risk views. |
| [Typed knowledge base](src/data/chemicals.ts) | 74 representative chemical records with identities, aliases, GHS classes, reactivity tags, storage and waste groups, PPE guidance, and emergency profiles. |
| [Deterministic engines](src/engine/) | Check named chemical pairs, reactivity-tag matches, and multi-chemical rules; aggregate risk factors and controls; classify waste; assemble emergency cards. |
| [Symbolic question routing](src/engine/nlQuery.ts) | Normalize punctuation and spelling variants, match whole chemical identifiers, identify intent from keywords, then retrieve facts or run the relevant engine. Ambiguous identifiers prompt clarification. |

**On-Device Symbolic Reasoning (No Cloud LLM)** is the AI implementation. It combines a structured knowledge base with explicit rules and an inspectable reasoning trace; it is not a generative model. There is no cloud inference, account, or model key. Free-text experiment notes are for human review; the risk score uses structured quantities and conditions, not a guessed procedure.

## Dataset provenance

The records are a manually curated, representative screening dataset modeled on GHS hazard classes, academic compatibility matrices, and institutional EHS practices for waste and PPE. They are not a complete SDS library or a record-by-record verification of current supplier formulations. Reference sources for terminology and validation include:

- [UNECE Globally Harmonized System (GHS), Rev. 11](https://unece.org/transport/dangerous-goods/ghs-rev11-2025) — classification and pictogram terminology.
- [UC Berkeley EH&S Chemical Storage Guidelines](https://ehs.berkeley.edu/publications/chemical-storage-guidelines) — academic compatibility and segregation guidance.
- [OSHA SDS guidance](https://www.osha.gov/sites/default/files/publications/OSHA3514.pdf) — what SDS sections contain, including handling, PPE, and reactivity.
- [NIOSH Pocket Guide to Chemical Hazards](https://www.cdc.gov/niosh/npg/) — a reference for occupational exposure guidance; values are not embedded in LabGuard.

Numerical exposure limits (**PEL, TLV, IDLH**) are deliberately omitted. Ask LabGuard directs users to the current product **SDS Section 8** and applicable OSHA, ACGIH, or NIOSH guidance instead of inventing a value. Consult the SDS for the actual product, concentration, formulation, and physical form.

## Run locally

Use Node.js 20 and npm, matching the deployment workflow.

```sh
npm install
npm run dev
```

Open the local address printed by Vite. To preview the production bundle locally:

```sh
npm run build
npm run preview
```

## Tests

```sh
npm test
```

**39 Vitest tests across 3 test files** cover dataset integrity, incompatibilities, risk scoring and input validation, waste logic, emergency cards, query matching, and accessible workspace markup. The production build also runs strict TypeScript checking before bundling.

## Deploy to GitHub Pages

1. In the GitHub repository, open **Settings → Pages → Build and deployment**. Set **Source** to **GitHub Actions**. Repository settings access is required.
2. Push to `main`, or open **Actions → Deploy to GitHub Pages → Run workflow** and select `main`.
3. The [Pages workflow](.github/workflows/deploy-pages.yml) runs `npm ci`, `npm test`, and `npm run build`, then deploys the `dist/` artifact. Vite uses relative asset paths so the site works under the repository subpath.
4. After both jobs finish, open the URL reported by the deployment job. Verify the starter conflict, a risk update, and an Ask LabGuard example in a fresh browser session.

## Limitations

- Compatibility rules are conservative screens, not predictions of every possible reaction. The tool does not model concentration-dependent kinetics, pressure relief, exposure levels, or equipment suitability.
- Storage and waste groups are not permission to co-store or co-mingle. For existing mixtures, unknown residues, labeling, and disposal, consult your institutional EHS program.
- PPE fields do not certify glove materials or breakthrough times. Check the current SDS, manufacturer permeation data, and local SOP for the exact task.
- Emergency cards are preparation aids, not a substitute for trained responders and local emergency procedures.
- The heuristic score is not a validated hazard rating. Presets are examples for review, not experiment protocols.
