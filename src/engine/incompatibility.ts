import type {
  Chemical, IncompatibilityConflict, IncompatibilityReport, ReactivityTag, Severity, StorageGroup,
} from '../types/safety';
import { groupInventory, hasTag, uniqueInventory } from './shared';

type Match = (chemical: Chemical) => boolean;
type RuleDetail = Omit<IncompatibilityConflict, 'chemicalIds' | 'chemicalNames'>;
type PairRule = RuleDetail & { left: Match; right: Match };

const id = (value: string): Match => (chemical) => chemical.id === value;
const tags = (...values: ReactivityTag[]): Match =>
  (chemical) => values.some((value) => hasTag(chemical, value));

function pairRule(
  ruleId: string, left: Match, right: Match, severity: Severity,
  mechanism: string, consequence: string, segregationPlan: string, saferAlternative: string,
): PairRule {
  return { ruleId, left, right, severity, mechanism, consequence, segregationPlan, saferAlternative };
}

const pairRules: PairRule[] = [
  pairRule('nitric-acid-organics', id('nitric-acid'), tags('organic', 'alcohol'), 'critical',
    'Nitric acid is a strongly oxidizing acid; organic material can act as fuel.',
    'Contact can cause a runaway reaction, fire, or a pressure event.',
    'Keep nitric acid in dedicated compatible oxidizing-acid secondary containment away from organics.',
    'Use separate work areas and review whether a non-oxidizing method meets the teaching objective.'),
  pairRule('hypochlorite-acid', tags('hypochlorite'), tags('acid'), 'critical',
    'Acidification destabilizes hypochlorite.',
    'A toxic chlorine release is possible.',
    'Separate bleach from acids in storage, cleaning, and waste handling.',
    'Use a single cleaning product approved by the local SOP; do not combine cleaners.'),
  pairRule('hypochlorite-ammonia', tags('hypochlorite'), tags('ammonia'), 'critical',
    'Hypochlorite reacts with ammonia compounds.',
    'Toxic chloramine vapors can be released.',
    'Use separate storage and never combine residues.',
    'Choose one approved cleaner and follow its label and the lab SOP.'),
  pairRule('hf-silicate', id('hydrofluoric-acid'), tags('silicate'), 'critical',
    'Hydrofluoric acid attacks glass and silica-containing materials.',
    'A glass container can fail and release highly toxic corrosive liquid.',
    'Do not use glass equipment, bottles, or silica-based spill materials with HF.',
    'Use only a non-glass material explicitly approved by the product SDS and institutional HF SOP.'),
  pairRule('water-reactive-aqueous', tags('water-reactive'), tags('aqueous', 'alcohol', 'acid'), 'critical',
    'A water-reactive reagent may react with water or other proton donors.',
    'Rapid heat and gas release can cause fire, splashing, or rupture.',
    'Keep water-reactives in dedicated dry storage and isolate aqueous and acidic materials.',
    'Use a procedure that avoids water-reactives if feasible; never improvise a quench.'),
  pairRule('water-reactive-halogenated', tags('water-reactive'), tags('halogenated-solvent'), 'critical',
    'Strongly reducing, water-reactive reagents may react vigorously with halogenated solvents.',
    'Uncontrolled heat release, ignition, or rupture is possible.',
    'Store and handle the reagents separately; keep both residues in independently approved containers.',
    'Use only a lab-approved, verified compatible solvent or substitute the water-reactive method.'),
  pairRule('acid-cyanide', tags('acid'), tags('cyanide'), 'critical',
    'Acid contact can convert cyanide salts into a volatile species.',
    'A potentially fatal hydrogen cyanide exposure is possible.',
    'Lock and segregate cyanides from acids; never share secondary containment or waste.',
    'Use a cyanide-free teaching method when available.'),
  pairRule('acid-sulfide', tags('acid'), tags('sulfide'), 'critical',
    'Acid contact can convert sulfide salts into a volatile species.',
    'Toxic hydrogen sulfide can be released; smell is not a reliable warning.',
    'Separate sulfides from acids in storage and waste; do not acidify residues.',
    'Use an approved sulfide-free procedure if the objective allows.'),
  pairRule('acid-azide', tags('acid'), tags('azide'), 'critical',
    'Acidification of azide can produce a volatile, unstable acid.',
    'Toxic vapor and energetic decomposition hazards are possible.',
    'Keep azides out of acid storage and independent of acidic waste and metal drains.',
    'Review a non-azide alternative with the instructor.'),
  pairRule('azide-metals', tags('azide'), (chemical) =>
    ['copper-sulfate-pentahydrate', 'silver-nitrate', 'lead-nitrate', 'mercury-metal'].includes(chemical.id),
  'critical', 'Azides can form shock-sensitive compounds on contact with some metals or metal salts.',
  'Unexpected impact-sensitive residues may form.',
  'Segregate azide from metal salts, keep it out of metal plumbing, and consult EHS for compatible containers.',
  'Use a non-azide process if possible.'),
  pairRule('oxidizer-fuel', tags('oxidizer'), tags('organic', 'flammable', 'reducer'), 'high',
    'Oxidizers can react with organic fuel or reducing material.',
    'Fire, violent reaction, or rapid gas release is possible.',
    'Use dedicated oxidizer storage and physically separate incompatible products and their waste.',
    'Assess less hazardous oxidants or a revised procedure with your instructor.'),
  pairRule('strong-acid-base', tags('strong-acid'), tags('strong-base'), 'high',
    'Acid–base neutralization can release significant heat, especially with concentrated reagents.',
    'Boiling, corrosive splashes, and container damage are possible.',
    'Keep acids and bases in separate compatible trays or cabinets. Do not use a waste jug for neutralization.',
    'For a planned dilute titration, verify exact SDS and concentrations and obtain instructor approval.'),
];

