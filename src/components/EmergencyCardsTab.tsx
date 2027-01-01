import { generateEmergencyCards } from '../engine/emergencyCards';
import type { Chemical } from '../types/safety';

const scenarios = [
  { key: 'spill', label: 'Spill', number: '01' },
  { key: 'exposure', label: 'Exposure', number: '02' },
  { key: 'fire', label: 'Fire', number: '03' },
] as const;

export default function EmergencyCardsTab({ chemicals }: { chemicals: Chemical[] }) {
  const cards = generateEmergencyCards(chemicals);
  return (
    <>
      <div className="panel-intro"><div><p className="eyebrow accent">04 / Emergency</p><h3>Emergency response cards</h3>
        <p className="muted">First actions to review before work. In an emergency, activate your institution’s response plan.</p></div></div>
      {!chemicals.length && <p className="notice">Showing general first actions. Add chemicals for material-specific guidance.</p>}
      <div className="card-stack">{scenarios.map(({ key, label, number }) => (
        <article className="card emergency-card" key={key}>
          <div className="section-heading"><h4>{label}</h4><span className="step-id">{number}</span></div>
          <p className="eyebrow accent">Priority actions</p>
          <ol>{cards[key].firstActions.map((action) => <li key={action}>{action}</li>)}</ol>
          {cards[key].specializedMaterials.length > 0 && <div className="notice">
            <h5>Specialized materials</h5><ul>{cards[key].specializedMaterials.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>}
        </article>
      ))}</div>
      <section className="danger-notice"><h4>What NOT to Do</h4>
        <ul>{cards.doNot.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
    </>
  );
}
