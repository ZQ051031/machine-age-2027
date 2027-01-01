import { describe, expect, it } from 'vitest';
import { CHEMICALS, EXPERIMENT_PRESETS, GHS_PICTOGRAM_META } from '../data/chemicals';
import type { ExperimentInput } from '../types/safety';
import { generateEmergencyCards } from './emergencyCards';
import { analyzeIncompatibilities } from './incompatibility';
import { answerNaturalLanguageQuery } from './nlQuery';
import { assessExperimentRisk } from './riskAssessment';
import { adviseWasteSegregation } from './wasteAdvisor';

function select(...ids: string[]) {
  return ids.map((id) => {
    const chemical = CHEMICALS.find((entry) => entry.id === id);
    if (!chemical) throw new Error(`Bad fixture ID: ${id}`);
    return chemical;
  });
}

const experiment: ExperimentInput = {
  description: '', quantities: [], heating: false, pressure: false, openFlame: false, scale: 'bench',
};

describe('chemical library', () => {
  it('contains at least 65 unique entries with valid CAS checksums and documented hazard fields', () => {
    expect(CHEMICALS.length).toBeGreaterThanOrEqual(65);
    expect(new Set(CHEMICALS.map((chemical) => chemical.id)).size).toBe(CHEMICALS.length);
    expect(new Set(CHEMICALS.map((chemical) => chemical.cas)).size).toBe(CHEMICALS.length);
    expect(Object.keys(GHS_PICTOGRAM_META)).toHaveLength(9);
    for (const chemical of CHEMICALS) {
      expect(chemical.cas).toMatch(/^\d{2,7}-\d{2}-\d$/);
      const digits = chemical.cas.replaceAll('-', '').split('').map(Number).reverse();
      expect(digits.slice(1).reduce((sum, digit, index) => sum + digit * (index + 1), 0) % 10, chemical.cas)
        .toBe(digits[0]);
      expect(chemical.ghsPictograms.every((code) => code in GHS_PICTOGRAM_META)).toBe(true);
      expect(chemical.exposureLimitNote).toMatch(/not stored.*SDS Section 8/);
      expect(chemical.emergencyProfile.spill.firstActions).not.toHaveLength(0);
    }
  });

  it('has four presets that resolve to complete experiment inputs', () => {
    expect(EXPERIMENT_PRESETS).toHaveLength(4);
    for (const preset of EXPERIMENT_PRESETS) {
      expect(assessExperimentRisk(preset.input, CHEMICALS).validationErrors).toEqual([]);
    }
  });
});

describe('compatibility engine', () => {
  it.each([
    ['nitric-acid', 'ethanol', 'nitric-acid-organics', 'critical'],
    ['sodium-hypochlorite', 'hydrochloric-acid', 'hypochlorite-acid', 'critical'],
    ['aqueous-ammonia', 'sodium-hypochlorite', 'hypochlorite-ammonia', 'critical'],
    ['hydrofluoric-acid', 'silica', 'hf-silicate', 'critical'],
    ['water', 'sodium-metal', 'water-reactive-aqueous', 'critical'],
    ['lithium-aluminum-hydride', 'dichloromethane', 'water-reactive-halogenated', 'critical'],
    ['sodium-cyanide', 'citric-acid', 'acid-cyanide', 'critical'],
    ['sodium-sulfide', 'sulfuric-acid', 'acid-sulfide', 'critical'],
    ['sodium-azide', 'phosphoric-acid', 'acid-azide', 'critical'],
    ['sodium-azide', 'silver-nitrate', 'azide-metals', 'critical'],
    ['potassium-permanganate', 'ethyl-acetate', 'oxidizer-fuel', 'high'],
    ['sulfuric-acid', 'sodium-hydroxide', 'strong-acid-base', 'high'],
  ])('flags %s and %s with %s', (a, b, ruleId, severity) => {
    const report = analyzeIncompatibilities(select(a, b, a));
    expect(report.summary.inventoryCount).toBe(2);
    expect(report.conflicts).toHaveLength(1);
    expect(report.conflicts[0]).toMatchObject({ ruleId, severity, chemicalIds: [a, b] });
    expect(report.conflicts[0].saferAlternative).not.toBe('');
    expect(report.segregationPlan).toHaveLength(2);
  });

  it('recognizes a true three-component conflict and single-material peroxide storage warnings', () => {
    const pair = analyzeIncompatibilities(select('chloroform', 'acetone'));
    expect(pair.conflicts).toHaveLength(0);
    const full = analyzeIncompatibilities(select('chloroform', 'acetone', 'sodium-hydroxide', 'tetrahydrofuran'));
    expect(full.conflicts.map((conflict) => conflict.ruleId)).toEqual(['chloroform-acetone-base', 'peroxide-former-storage']);
    expect(full.summary).toMatchObject({ total: 2, critical: 1, moderate: 1, high: 0 });
  });

  it('returns empty reports for empty selections and no conflict for ordinary salts', () => {
    expect(analyzeIncompatibilities([])).toMatchObject({ conflicts: [], segregationPlan: [], summary: { total: 0 } });
    const salts = analyzeIncompatibilities(select('sodium-chloride', 'potassium-chloride'));
    expect(salts.conflicts).toHaveLength(0);
    expect(salts.segregationPlan).toHaveLength(1);
  });
});