const tripleRule: RuleDetail = {
  ruleId: 'chloroform-acetone-base', severity: 'critical',
  mechanism: 'Chloroform and acetone can undergo an exothermic reaction in the presence of a strong base.',
  consequence: 'Uncontrolled heating, splashing, or pressure buildup is possible.',
  segregationPlan: 'Keep chloroform, acetone, and strong bases physically separated during transfer and waste collection.',
  saferAlternative: 'Have the instructor select a vetted solvent system that avoids this combination.',
};

export const STORAGE_GUIDANCE: Record<StorageGroup, { label: string; guidance: string }> = {
  'mineral-acids': { label: 'Non-oxidizing mineral-acid cabinet zone', guidance: 'Use approved corrosion-resistant containment; keep separate from bases, oxidizing acids, and acid-sensitive salts.' },
  'organic-acids': { label: 'Organic-acid storage zone', guidance: 'Use compatible secondary containment away from oxidizing acids; products also classified as flammable require approved flammable-corrosive storage.' },
  'oxidizing-acids': { label: 'Dedicated oxidizing-acid segregation zone', guidance: 'Use individual compatible trays away from organic acids, solvents, bases, and combustibles.' },
  'hydrofluoric-acid': { label: 'Dedicated HF storage zone', guidance: 'Follow the institutional HF SOP and use approved non-glass containment separate from other products.' },
  bases: { label: 'Base/corrosive cabinet zone', guidance: 'Use base-compatible secondary containment apart from acids; segregate ammonia from hypochlorite.' },
  oxidizers: { label: 'Oxidizer cabinet zone', guidance: 'Keep away from organic products and reducers; independently verify compatibility within the oxidizer zone.' },
  flammables: { label: 'Approved flammable-liquid cabinet', guidance: 'Keep away from ignition and oxidizers. Track peroxide-former dates and storage limits using the local SOP.' },
  'halogenated-solvents': { label: 'Halogenated solvent storage zone', guidance: 'Use compatible containment and separate strongly reducing and water-reactive materials.' },
  'water-reactives': { label: 'Restricted dry-reactive storage zone', guidance: 'Follow the product-specific SOP, use dry secondary containment, and keep separate from aqueous materials and halogenated solvents.' },
  cyanides: { label: 'Restricted cyanide compartment', guidance: 'Store under controlled access, away from acids, in independent compatible secondary containment.' },
  sulfides: { label: 'Restricted sulfide compartment', guidance: 'Store in independently labeled secondary containment and keep separate from acids.' },
  azides: { label: 'Restricted azide compartment', guidance: 'Keep in independent compatible containment away from acids and incompatible metals.' },
  'toxic-solids': { label: 'Restricted toxics storage zone', guidance: 'Use individually compatible, closed secondary containment under local access controls.' },
  bromine: { label: 'Dedicated bromine segregation zone', guidance: 'Keep in approved corrosion-resistant containment away from reducers and organics and follow the bromine SOP.' },
  'hydrogen-peroxide': { label: 'Hydrogen peroxide isolation zone', guidance: 'Follow the exact concentration SDS; keep in the approved original container, away from contamination, combustibles, and incompatible metals.' },
  general: { label: 'General reagent cabinet zone', guidance: 'Use local storage rules and keep materials separate from any inventory conflict listed below.' },
};

