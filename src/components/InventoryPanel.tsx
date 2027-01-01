import { useState } from 'react';
import { CHEMICALS, EXPERIMENT_PRESETS } from '../data/chemicals';
import type { Chemical, ExperimentPreset } from '../types/safety';

type Props = {
  selected: Chemical[];
  activePreset: string | null;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onPreset: (preset: ExperimentPreset) => void;
  onInspect: (chemical: Chemical) => void;
};

function normalizeSearch(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/[‐‑‒–—−-]/g, '-').trim();
}

export default function InventoryPanel({ selected, activePreset, onAdd, onRemove, onClear, onPreset, onInspect }: Props) {
  const [search, setSearch] = useState('');
  const [choice, setChoice] = useState('');
  const term = normalizeSearch(search);
  const results = CHEMICALS.filter((chemical) =>
    [chemical.name, chemical.formula, chemical.cas, chemical.category, ...chemical.aliases]
      .some((field) => normalizeSearch(field).includes(term)),
  );
  const available = results.filter((chemical) => !selected.some((entry) => entry.id === chemical.id));
  const current = available.some((chemical) => chemical.id === choice) ? choice : available[0]?.id ?? '';

  return (
    <aside className="sidebar" aria-labelledby="inventory-heading">
      <div className="eyebrow"><span className="step-id">01</span> Experiment setup</div>
      <div className="split-heading">
        <h2 id="inventory-heading">Inventory</h2>
        <span className="count-chip" aria-live="polite">{selected.length} selected</span>
      </div>
      <p className="muted sidebar-intro">Choose the chemicals you plan to handle, store, or dispose of.</p>
      <form className="picker" onSubmit={(event) => {
        event.preventDefault();
        if (current) { onAdd(current); setChoice(''); setSearch(''); }
      }}>
        <label htmlFor="chemical-search">Search chemical library</label>
        <input id="chemical-search" type="search" value={search} onChange={(event) => {
          setSearch(event.target.value);
          setChoice('');
        }} placeholder="Name, formula, CAS…" />
        <label className="sr-only" htmlFor="chemical-picker">Matching chemicals</label>
        <div className="picker-row">
          <select id="chemical-picker" value={current} onChange={(event) => setChoice(event.target.value)} disabled={!available.length}>
            {!available.length && <option value="">No available matches</option>}
            {available.map((chemical) => <option key={chemical.id} value={chemical.id}>{chemical.name} · {chemical.formula}</option>)}
          </select>
          <button className="button primary" type="submit" disabled={!current}>+ Add</button>
        </div>
        <p className="field-note" role="status">{search.trim()
          ? `${results.length} matching · ${available.length} available to add`
          : `${CHEMICALS.length} reference chemicals · search or choose from the list`}</p>
      </form>

      <div className="sidebar-section">
        <div className="split-heading">
          <h3>Selected chemicals</h3>
          <button className="text-button" type="button" disabled={!selected.length} onClick={onClear}>Clear All</button>
        </div>
        {selected.length ? (
          <ul className="inventory-list">{selected.map((chemical) => (
            <li className="inventory-item" key={chemical.id}>
              <div className="inventory-item-heading">
                <strong>{chemical.name}</strong>
                <button className="icon-button" type="button" aria-label={`Remove ${chemical.name}`} onClick={() => onRemove(chemical.id)}>×</button>
              </div>
              <div className="inventory-meta">
                <span className="formula">{chemical.formula}</span>
                <span className={`badge ${chemical.signalWord.toLowerCase().replace(' ', '-')}`}>{chemical.signalWord}</span>
              </div>
              <button className="text-button" type="button" aria-label={`Inspect ${chemical.name}`} onClick={() => onInspect(chemical)}>Inspect profile <span aria-hidden="true">↗</span></button>
            </li>
          ))}</ul>
        ) : <p className="empty-small">Inventory is empty. Add a chemical or load a preset below.</p>}
      </div>

      <div className="sidebar-section">
        <h3>Quick-start presets</h3>
        <p className="field-note">A preset replaces the current inventory.</p>
        <div className="preset-list">{EXPERIMENT_PRESETS.map((preset) => (
          <button type="button" className="preset-button" key={preset.id} aria-pressed={activePreset === preset.id}
            onClick={() => { onPreset(preset); setChoice(''); setSearch(''); }}>
            <span>{preset.name}</span><span aria-hidden="true">{activePreset === preset.id ? '✓' : '↗'}</span>
          </button>
        ))}</div>
      </div>
    </aside>
  );
}
