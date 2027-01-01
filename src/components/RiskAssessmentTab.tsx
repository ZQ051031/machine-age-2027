import { useMemo, useState } from 'react';
import { assessExperimentRisk } from '../engine/riskAssessment';
import type { Chemical, ChemicalQuantity, ExperimentInput } from '../types/safety';

const tiers = [
  { value: 'micro', label: 'Micro', scale: 'microscale' },
  { value: 'bench', label: 'Bench', scale: 'bench' },
  { value: 'large', label: 'Large', scale: 'larger-scale' },
] as const;

const conditions = [
  ['heating', 'Heating'],
  ['pressure', 'Pressure / sealed system'],
  ['openFlame', 'Open flame'],
  ['inertAtmosphere', 'Inert atmosphere'],
  ['unattended', 'Unattended'],
] as const;

const units = ['mg', 'g', 'kg', 'mL', 'L'] as const;

function Checklist({ items }: { items: string[] }) {
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  return (
    <section>
      <div className="section-heading"><h4>Pre-lab safety checklist</h4>
        <span className="count-chip" role="status">{checked.size} of {items.length} checked</span></div>
      <ul className="checklist">{items.map((item) => (
        <li key={item}><label><input type="checkbox" checked={checked.has(item)} onChange={(event) => {
          const enabled = event.target.checked;
          setChecked((previous) => {
            const next = new Set(previous);
            if (enabled) next.add(item); else next.delete(item);
            return next;
          });
        }} /><span>{item}</span></label></li>
      ))}</ul>
      <p className="field-note">Checking an item records your review, not clearance to proceed. Changes to the plan reset these checks.</p>
    </section>
  );
}