export function makeConflict(rule: RuleDetail, chemicals: Chemical[]): IncompatibilityConflict {
  return {
    ruleId: rule.ruleId, severity: rule.severity, mechanism: rule.mechanism, consequence: rule.consequence,
    segregationPlan: rule.segregationPlan, saferAlternative: rule.saferAlternative,
    chemicalIds: chemicals.map((chemical) => chemical.id),
    chemicalNames: chemicals.map((chemical) => chemical.name),
  };
}

export function analyzeIncompatibilities(chemicals: Chemical[]): IncompatibilityReport {
  const inventory = uniqueInventory(chemicals);
  const conflicts: IncompatibilityConflict[] = [];
  for (let left = 0; left < inventory.length; left++) {
    for (let right = left + 1; right < inventory.length; right++) {
      const a = inventory[left];
      const b = inventory[right];
      const rule = pairRules.find((candidate) =>
        (candidate.left(a) && candidate.right(b)) || (candidate.left(b) && candidate.right(a)),
      );
      if (rule) conflicts.push(makeConflict(rule, [a, b]));
    }
  }
  const chloroform = inventory.find(id('chloroform'));
  const acetone = inventory.find(id('acetone'));
  if (chloroform && acetone) {
    for (const base of inventory.filter(tags('strong-base'))) {
      if (base !== chloroform && base !== acetone) conflicts.push(makeConflict(tripleRule, [chloroform, acetone, base]));
    }
  }
  for (const chemical of inventory.filter(tags('peroxide-former'))) {
    conflicts.push(makeConflict({
      ruleId: 'peroxide-former-storage', severity: 'moderate',
      mechanism: 'Some solvents can accumulate unstable peroxides as they age.',
      consequence: 'Old, concentrated, or suspect material may be shock-sensitive.',
      segregationPlan: 'Track receipt and opening dates. Isolate suspect material without moving or opening the container and contact EHS.',
      saferAlternative: 'Use an approved non-peroxide-forming substitute when the procedure permits.',
    }, [chemical]));
  }
  const priority: Record<Severity, number> = { critical: 0, high: 1, moderate: 2 };
  conflicts.sort((a, b) => priority[a.severity] - priority[b.severity]);
  const summary = { inventoryCount: inventory.length, total: conflicts.length, critical: 0, high: 0, moderate: 0 };
  for (const conflict of conflicts) summary[conflict.severity]++;
  const segregationPlan = [...groupInventory(inventory, (chemical) => chemical.storageGroup)]
    .map(([storageGroup, members]) => ({ storageGroup, ...STORAGE_GUIDANCE[storageGroup], chemicals: members }));
  return { conflicts, segregationPlan, summary };
}
