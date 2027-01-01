import { adviseWasteSegregation } from '../engine/wasteAdvisor';
import type { Chemical } from '../types/safety';

export default function WasteAdvisorTab({ chemicals }: { chemicals: Chemical[] }) {
  const { containers, warnings, guidance } = adviseWasteSegregation(chemicals);
  const dangerous = warnings.filter((warning) => warning.kind === 'reactive');
  const classification = warnings.filter((warning) => warning.kind === 'segregation');

  function warningCards(items: typeof warnings) {
    return <div className="card-stack">{items.map((warning) => (
      <article className={`card conflict-card ${warning.severity}`} key={[warning.ruleId, ...warning.chemicalIds].join(':')}>
        <div className="split-heading"><h5>{warning.chemicalNames.join(' + ')}</h5><span className={`badge ${warning.severity}`}>{warning.severity}</span></div>
        <p>{warning.consequence}</p><p><strong>Keep separate:</strong> {warning.segregationPlan}</p>
      </article>
    ))}</div>;
  }

  return (
    <>
      <div className="panel-intro"><div><p className="eyebrow accent">03 / Waste</p><h3>Waste segregation advisor</h3>
        <p className="muted">Plan approved containers before you generate waste. Never combine assigned streams by default.</p></div></div>
      <div className="section-heading"><h4>Dangerous mixing warnings</h4><span className="count-chip">{dangerous.length} flagged</span></div>
      {dangerous.length ? warningCards(dangerous) : <p className="notice">{chemicals.length
        ? 'No modeled reactive mixing warning. This is not clearance to combine materials.'
        : 'Add chemicals to screen for dangerous mixing.'}</p>}
      {classification.length > 0 && <><div className="section-heading"><h4>Waste classification warnings</h4></div>{warningCards(classification)}</>}
      <div className="section-heading"><h4>Segregated waste container plan</h4></div>
      {containers.length ? <div className="tile-grid">
        {containers.map(({ wasteStream, label, guidance: container, labeling, chemicals: members }, index) => (
          <article className="card tile" key={wasteStream}>
            <p className="eyebrow accent">STREAM {String(index + 1).padStart(2, '0')}</p>
            <h5>{label}</h5>
            <ul className="tag-list">{members.map((chemical) => <li key={chemical.id}>{chemical.name}</li>)}</ul>
            <dl className="detail-list"><div><dt>Container &amp; handling</dt><dd>{container}</dd></div><div><dt>Labeling</dt><dd>{labeling}</dd></div></dl>
          </article>
        ))}
      </div> : <p className="notice">Container recommendations appear after you add chemicals.</p>}
      <p className="field-note">{guidance}</p>
    </>
  );
}