export default function RiskAssessmentTab({ input, chemicals, onChange }: {
  input: ExperimentInput;
  chemicals: Chemical[];
  onChange: (input: ExperimentInput) => void;
}) {
  const result = useMemo(() => assessExperimentRisk(input, chemicals), [input, chemicals]);
  const controls = result.requiredControls;
  const selectedTier = tiers.find((tier) => tier.scale === input.scale)?.value ?? 'bench';
  const selection = new Map(chemicals.map((chemical) => [chemical.id, chemical]));
  const controlItems = [
    ['Fume hood', [controls.fumeHood ? 'Flagged — verify a suitable hood or approved enclosure.' : 'Not flagged by this screen; review SDS and SOP.']],
    ['Blast shield', [controls.blastShield ? 'Flagged — obtain formal review of shielding and rated equipment.' : 'Not flagged by this screen; confirm local procedure.']],
    ['Gloves', controls.gloves],
    ['Eye protection', controls.eye],
    ['Body protection', controls.body],
    ['Respiratory', controls.respiratory],
    ['Supervision', [controls.supervision ? 'Instructor or supervisor review required by this screen.' : 'Follow local instructor and working-alone policy.']],
  ] as const;

  function changeQuantity(id: string, update: Partial<Pick<ChemicalQuantity, 'amount' | 'unit'>>) {
    onChange({
      ...input,
      quantities: input.quantities.map((row) => row.chemicalId === id ? { ...row, ...update } : row),
    });
  }

  return (
    <>
      <div className="panel-intro"><div><p className="eyebrow accent">02 / Risk</p><h3>Experiment risk assessment</h3>
        <p className="muted">Describe your plan and set the conditions to see which factors drive the screening score.</p></div></div>
      <div className="risk-settings">
        <div className="risk-setting-grid">
          <div>
            <label htmlFor="quantity-tier">Quantity tier</label>
            <select id="quantity-tier" value={selectedTier} onChange={(event) => {
              const next = tiers.find((tier) => tier.value === event.target.value);
              if (next) onChange({ ...input, scale: next.scale });
            }}>{tiers.map((tier) => <option key={tier.value} value={tier.value}>{tier.label}</option>)}</select>
          </div>
          <div>
            <label htmlFor="supervision-level">Supervision level</label>
            <select id="supervision-level" value={input.supervision ?? ''} onChange={(event) => {
              const value = event.target.value;
              onChange({ ...input, supervision: value === 'solo' || value === 'peer' || value === 'instructor' ? value : undefined });
            }}>
              <option value="">Not specified</option><option value="solo">Solo</option><option value="peer">Peer present</option><option value="instructor">Instructor present</option>
            </select>
          </div>
        </div>
        <fieldset className="condition-set">
          <legend>Experiment conditions</legend>
          <div className="conditions">{conditions.map(([field, label]) => (
            <label key={field}><input type="checkbox" name={field} checked={Boolean(input[field])}
              onChange={(event) => onChange({ ...input, [field]: event.target.checked })} /> {label}</label>
          ))}</div>
        </fieldset>
        <label htmlFor="experiment-description">Procedure notes <span className="muted">(optional)</span></label>
        <textarea id="experiment-description" rows={2} value={input.description} maxLength={1000} placeholder="Briefly describe what you intend to do."
          onChange={(event) => onChange({ ...input, description: event.target.value })} />
        <p className="field-note">Notes are for review; the engine scores the structured inputs.</p>
        {input.quantities.length > 0 && (
          <fieldset className="condition-set quantity-set">
            <legend>Chemical quantities</legend>
            {input.quantities.map(({ chemicalId, amount, unit }) => {
              const name = selection.get(chemicalId)?.name ?? chemicalId;
              return (
                <div className="quantity-row" key={chemicalId}>
                  <span>{name}</span>
                  <label className="sr-only" htmlFor={`amount-${chemicalId}`}>Amount for {name}</label>
                  <input id={`amount-${chemicalId}`} type="number" min="0" step="any" inputMode="decimal" value={amount === 0 ? '' : amount}
                    placeholder="Amount" onChange={(event) => changeQuantity(chemicalId, { amount: Number(event.target.value) })} />
                  <label className="sr-only" htmlFor={`unit-${chemicalId}`}>Unit for {name}</label>
                  <select id={`unit-${chemicalId}`} value={unit}
                    onChange={(event) => changeQuantity(chemicalId, { unit: event.target.value as ChemicalQuantity['unit'] })}>
                    {units.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </div>
              );
            })}
          </fieldset>
        )}
      </div>
      {result.validationErrors.length > 0 && <div className="notice validation-notice" role="status">
        <strong>Assessment incomplete</strong><ul>{result.validationErrors.map((message, index) => <li key={index}>{message}</li>)}</ul>
      </div>}
      {chemicals.length > 0 && <>
        <section className={`card score-card ${result.riskBand.toLowerCase()}`} aria-label="Risk score">
          <div className="split-heading"><div>
            <p className="eyebrow">{result.validationErrors.length ? 'Provisional screening score' : 'Screening score'}</p>
            <p className="score-value" role="status"><strong>{result.score}</strong><span> / 100 · {result.riskBand}</span></p>
          </div><span className={`badge ${result.riskBand.toLowerCase()}`}>{result.riskBand}</span></div>
          <meter min={0} max={100} value={result.score} aria-label="Risk score out of 100">{result.score} / 100</meter>
          <div className="meter-labels" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
          <p className="field-note">The additive screen is capped at 100. This is not a validated safety rating or permission to proceed.</p>
        </section>
        <div className="section-heading"><h4>Contributing factors</h4></div>
        {result.contributingFactors.length ? <ul className="factor-list">
          {result.contributingFactors.map(({ id, points, reason }) => (
            <li key={id}><div><strong className="capitalize">{id.replace(/-\d+$/, '').replaceAll('-', ' ')}</strong><p>{reason}</p></div>
              <span className="badge moderate">+{points} points</span></li>
          ))}
        </ul> : <p className="notice">No factors scored for these inputs. That is not a finding of safety.</p>}
        <div className="section-heading"><h4>Required controls &amp; PPE</h4></div>
        <div className="tile-grid">{controlItems.map(([label, values]) => <article className="card tile" key={label}>
          <h5>{label}</h5>
          {values.length > 1 ? <ul>{values.map((value) => <li key={value}>{value}</li>)}</ul>
            : <p>{values[0] ?? 'No entry recorded. Review the current SDS and local SOP.'}</p>}
        </article>)}</div>
        <Checklist key={JSON.stringify(input)} items={result.preLabChecklist} />
      </>}
    </>
  );
}
