import type { Chemical, WasteAdvisorResult, WasteMixWarning, WasteStream } from '../types/safety';
import { analyzeIncompatibilities, makeConflict } from './incompatibility';
import { groupInventory, uniqueInventory } from './shared';

export const WASTE_GUIDANCE: Record<WasteStream, { label: string; guidance: string }> = {
  'acidic-aqueous': { label: 'Acidic aqueous waste', guidance: 'Use an approved acid-compatible container with secondary containment. Do not add oxidizing acids, fluoride, reactive salts, or solvents.' },
  'oxidizing-acid': { label: 'Oxidizing acid waste', guidance: 'Keep in an EHS-approved dedicated container and secondary tray. Confirm container and closure requirements with EHS; no organic residues.' },
  fluoride: { label: 'HF/fluoride waste', guidance: 'Use a dedicated non-glass container and closure approved for the actual HF concentration under the institutional HF SOP.' },
  'basic-aqueous': { label: 'Basic aqueous waste', guidance: 'Use approved base-compatible containment; do not mix with acids or attempt neutralization in the collection container.' },
  oxidizer: { label: 'Oxidizer waste', guidance: 'Use independent compatible containers for each approved waste profile. Do not combine oxidizers, reducers, or combustibles by default.' },
  'halogenated-organic': { label: 'Halogenated organic solvent waste', guidance: 'Use approved compatible solvent containment separate from halogen-free waste. Refer mixed-halogen status to the institutional waste coordinator.' },
  'non-halogenated-organic': { label: 'Non-halogenated organic solvent waste', guidance: 'Use approved solvent-compatible containment. Keep halogenated residues, acids, oxidizers, and other reactive contaminants out.' },
  'peroxide-former': { label: 'Peroxide-forming solvent waste', guidance: 'Confirm condition, history, and approved disposal with EHS before handling. Do not move, open, or add to suspect material or concentrate residues.' },
  'water-reactive': { label: 'Water-reactive hazardous waste', guidance: 'Isolate under the relevant SOP and get EHS container and collection instructions. Never combine with aqueous streams or improvise a quench.' },
  cyanide: { label: 'Cyanide-bearing hazardous waste', guidance: 'Use dedicated approved containment under the local cyanide SOP, segregated from acids and other waste.' },
  sulfide: { label: 'Sulfide-bearing hazardous waste', guidance: 'Use a separate approved container, away from all acids; refer collection requirements to EHS.' },
  azide: { label: 'Azide-bearing hazardous waste', guidance: 'Use dedicated EHS-approved compatible containment, away from acid and incompatible metals. Keep out of drains.' },
  'heavy-metal': { label: 'Metal-bearing hazardous waste', guidance: 'Collect separately using EHS-approved compatible containment. Identify the specific metal and all additional hazards; do not pool dissimilar metal wastes by default.' },
  bromine: { label: 'Bromine hazardous waste', guidance: 'Get EHS instructions for dedicated compatible containment and collection. Keep separate from reducers and organic residues.' },
  'other-hazardous': { label: 'Other or specialty hazardous waste', guidance: 'Keep separately in compatible containment pending EHS review of concentrations, contaminants, and physical form.' },
  'aqueous-inorganic': { label: 'Inorganic aqueous waste review', guidance: 'Keep separate pending EHS classification. For dry salts, use approved solid-waste containment rather than adding water. No drain disposal is implied.' },
};

export function adviseWasteSegregation(chemicals: Chemical[]): WasteAdvisorResult {
  const inventory = uniqueInventory(chemicals);
  const containers = [...groupInventory(inventory, (chemical) => chemical.wasteStream)]
    .map(([wasteStream, members]) => ({
      wasteStream, ...WASTE_GUIDANCE[wasteStream], chemicals: members,
      labeling: 'List full chemical names, estimated composition, physical form, and hazards; use the institutional hazardous-waste label and dates required by your SOP.',
    }));
  const warnings: WasteMixWarning[] = analyzeIncompatibilities(inventory).conflicts
    .filter((conflict) => conflict.chemicalIds.length > 1)
    .map((conflict) => ({ ...conflict, kind: 'reactive' }));
  const halogenated = inventory.filter((chemical) => chemical.wasteStream === 'halogenated-organic');
  const halogenFree = inventory.filter((chemical) =>
    chemical.wasteStream === 'non-halogenated-organic' || chemical.wasteStream === 'peroxide-former',
  );
  for (const halogen of halogenated) {
    for (const solvent of halogenFree) {
      warnings.push({ ...makeConflict({
        ruleId: 'keep-halogenated-waste-separate', severity: 'moderate',
        mechanism: 'Halogenated material changes how organic solvent waste must be classified.',
        consequence: 'A halogen-free container can be misclassified or rejected. This rule does not assert a chemical reaction.',
        segregationPlan: 'Keep waste streams separate. Refer any already mixed or unknown waste to EHS; do not try to separate it yourself.',
        saferAlternative: 'Use approved labeled collection containers for the specific waste profiles.',
      }, [halogen, solvent]), kind: 'segregation' });
    }
  }
  return {
    containers, warnings,
    guidance: 'Screening only. Categories are not permission to co-mingle. Keep unknown or already mixed residues isolated; EHS must confirm the actual mixture, container, and disposal route.',
  };
}
