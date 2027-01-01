import { CHEMICALS } from '../data/chemicals';
import type { Chemical, ChemicalQuantity, QueryFact, QueryIntent, QueryResponse } from '../types/safety';
import { generateEmergencyCards } from './emergencyCards';
import { analyzeIncompatibilities, STORAGE_GUIDANCE } from './incompatibility';
import { assessExperimentRisk } from './riskAssessment';
import { uniqueInventory } from './shared';
import { adviseWasteSegregation } from './wasteAdvisor';

function normalize(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/[‐‑‒–—−-]/g, '-')
    .replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function matchInventory(normalized: string, chemicals: Chemical[]) {
  const candidates = uniqueInventory(chemicals).flatMap((chemical) =>
    [...new Set([chemical.name, chemical.formula, chemical.cas, ...chemical.aliases].map(normalize).filter(Boolean))]
      .map((alias) => ({ chemical, alias })),
  ).sort((a, b) => b.alias.length - a.alias.length);

  const found: { chemical: Chemical; start: number; end: number; alias: string }[] = [];
  const padded = ' ' + normalized + ' ';
  for (const { chemical, alias } of candidates) {
    const needle = ' ' + alias + ' ';
    for (let start = padded.indexOf(needle); start !== -1; start = padded.indexOf(needle, start + 1)) {
      const end = start + alias.length;
      const overlap = found.find((match) => start < match.end && end > match.start &&
        (start !== match.start || end !== match.end));
      if (!overlap && !found.some((match) => start === match.start && match.chemical.id === chemical.id)) {
        found.push({ chemical, start, end, alias });
      }
    }
  }
  return found.sort((a, b) => a.start - b.start);
}

function detectIntent(normalized: string, hasMatch: boolean): QueryIntent {
  if (/\b(exposure limits?|limits? of exposure|permissible exposure|tlv|pel|stel|twa|rel|oel|idlh|ld50|lc50|section 8|how much exposure)\b/.test(normalized)) return 'exposure_limit';
  if (/\b(spills?|spilled|spillages?|splash(?:ed|es)?|exposure|first aid|emergenc(?:y|ies)|fire|burning|extinguisher|inhaled|inhale|ingest(?:ed|ion)?|on my skin|in my eyes)\b/.test(normalized)) return 'emergency';
  if (/\b(waste|dispos(?:al|e)|drain|discard|waste stream|pour away|trash)\b/.test(normalized)) return 'waste';
  if (/\b(gloves?|ppe|goggles?|personal protective|protective equipment|respirator|fume hood|lab coat)\b/.test(normalized)) return 'ppe';
  if (/\b(compatib\w*|incompatib\w*|together|separat\w*|stor(?:e|age|ed|ing)|mix(?:ing|ed)?|alongside|react with)\b/.test(normalized)) return 'compatibility';
  if (hasMatch || /\b(chemical info|formula|pictogram|hazards?|what is|risk assessment)\b/.test(normalized)) return 'chemical_info';
  return 'unknown';
}