describe('risk scoring', () => {
  it('shows specific factors, combined PPE, a stop condition, and a bounded score', () => {
    const result = assessExperimentRisk({
      ...experiment, heating: true, pressure: true, openFlame: true, scale: 'larger-scale',
      quantities: [
        { chemicalId: 'ethanol', amount: 0.2, unit: 'L' },
        { chemicalId: 'nitric-acid', amount: 30, unit: 'mL' },
      ],
    }, CHEMICALS);
    expect(result).toMatchObject({
      score: 100, riskBand: 'Critical', validationErrors: [],
      requiredControls: { fumeHood: true, blastShield: true, supervision: true },
    });
    expect(result.contributingFactors.map((factor) => factor.id))
      .toEqual(expect.arrayContaining(['open-flame-flammables', 'sealed-heating', 'quantity', 'nitric-acid-organics-1']));
    expect(result.preLabChecklist.join(' ')).toMatch(/STOP:.*Ethanol.*Nitric acid/);
    expect(result.requiredControls.gloves).not.toHaveLength(0);
  });

  it('uses positive finite quantities, independent mass and volume totals, and no inferred procedures', () => {
    const result = assessExperimentRisk({ ...experiment, description: 'Heat this under pressure', quantities: [
      { chemicalId: 'sodium-chloride', amount: 99_000, unit: 'mg' },
      { chemicalId: 'water', amount: 0.099, unit: 'L' },
    ] }, CHEMICALS);
    expect(result.riskBand).toBe('Low');
    expect(result.contributingFactors).toHaveLength(0);
    expect(result.preLabChecklist.join(' ')).toMatch(/free-text notes do not affect the score/);
  });

  it('reports empty input, invalid units and non-finite quantities, and unknown chemicals', () => {
    expect(assessExperimentRisk(experiment, CHEMICALS).validationErrors).toHaveLength(1);
    const result = assessExperimentRisk({ ...experiment, quantities: [
      { chemicalId: 'water', amount: Infinity, unit: 'mL' },
      { chemicalId: 'water', amount: 1, unit: 'unknown' as 'mL' },
      { chemicalId: 'made-up', amount: 1, unit: 'g' },
    ] }, CHEMICALS);
    expect(result.validationErrors).toHaveLength(3);
    expect(result.preLabChecklist[0]).toContain('Incomplete input');
    expect(result.contributingFactors).toHaveLength(0);
  });
});

describe('waste segregation', () => {
  it('separates waste streams and distinguishes reactive hazards from labeling hazards', () => {
    const result = adviseWasteSegregation(select(
      'nitric-acid', 'ethanol', 'dichloromethane', 'sodium-cyanide', 'sodium-hydroxide',
      'sodium-metal', 'water',
    ));
    expect(result.containers).toHaveLength(7);
    expect(result.warnings).toEqual(expect.arrayContaining([
      expect.objectContaining({ kind: 'reactive', ruleId: 'nitric-acid-organics' }),
      expect.objectContaining({ kind: 'reactive', ruleId: 'acid-cyanide' }),
      expect.objectContaining({ kind: 'reactive', ruleId: 'strong-acid-base' }),
      expect.objectContaining({ kind: 'reactive', ruleId: 'water-reactive-aqueous' }),
      expect.objectContaining({ kind: 'segregation', ruleId: 'keep-halogenated-waste-separate' }),
    ]));
    expect(result.guidance).toContain('not permission to co-mingle');
  });

  it('handles empty inputs and does not imply drain disposal for salts', () => {
    expect(adviseWasteSegregation([])).toMatchObject({ containers: [], warnings: [] });
    const { containers, warnings } = adviseWasteSegregation(select('sodium-chloride', 'potassium-chloride'));
    expect(warnings).toHaveLength(0);
    expect(containers).toHaveLength(1);
    expect(containers[0].guidance).toContain('No drain disposal is implied');
  });
});

