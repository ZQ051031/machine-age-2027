import type {
  Chemical, ChemicalQuantity, ExperimentInput, RiskAssessmentResult, RiskFactor,
} from '../types/safety';
import { analyzeIncompatibilities } from './incompatibility';
import { distinct, uniqueInventory } from './shared';

const units: Record<ChemicalQuantity['unit'], { kind: 'mass' | 'volume'; multiplier: number }> = {
  mg: { kind: 'mass', multiplier: 0.001 }, g: { kind: 'mass', multiplier: 1 },
  kg: { kind: 'mass', multiplier: 1000 }, mL: { kind: 'volume', multiplier: 1 },
  L: { kind: 'volume', multiplier: 1000 },
};

export function assessExperimentRisk(input: ExperimentInput, chemicals: Chemical[]): RiskAssessmentResult {
  const available = new Map(uniqueInventory(chemicals).map((chemical) => [chemical.id, chemical]));
  const selected = new Map<string, Chemical>();
  const totals = { mass: 0, volume: 0 };
  const validationErrors: string[] = [];
  if (!input.quantities.length) validationErrors.push('Select at least one chemical and enter its quantity.');
  for (const quantity of input.quantities) {
    const chemical = available.get(quantity.chemicalId);
    if (!chemical) {
      validationErrors.push(`Unknown chemical ID: ${quantity.chemicalId}.`);
      continue;
    }
    selected.set(chemical.id, chemical);
    const unit = Object.hasOwn(units, quantity.unit) ? units[quantity.unit] : undefined;
    if (!unit || !Number.isFinite(quantity.amount) || quantity.amount <= 0 ||
        !Number.isFinite(quantity.amount * unit.multiplier + totals[unit.kind])) {
      validationErrors.push(`Enter a positive finite amount and supported unit for ${chemical.name}.`);
      continue;
    }
    totals[unit.kind] += quantity.amount * unit.multiplier;
  }
  const inventory = [...selected.values()];
  const incompatibilities = analyzeIncompatibilities(inventory);
  const contributingFactors: RiskFactor[] = [];
  function add(id: string, points: number, reason: string) {
    contributingFactors.push({ id, points, reason });
  }
  const byTag = (tag: Chemical['incompatibilityTags'][number]) =>
    inventory.filter((chemical) => chemical.incompatibilityTags.includes(tag));
  const names = (matches: Chemical[]) => matches.map((chemical) => chemical.name).join(', ');
  const flammables = byTag('flammable');
  const reactive = distinct([...byTag('water-reactive'), ...byTag('pyrophoric')]);
  const peroxideFormers = byTag('peroxide-former');
  const acute = byTag('acute-toxic');
  const chronic = byTag('chronic-hazard');
  const corrosives = inventory.filter((chemical) => chemical.ghsPictograms.includes('GHS05'));
  const oxidizers = byTag('oxidizer');
  const volatile = byTag('volatile');

  if (flammables.length) add('flammable', 12, `Flammable materials: ${names(flammables)}.`);
  if (reactive.length) add('water-reactive', 24, `Special handling for water-reactive or pyrophoric materials: ${names(reactive)}.`);
  if (acute.length) add('acute-toxicity', 20, `Acute toxicity: ${names(acute)}.`);
  if (chronic.length) add('chronic-hazards', 10, `Serious or chronic health hazards: ${names(chronic)}.`);
  if (corrosives.length) add('corrosive', 10, `Corrosion or serious eye damage: ${names(corrosives)}.`);
  if (oxidizers.length) add('oxidizer', 10, `Oxidizing materials: ${names(oxidizers)}.`);
  if (volatile.length) add('volatile', 6, `Vapor exposure potential: ${names(volatile)}.`);
  if (input.heating) add('heating', 10, 'Heating adds burn, vapor release, and decomposition potential.');
  if (input.pressure) add('pressure', 20, 'Pressure or a sealed system adds stored-energy and rupture hazards.');
  if (input.openFlame) add('open-flame', 12, 'Open flame adds an ignition and burn hazard.');
  if (input.openFlame && flammables.length) add('open-flame-flammables', 56, 'Open flame plus flammable materials is a stop condition.');
  if (input.heating && input.pressure) add('sealed-heating', 12, 'Heating under pressure requires an approved setup and formal review.');
  if (input.heating && peroxideFormers.length) add('heated-peroxide-former', 14,
    `Heating a peroxide-former requires an approved procedure: ${names(peroxideFormers)}.`);
  if (input.inertAtmosphere) add('inert-atmosphere', 8,
    'Inert-gas equipment can present oxygen-displacement and pressure hazards; no chemical hazard points are removed.');
  if (input.unattended) add('unattended', 25, 'Unattended operation can delay detection of equipment failures, leaks, and reactions.');
  if (input.supervision === 'solo') add('solo-supervision', 8, 'Solo work can delay assistance and requires local approval.');
  if (input.supervision === 'peer') add('peer-supervision', 4, 'A peer can call for help but does not replace an authorized supervisor.');
  if (input.scale === 'larger-scale') add('scale', 16, 'Larger scale can increase heat release, spill size, and waste handling demands.');
  if (totals.mass >= 1000 || totals.volume >= 1000) add('quantity', 18, 'At least 1 kg total mass or 1 L total volume: larger inventory screening increment.');
  else if (totals.mass >= 100 || totals.volume >= 100) add('quantity', 8, 'At least 100 g total mass or 100 mL total volume: quantity screening increment.');

  const points: Record<'critical' | 'high' | 'moderate', number> = { critical: 75, high: 25, moderate: 8 };
  incompatibilities.conflicts.forEach((conflict, index) => add(`${conflict.ruleId}-${index + 1}`,
    points[conflict.severity], `${conflict.chemicalNames.join(' + ')}: ${conflict.mechanism}`));
  const score = Math.min(100, contributingFactors.reduce((total, factor) => total + factor.points, 0));
  const riskBand = score >= 75 ? 'Critical' : score >= 50 ? 'High' : score >= 25 ? 'Moderate' : 'Low';
  const requiredControls = {
    fumeHood: inventory.some((chemical) => chemical.ppe.fumeHoodRequired),
    blastShield: input.pressure || reactive.length > 0 || incompatibilities.summary.critical > 0,
    gloves: distinct(inventory.map((chemical) => chemical.ppe.gloves)),
    eye: distinct(inventory.map((chemical) => chemical.ppe.eye)),
    body: distinct(inventory.map((chemical) => chemical.ppe.body)),
    respiratory: distinct(inventory.map((chemical) => chemical.ppe.respiratory)),
    supervision: score >= 25 || input.heating || input.pressure || input.openFlame || acute.length > 0 ||
      Boolean(input.inertAtmosphere || input.unattended),
  };
  const preLabChecklist = [
    'Check the current product SDS and local SOP. This screening score is neither a validated exposure estimate nor approval to proceed.',
  ];
  if (validationErrors.length) preLabChecklist.unshift('Incomplete input: correct all validation errors before relying on this screen.');
  if (inventory.length) preLabChecklist.push(`Confirm identity, concentration, form, and quantity for: ${names(inventory)}.`);
  if (input.description.trim()) preLabChecklist.push('Review the written procedure with your instructor; free-text notes do not affect the score.');
  if (inventory.length) preLabChecklist.push('Stage compatible PPE, label all materials, identify segregated waste containers, and locate eyewash and safety shower.');
  if (requiredControls.fumeHood) preLabChecklist.push('Verify a suitable certified chemical fume hood or specialized enclosure for the procedure.');
  if (requiredControls.blastShield) preLabChecklist.push('Have the instructor verify rated equipment and any shielding; a shield does not make incompatible mixing acceptable.');
  if (input.heating) preLabChecklist.push('Verify temperature control, heat source, and thermal compatibility before heating.');
  if (input.pressure) preLabChecklist.push('Confirm pressure rating, safe pressure relief, and written approval before using the setup.');
  if (input.inertAtmosphere) preLabChecklist.push('Have a supervisor verify inert-gas setup, ventilation, and overpressure protection.');
  if (input.unattended) preLabChecklist.push('Do not leave the setup unattended without specific written approval and a documented monitoring and shutdown plan.');
  if (input.supervision === 'solo' || input.supervision === 'peer') {
    preLabChecklist.push('Confirm the local working-alone and supervision policy; peer presence does not replace required instructor oversight.');
  }
  if (input.openFlame) preLabChecklist.push(flammables.length
    ? 'STOP: remove the open flame and review an approved ignition-free method before proceeding.'
    : 'Check flame clearance, ignition sources, and instructor approval.');
  if (peroxideFormers.length) preLabChecklist.push('Verify peroxide-former receipt/opening dates and local rules before use; do not handle suspect containers.');
  for (const conflict of incompatibilities.conflicts) {
    preLabChecklist.push(`${conflict.severity === 'critical' ? 'STOP: ' : ''}${conflict.chemicalNames.join(' + ')} — ${conflict.segregationPlan}`);
  }
  if (requiredControls.supervision) preLabChecklist.push('Obtain instructor or supervisor review before starting.');
  return { score, riskBand, contributingFactors, requiredControls, preLabChecklist, validationErrors, incompatibilities };
}