export function answerNaturalLanguageQuery(query: string, chemicals: Chemical[] = CHEMICALS): QueryResponse {
  const normalized = normalize(query);
  const matches = matchInventory(normalized, chemicals);
  const matchedChemicals = uniqueInventory(matches.map((match) => match.chemical));
  const intent = detectIntent(normalized, matchedChemicals.length > 0);
  const factsUsed: QueryFact[] = [];
  const reasoningSteps: string[] = [];
  let isUnknownData = false;
  function fact(chemical: Chemical, label: string, value: string) {
    factsUsed.push({ chemicalId: chemical.id, label, value });
  }
  function respond(answer: string): QueryResponse {
    return { answer, intent, matchedChemicals, factsUsed, reasoningSteps, isUnknownData };
  }
  if (!normalized) {
    isUnknownData = true;
    reasoningSteps.push('No query text was provided.');
    return respond('Enter a question about a chemical, such as “What gloves for dichloromethane?”');
  }
  reasoningSteps.push('Normalized spelling and punctuation, then matched whole-token names, formulas, CAS identifiers, and aliases.');
  for (const chemical of matchedChemicals) {
    const terms = [...new Set(matches.filter((match) => match.chemical.id === chemical.id).map((match) => match.alias))];
    fact(chemical, 'Matched term', terms.join(', '));
  }
  reasoningSteps.push('Selected the ' + intent.replace(/_/g, ' ') + ' route using explicit intent keywords or a chemical-name fallback.');

  if (intent === 'exposure_limit') {
    isUnknownData = true;
    for (const chemical of matchedChemicals) fact(chemical, 'Exposure-limit coverage', chemical.exposureLimitNote);
    reasoningSteps.push('Looked for verified numerical values in the on-device dataset; none are stored.');
    return respond('Numerical exposure limits and toxicity values are not stored in this on-device dataset. Verify the exact product and concentration in SDS Section 8 and applicable OSHA, ACGIH, or NIOSH guidance; for toxicological values, consult SDS Section 11.');
  }

  if (!matchedChemicals.length) {
    isUnknownData = true;
    return respond('No built-in chemical identifier matched. Enter an exact chemical name, CAS number, formula, or known alias. Consult the current product SDS for chemicals that are not listed.');
  }

  const ambiguous = matches.some((match) => matches.some((other) =>
    match !== other && match.start === other.start && match.end === other.end));
  if (ambiguous) {
    isUnknownData = true;
    reasoningSteps.push('At least one identifier matched multiple chemicals; no identity was chosen by guesswork.');
    return respond('A matched identifier could refer to more than one listed chemical: ' +
      matchedChemicals.map((chemical) => chemical.name + ' (' + chemical.cas + ')').join(', ') +
      '. Use the exact product name or CAS number to disambiguate.');
  }

  switch (intent) {
    case 'compatibility': {
      const hf = matchedChemicals.find((chemical) => chemical.id === 'hydrofluoric-acid');
      const contactWithGlass = /\b(glass|glassware|borosilicate)\b/.test(normalized);
      const silica = chemicals.find((chemical) => chemical.id === 'silica');
      const glassProxy = hf && silica && contactWithGlass && !matchedChemicals.includes(silica) ? silica : undefined;
      const inventory = glassProxy ? [...matchedChemicals, glassProxy] : matchedChemicals;
      for (const chemical of matchedChemicals) {
        fact(chemical, 'Storage group', STORAGE_GUIDANCE[chemical.storageGroup].label);
        fact(chemical, 'Reactivity tags', chemical.incompatibilityTags.join(', ') || 'None recorded');
      }
      if (glassProxy) {
        fact(glassProxy, 'Contact-material proxy', 'Glass contains silica; the silica-tagged entry represents the contact hazard, not an identification of the glass.');
        reasoningSteps.push('Used the silica contact-material rule for the explicitly named glassware.');
      }
      const report = analyzeIncompatibilities(inventory);
      reasoningSteps.push('Evaluated named pair, reactivity-tag, multi-chemical, and storage-condition rules.');
      const warnings = report.conflicts.map((conflict) =>
        '[' + conflict.severity.toUpperCase() + '] ' + conflict.mechanism + ' ' + conflict.consequence + ' ' + conflict.segregationPlan);
      if (warnings.length) {
        if (inventory.length === 1) {
          isUnknownData = /\b(with|together|and|alongside|mix)\b/.test(normalized);
        }
        return respond(warnings.join(' ') + (isUnknownData ? ' A second chemical was not identified for the requested comparison.' : ''));
      }
      if (inventory.length === 1) {
        isUnknownData = /\b(with|together|and|alongside|mix|compatib\w*)\b/.test(normalized);
        const storage = report.segregationPlan[0];
        return respond((isUnknownData ? 'Only one chemical matched; the requested comparison cannot be verified. ' : '') +
          inventory[0].name + ': ' + storage.label + '. ' + storage.guidance);
      }
      isUnknownData = true;
      return respond('No modeled incompatibility was detected. That does not establish compatibility. Verify all components against the current product SDS Sections 7 and 10 and institutional guidance.');
    }
    case 'ppe':
      reasoningSteps.push('Read the matched chemical PPE fields; no glove thickness or breakthrough time was inferred.');
      return respond(matchedChemicals.map((chemical) => {
        const { gloves, eye, body, respiratory, fumeHoodRequired } = chemical.ppe;
        fact(chemical, 'Gloves', gloves);
        fact(chemical, 'Eyes and body', eye + ' ' + body);
        fact(chemical, 'Respiratory', respiratory);
        fact(chemical, 'Fume hood', fumeHoodRequired ? 'Flagged for local verification' : 'Not flagged by this record');
        return chemical.name + ': ' + gloves + ' ' + eye + ' ' + body + ' ' +
          (fumeHoodRequired ? 'Use an appropriate fume hood or approved enclosure. ' : '') + respiratory;
      }).join('\n\n'));
    case 'waste': {
      const report = adviseWasteSegregation(matchedChemicals);
      for (const container of report.containers) {
        for (const chemical of container.chemicals) fact(chemical, 'Waste stream', container.label);
      }
      for (const chemical of matchedChemicals) fact(chemical, 'Reactivity tags', chemical.incompatibilityTags.join(', ') || 'None recorded');
      reasoningSteps.push('Grouped by waste stream and screened reactive combinations and classification-only conflicts.');
      return respond([
        ...report.warnings.map((warning) => '[' + warning.severity.toUpperCase() + '] ' + warning.consequence + ' ' + warning.segregationPlan),
        ...report.containers.map((container) => container.chemicals.map((chemical) => chemical.name).join(', ') +
          ': ' + container.label + '. ' + container.guidance),
        report.guidance,
      ].join('\n\n'));
    }
    case 'emergency': {
      const cards = generateEmergencyCards(matchedChemicals);
      const scenarios = [
        { label: 'Spill', key: 'spill', pattern: /\b(spills?|spilled|spillages?)\b/ },
        { label: 'Exposure', key: 'exposure', pattern: /\b(exposure|splash(?:ed|es)?|inhal\w+|ingest\w*|skin|eyes|first aid)\b/ },
        { label: 'Fire', key: 'fire', pattern: /\b(fire|burning|extinguisher)\b/ },
      ] as const;
      const relevant = scenarios.filter((scenario) => scenario.pattern.test(normalized));
      for (const chemical of matchedChemicals) fact(chemical, 'Emergency hazard tags', chemical.incompatibilityTags.join(', ') || 'None recorded');
      reasoningSteps.push('Combined general first actions and chemical-specific response profiles, removing duplicates.');
      return respond([
        ...(relevant.length ? relevant : scenarios).map(({ label, key }) =>
          label + ': ' + [...cards[key].firstActions, ...cards[key].specializedMaterials].join(' ')),
        'Do not: ' + cards.doNot.join(' '),
      ].join('\n\n'));
    }
    case 'chemical_info': {
      if (/\b(risk assess\w*|risk scor\w*)\b/.test(normalized)) {
        const simple = query.trim().match(/^risk (?:assessment|score) for (\d+)\s+(mg|kg|g|ml|l)\s+(?:of\s+)?(.+)$/i);
        const [chemical] = matchedChemicals;
        if (!simple || matchedChemicals.length !== 1 ||
            !matches.some((match) => match.alias === normalize(simple[3]))) {
          isUnknownData = true;
          reasoningSteps.push('A complete structured quantity list was not available; did not compute a risk score.');
          return respond('Use the Experiment Risk panel for a full assessment. A simple inventory preview accepts a whole-number quantity followed by a unit and chemical name, such as “risk assessment for 10 mL ethanol”.');
        }
        const rawUnit = simple[2].toLowerCase();
        const unit = rawUnit === 'ml' ? 'mL' : rawUnit === 'l' ? 'L' : rawUnit as 'mg' | 'g' | 'kg';
        const quantities: ChemicalQuantity[] = [{ chemicalId: chemical.id, amount: Number(simple[1]), unit }];
        fact(chemical, 'Recognized quantity', simple[1] + ' ' + unit);
        const risk = assessExperimentRisk({
          description: query, quantities, heating: false, pressure: false, openFlame: false, scale: 'bench',
        }, matchedChemicals);
        if (risk.validationErrors.length) {
          isUnknownData = true;
          return respond(risk.validationErrors.join(' '));
        }
        reasoningSteps.push('Computed an inventory-only score using the standard risk engine, without inferring procedure conditions from text.');
        return respond('Inventory-only score (no procedure conditions assessed): ' + risk.score +
          '/100 (' + risk.riskBand + '). ' + risk.contributingFactors.map((factor) => factor.reason).join(' ') +
          ' For heating, pressure, open flame, or scale, use the structured Experiment Risk panel. This is not approval to proceed.');
      }
      reasoningSteps.push('Read the representative label and identity fields; verified product or concentration cannot be inferred.');
      return respond(matchedChemicals.map((chemical) => {
        fact(chemical, 'Formula and CAS', chemical.formula + ' · ' + chemical.cas);
        fact(chemical, 'GHS signal word', chemical.signalWord);
        fact(chemical, 'Hazard classes', chemical.ghsHazardClasses.join(', ') || 'None recorded');
        return chemical.name + ' (' + chemical.formula + ', CAS ' + chemical.cas + ') — ' +
          chemical.category + '. ' + (chemical.ghsHazardClasses.length
            ? chemical.signalWord + ': ' + chemical.ghsHazardClasses.join('; ') + '.'
            : 'No GHS hazard class is recorded here; confirm the product SDS.');
      }).join('\n\n'));
    }
    default:
      isUnknownData = true;
      return respond('This question is outside the available on-device safety queries.');
  }
}
