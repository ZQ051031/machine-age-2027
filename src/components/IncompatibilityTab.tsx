import type { IncompatibilityReport } from '../types/safety';

export default function IncompatibilityTab({ report }: { report: IncompatibilityReport }) {
  const { summary, conflicts, segregationPlan } = report;
  const metrics = [
    { label: 'Critical conflicts', value: summary.critical, tone: 'critical' },
    { label: 'High conflicts', value: summary.high, tone: 'high' },
    { label: 'Moderate conflicts', value: summary.moderate, tone: 'moderate' },
    { label: 'Storage cabinets / zones', value: segregationPlan.length, tone: 'neutral' },
  ];
  return (
    <>
      <div className="panel-intro">
        <div><p className="eyebrow accent">01 / Compatibility</p><h3>Incompatibility review</h3>
          <p className="muted">Screen chemical pairs and groups before they share a work area, cabinet, or waste container.</p></div>
        <span className="count-chip">{summary.inventoryCount} in scope</span>
      </div>
      <dl className="metrics" aria-label="Compatibility summary">{metrics.map(({ label, value, tone }) => (
        <div className={`metric ${tone}`} key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}</dl>
      <div className="section-heading"><h4>Detected conflicts</h4><span className="count-chip">{summary.total} flagged</span></div>
      {conflicts.length ? (
        <div className="card-stack">{conflicts.map((conflict) => (
          <article className={`card conflict-card ${conflict.severity}`} key={[conflict.ruleId, ...conflict.chemicalIds].join(':')}>
            <div className="split-heading"><h5>{conflict.chemicalNames.join(' + ')}</h5><span className={`badge ${conflict.severity}`}>{conflict.severity}</span></div>
            <dl className="detail-list conflict-details">
              <div><dt>Mechanism</dt><dd>{conflict.mechanism}</dd></div>
              <div><dt>Consequence</dt><dd>{conflict.consequence}</dd></div>
              <div><dt>Segregation plan</dt><dd>{conflict.segregationPlan}</dd></div>
              <div><dt>Safer alternative</dt><dd>{conflict.saferAlternative}</dd></div>
            </dl>
          </article>
        ))}</div>
      ) : <p className="notice">{summary.inventoryCount
        ? 'No modeled conflict was detected. This is not a compatibility guarantee; verify the current SDS Sections 7 and 10.'
        : 'Add chemicals in the inventory to start the compatibility review.'}</p>}
      <div className="section-heading"><h4>Storage segregation plan</h4></div>
      {segregationPlan.length ? (
        <>
          <div className="tile-grid">{segregationPlan.map(({ storageGroup, label, guidance, chemicals }, index) => (
            <article className="card tile" key={storageGroup}>
              <p className="eyebrow accent">ZONE {String(index + 1).padStart(2, '0')}</p>
              <h5>{label}</h5>
              <ul className="tag-list">{chemicals.map((chemical) => <li key={chemical.id}>{chemical.name}</li>)}</ul>
              <p>{guidance}</p>
            </article>
          ))}</div>
          <p className="field-note">Zones describe segregation groups, not a count of physical cabinets to buy. Confirm placement and secondary containment with EHS.</p>
        </>
      ) : <p className="notice">Cabinet guidance appears after you add chemicals.</p>}
    </>
  );
}