describe('emergency response', () => {
  it('prioritizes alerts and includes distinct hazard-specific materials and prohibitions', () => {
    const cards = generateEmergencyCards(select('hydrofluoric-acid', 'sodium-metal', 'lithium-metal', 'mercury-metal'));
    expect(cards.fire.firstActions[0]).toContain('Raise the alarm');
    expect(cards.exposure.specializedMaterials.join(' ')).toContain('Calcium gluconate gel');
    expect(cards.fire.specializedMaterials).toHaveLength(1);
    expect(cards.fire.specializedMaterials[0]).toContain('Class D');
    expect(cards.spill.specializedMaterials.join(' ')).toContain('Mercury spill kit');
    expect(cards.doNot.filter((item) => item.includes('Do not apply water'))).toHaveLength(1);
  });

  it('only returns general actions for empty inputs', () => {
    const cards = generateEmergencyCards([]);
    expect(cards.spill.firstActions[0]).toContain('Step away');
    expect(cards.exposure.specializedMaterials).toEqual([]);
  });
});

describe('on-device queries', () => {
  it('resolves a punctuated pair and explains the rule used', () => {
    const answer = answerNaturalLanguageQuery('Can I store NITRIC-ACID with EtOH?');
    expect(answer.intent).toBe('compatibility');
    expect(answer.matchedChemicals.map((entry) => entry.id)).toEqual(['nitric-acid', 'ethanol']);
    expect(answer.answer).toContain('[CRITICAL]');
    expect(answer.factsUsed.some((fact) => fact.label === 'Reactivity tags')).toBe(true);
    expect(answer.reasoningSteps.join(' ')).toContain('multi-chemical');
  });

  it.each([
    ['PPE for CH₂Cl₂?', 'ppe', 'dichloromethane'],
    ['What gloves for 75–09–2?', 'ppe', 'dichloromethane'],
    ['Which waste stream for lead(II) nitrate?', 'waste', 'lead-nitrate'],
    ['What do I do if I spilled metallic sodium?', 'emergency', 'sodium-metal'],
    ['Formula of sodium chloride?', 'chemical_info', 'sodium-chloride'],
  ])('routes %s without partial-word or overlapping matches', (query, intent, id) => {
    const answer = answerNaturalLanguageQuery(query);
    expect(answer.intent).toBe(intent);
    expect(answer.matchedChemicals.map((entry) => entry.id)).toEqual([id]);
    expect(answer.isUnknownData).toBe(false);
  });

  it('never invents an exposure limit', () => {
    const answer = answerNaturalLanguageQuery('What is the PEL for benzene?');
    expect(answer).toMatchObject({ intent: 'exposure_limit', isUnknownData: true });
    expect(answer.answer).toContain('SDS Section 8');
    expect(answer.answer).not.toMatch(/\d+\s*(?:ppm|mg)/);
  });

  it('refuses ambiguous formulas and unknown comparisons without giving safety clearance', () => {
    const ambiguous = answerNaturalLanguageQuery('What is C4H10O?');
    expect(ambiguous.isUnknownData).toBe(true);
    expect(ambiguous.matchedChemicals).toHaveLength(2);
    expect(ambiguous.answer).toContain('disambiguate');
    expect(answerNaturalLanguageQuery('Can I store acetone with unobtainium?'))
      .toMatchObject({ intent: 'compatibility', isUnknownData: true });
    expect(answerNaturalLanguageQuery('Can I mix sodium chloride and water?').answer)
      .toContain('does not establish compatibility');
  });

  it('recognizes glass as a contact material without treating it as an identified chemical', () => {
    const answer = answerNaturalLanguageQuery('Can HF be stored in glass?');
    expect(answer.matchedChemicals.map((entry) => entry.id)).toEqual(['hydrofluoric-acid']);
    expect(answer.answer).toContain('Do not use glass');
  });

  it('uses explicit inventory quantities for risk previews and rejects decimals rather than guessing', () => {
    expect(answerNaturalLanguageQuery('Risk assessment for 10 mL ethanol?').answer).toContain('Inventory-only score');
    expect(answerNaturalLanguageQuery('Risk assessment for 0.5 mL ethanol?')).toMatchObject({ isUnknownData: true });
  });

  it('handles empty input, an unknown name, and a custom chemical library', () => {
    expect(answerNaturalLanguageQuery('  ')).toMatchObject({ intent: 'unknown', isUnknownData: true, matchedChemicals: [] });
    expect(answerNaturalLanguageQuery('What is unobtainium?')).toMatchObject({ isUnknownData: true, matchedChemicals: [] });
    expect(answerNaturalLanguageQuery('ethanol', [])).toMatchObject({ isUnknownData: true, matchedChemicals: [] });
  });
});
