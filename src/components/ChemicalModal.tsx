import { useEffect, useRef } from 'react';
import { generateEmergencyCards } from '../engine/emergencyCards';
import { STORAGE_GUIDANCE } from '../engine/incompatibility';
import { WASTE_GUIDANCE } from '../engine/wasteAdvisor';
import type { Chemical } from '../types/safety';
import GhsPictogram from './GhsPictogram';

export default function ChemicalModal({ chemical, onClose }: { chemical: Chemical; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    element?.showModal();
    closeButton.current?.focus();
    return () => {
      if (element?.open) element.close();
      opener?.focus();
    };
  }, []);
  const ppe = chemical.ppe;
  const storage = STORAGE_GUIDANCE[chemical.storageGroup];
  const waste = WASTE_GUIDANCE[chemical.wasteStream];
  const emergency = generateEmergencyCards([chemical]);

  return (
    <dialog className="chemical-dialog" ref={dialog} role="dialog" aria-modal="true" aria-labelledby="chemical-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="dialog-heading">
        <div>
          <p className="eyebrow">Reference profile</p>
          <h2 id="chemical-title">{chemical.name}</h2>
          <p className="muted">{chemical.formula} · CAS {chemical.cas} · {chemical.category}</p>
        </div>
        <button className="button secondary" type="button" ref={closeButton} onClick={onClose}>Close <span aria-hidden="true">×</span></button>
      </div>
      <div className="dialog-body">
        <section>
          <div className="split-heading"><h3>GHS hazard classification</h3><span className={`badge ${chemical.signalWord.toLowerCase().replace(' ', '-')}`}>{chemical.signalWord}</span></div>
          {chemical.ghsPictograms.length > 0 && <div className="pictogram-list">{chemical.ghsPictograms.map((code) => <GhsPictogram key={code} code={code} showLabel />)}</div>}
          {chemical.ghsHazardClasses.length
            ? <ul>{chemical.ghsHazardClasses.map((hazard) => <li key={hazard}>{hazard}</li>)}</ul>
            : <p>No GHS hazard classes recorded for this reference form. Check the current product SDS.</p>}
          {chemical.aliases.length > 0 && <p><strong>Also known as:</strong> {chemical.aliases.join(', ')}</p>}
        </section>
        <section>
          <h3>Personal protective equipment</h3>
          <dl className="detail-list">
            <div><dt>Gloves</dt><dd>{ppe.gloves}</dd></div>
            <div><dt>Eye protection</dt><dd>{ppe.eye}</dd></div>
            <div><dt>Body protection</dt><dd>{ppe.body}</dd></div>
            <div><dt>Respiratory</dt><dd>{ppe.respiratory}</dd></div>
            <div><dt>Fume hood</dt><dd>{ppe.fumeHoodRequired ? 'Flagged; confirm the appropriate enclosure in the local SOP.' : 'Not flagged for this form; confirm with the SDS and SOP.'}</dd></div>
          </dl>
        </section>
        <section>
          <h3>Storage &amp; disposal</h3>
          <dl className="detail-list"><div><dt>{storage.label}</dt><dd>{storage.guidance}</dd></div><div><dt>{waste.label}</dt><dd>{waste.guidance}</dd></div></dl>
        </section>
        <section>
          <h3>Emergency profile</h3>
          <dl className="detail-list">
            {(['spill', 'exposure', 'fire'] as const).map((scenario) => (
              <div key={scenario}><dt className="capitalize">{scenario}</dt><dd>{[...emergency[scenario].firstActions, ...emergency[scenario].specializedMaterials].join(' ')}</dd></div>
            ))}
          </dl>
          <h4>What NOT to Do</h4>
          <ul>{emergency.doNot.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className="notice"><h3>Exposure limits</h3><p>{chemical.exposureLimitNote}</p></section>
      </div>
    </dialog>
  );
}
