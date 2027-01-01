import { useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import ChemicalModal from './components/ChemicalModal';
import EmergencyCardsTab from './components/EmergencyCardsTab';
import IncompatibilityTab from './components/IncompatibilityTab';
import InventoryPanel from './components/InventoryPanel';
import NlQueryTab from './components/NlQueryTab';
import RiskAssessmentTab from './components/RiskAssessmentTab';
import WasteAdvisorTab from './components/WasteAdvisorTab';
import { CHEMICALS } from './data/chemicals';
import { analyzeIncompatibilities } from './engine/incompatibility';
import type { Chemical, ExperimentInput, ExperimentPreset } from './types/safety';
import './styles.css';

const tabs = [
  { id: 'compatibility', label: 'Compatibility' },
  { id: 'risk', label: 'Experiment Risk' },
  { id: 'waste', label: 'Waste Advisor' },
  { id: 'emergency', label: 'Emergency Cards' },
  { id: 'query', label: 'Ask LabGuard' },
] as const;

type TabId = (typeof tabs)[number]['id'];

const starterInput: ExperimentInput = {
  description: 'Illustrative storage review only. The two example bottles are not intended to be mixed.',
  quantities: [
    { chemicalId: 'nitric-acid', amount: 10, unit: 'mL' },
    { chemicalId: 'ethanol', amount: 10, unit: 'mL' },
  ],
  heating: false, pressure: false, openFlame: false, scale: 'microscale',
};

const emptyInput: ExperimentInput = {
  description: '', quantities: [], heating: false, pressure: false, openFlame: false, scale: 'bench',
};

const chemicalIndex = new Map(CHEMICALS.map((chemical) => [chemical.id, chemical]));

export default function App() {
  const [input, setInput] = useState<ExperimentInput>(starterInput);
  const [presetId, setPresetId] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>('compatibility');
  const [inspected, setInspected] = useState<Chemical | null>(null);
  const selected = useMemo(() => input.quantities.flatMap(({ chemicalId }) => {
    const chemical = chemicalIndex.get(chemicalId);
    return chemical ? [chemical] : [];
  }), [input.quantities]);
  const compatibility = useMemo(() => analyzeIncompatibilities(selected), [selected]);

  function changeInventory(id: string, add: boolean) {
    setPresetId(null);
    setInput((previous) => {
      const exists = previous.quantities.some((quantity) => quantity.chemicalId === id);
      if (add ? exists || !chemicalIndex.has(id) : !exists) return previous;
      return { ...previous, quantities: add
        ? [...previous.quantities, { chemicalId: id, amount: 0, unit: 'mL' }]
        : previous.quantities.filter((quantity) => quantity.chemicalId !== id) };
    });
  }

  function loadPreset(preset: ExperimentPreset) {
    setInput(preset.input);
    setPresetId(preset.id);
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1;
    const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length
      : event.key === 'ArrowLeft' ? (index + last) % tabs.length
        : event.key === 'Home' ? 0 : event.key === 'End' ? last : null;
    if (next === null) return;
    event.preventDefault();
    setTab(tabs[next].id);
    document.getElementById(`tab-${tabs[next].id}`)?.focus();
  }

  return (
    <>
      <a className="skip-link" href="#workspace">Skip to analysis workspace</a>
      <header className="hero">
        <div className="shell">
          <div className="hero-top">
            <div className="brand"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 34 9v10c0 8-5 14-14 18C11 33 6 27 6 19V9z" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M17 12h6m-5 0v7l-4 7h12l-4-7v-7m-6 10h8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"/></svg> LABGUARD / SAFETY DESK</div>
            <span className="status-pill"><span aria-hidden="true" /> On-device · No account</span>
          </div>
          <div className="hero-content">
            <p className="hero-kicker">TEACHING LAB SAFETY WORKSPACE</p>
            <h1>LabGuard AI</h1>
            <p>Chemical laboratory safety copilot for students and small labs.</p>
          </div>
          <aside className="safety-banner" aria-label="Safety disclaimer">
            <span className="banner-icon" aria-hidden="true">!</span>
            <div><strong>Educational aid only.</strong> Not a substitute for safety data sheets (SDS) or institutional environmental health and safety (EHS) procedures. Use the current product SDS and <a href="https://unece.org/transport/dangerous-goods/ghs-rev11-2025">official GHS guidance</a> as authoritative sources; follow local EHS requirements.</div>
          </aside>
        </div>
      </header>
      <div className="shell workspace-layout">
        <InventoryPanel selected={selected} activePreset={presetId} onAdd={(id) => changeInventory(id, true)}
          onRemove={(id) => changeInventory(id, false)} onClear={() => { setInput(emptyInput); setPresetId(null); }}
          onPreset={loadPreset} onInspect={setInspected} />
        <main id="workspace" className="workspace" tabIndex={-1}>
          <div className="workspace-header">
            <div className="eyebrow"><span className="step-id">02</span> Safety analysis</div>
            <div className="split-heading"><h2>Analysis workspace</h2><span className="engine-tag"><span aria-hidden="true">●</span> Local rule engine</span></div>
          </div>
          <div className="tabs" role="tablist" aria-label="Safety analysis tools">
            {tabs.map(({ id, label }, index) => (
              <button type="button" key={id} id={`tab-${id}`} role="tab" aria-controls={`panel-${id}`}
                aria-selected={tab === id} tabIndex={tab === id ? 0 : -1}
                onClick={() => setTab(id)} onKeyDown={(event) => navigateTabs(event, index)}>{label}</button>
            ))}
          </div>
          {tabs.map(({ id }) => (
            <section key={id} className="tab-panel" id={`panel-${id}`} role="tabpanel"
              aria-labelledby={`tab-${id}`} tabIndex={0} hidden={tab !== id}>
              {id === 'compatibility' && <IncompatibilityTab report={compatibility} />}
              {id === 'risk' && <RiskAssessmentTab input={input} chemicals={selected} onChange={(next) => { setInput(next); setPresetId(null); }} />}
              {id === 'waste' && <WasteAdvisorTab chemicals={selected} />}
              {id === 'emergency' && <EmergencyCardsTab chemicals={selected} />}
              {id === 'query' && <NlQueryTab onInspect={setInspected} />}
            </section>
          ))}
        </main>
      </div>
      <footer className="shell footer"><span>LABGUARD AI</span><p>On-device rules · Reference data, not approval to proceed</p></footer>
      {inspected && <ChemicalModal chemical={inspected} onClose={() => setInspected(null)} />}
    </>
  );
}
