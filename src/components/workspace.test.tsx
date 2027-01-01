import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { CHEMICALS, GHS_PICTOGRAM_META } from '../data/chemicals';
import { analyzeIncompatibilities } from '../engine/incompatibility';
import type { GhsPictogramCode } from '../types/safety';
import ChemicalModal from './ChemicalModal';
import GhsPictogram from './GhsPictogram';
import IncompatibilityTab from './IncompatibilityTab';
import RiskAssessmentTab from './RiskAssessmentTab';
import WasteAdvisorTab from './WasteAdvisorTab';

describe('workspace markup', () => {
  it('renders one initially active tab and a real conflict for the starter inventory', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html.match(/role="tab"/g)).toHaveLength(5);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(html).toContain('aria-controls="panel-compatibility" aria-selected="true"');
    expect(html).toContain('Nitric acid + Ethanol');
    expect(html).toContain('On-Device Symbolic Reasoning (No Cloud LLM)');
  });

  it('shows guidance instead of results for empty compatibility and waste inputs', () => {
    expect(renderToStaticMarkup(<IncompatibilityTab report={analyzeIncompatibilities([])} />))
      .toContain('Add chemicals in the inventory');
    expect(renderToStaticMarkup(<WasteAdvisorTab chemicals={[]} />))
      .toContain('Container recommendations appear after you add chemicals');
  });

  it('marks missing quantities provisional and reports the new condition factors', () => {
    const water = CHEMICALS.find((chemical) => chemical.id === 'water')!;
    const html = renderToStaticMarkup(<RiskAssessmentTab chemicals={[water]} onChange={() => undefined} input={{
      description: '', quantities: [{ chemicalId: water.id, amount: 0, unit: 'mL' }],
      scale: 'bench', heating: false, pressure: false, openFlame: false,
      inertAtmosphere: true, unattended: true, supervision: 'solo',
    }} />);
    expect(html).toContain('Assessment incomplete');
    expect(html).toContain('Provisional screening score');
    expect(html).toContain('Solo work can delay assistance');
    expect(html).toContain('Inert-gas equipment');
    expect(html).toContain('Unattended operation');
    expect(html).toContain('value="41"');
  });

  it('renders all nine named pictograms and labels the inspection dialog', () => {
    for (const [code, { label }] of Object.entries(GHS_PICTOGRAM_META)) {
      expect(renderToStaticMarkup(<GhsPictogram code={code as GhsPictogramCode} showLabel />))
        .toContain(`role="img" aria-label="${code} — ${label}"`);
    }
    const hf = CHEMICALS.find((chemical) => chemical.id === 'hydrofluoric-acid')!;
    const html = renderToStaticMarkup(<ChemicalModal chemical={hf} onClose={() => undefined} />);
    expect(html).toContain('role="dialog" aria-modal="true" aria-labelledby="chemical-title"');
    expect(html).toContain('Calcium gluconate');
    expect(html).toContain('SDS Section 8');
  });
});
