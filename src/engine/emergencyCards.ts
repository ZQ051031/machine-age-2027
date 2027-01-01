import type { Chemical, EmergencyCard, EmergencyCardSet } from '../types/safety';
import { distinct, uniqueInventory } from './shared';

const baseCards: EmergencyCardSet = {
  spill: {
    firstActions: [
      'Step away, warn others, isolate the area if safe, and call the laboratory emergency contact. Report chemicals and approximate quantities.',
      'Only trained personnel should manage a spill within the local SOP; evacuate if the material or extent is uncertain.',
    ],
    specializedMaterials: [],
  },
  exposure: {
    firstActions: [
      'Alert others and get emergency medical assistance for serious or uncertain exposure. Identify the substance, route, and product SDS.',
      'For eye or skin contact, immediately start emergency eyewash or safety-shower decontamination as instructed by the SDS/SOP; remove contaminated clothing if safe. Tell responders about reactive solids and follow product-specific first aid.',
    ],
    specializedMaterials: [],
  },
  fire: {
    firstActions: [
      'Raise the alarm, evacuate, close doors if safe, and call emergency services. Tell responders which chemicals are involved.',
      'Do not fight a fire unless trained, authorized, and your site procedure permits it with the correct agent and a clear escape route.',
    ],
    specializedMaterials: [],
  },
  doNot: [
    'Do not enter a contaminated area or put yourself at risk to rescue someone.',
    'Do not clean up an unknown, substantial, or highly hazardous spill yourself.',
    'Do not induce vomiting after ingestion unless specifically directed by medical professionals.',
  ],
};

export function generateEmergencyCards(chemicals: Chemical[]): EmergencyCardSet {
  const profiles = uniqueInventory(chemicals).map((chemical) => chemical.emergencyProfile);
  function synthesize(scenario: 'spill' | 'exposure' | 'fire'): EmergencyCard {
    return {
      firstActions: distinct([
        baseCards[scenario].firstActions[0],
        ...profiles.flatMap((profile) => profile[scenario].firstActions),
        ...baseCards[scenario].firstActions.slice(1),
      ]),
      specializedMaterials: distinct(profiles.flatMap((profile) => profile[scenario].specializedMaterials)),
    };
  }
  return {
    spill: synthesize('spill'),
    exposure: synthesize('exposure'),
    fire: synthesize('fire'),
    doNot: distinct([...profiles.flatMap((profile) => profile.doNot), ...baseCards.doNot]),
  };
}
