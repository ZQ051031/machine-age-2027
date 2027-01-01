export type GhsPictogramCode =
  | 'GHS01' | 'GHS02' | 'GHS03' | 'GHS04' | 'GHS05' | 'GHS06' | 'GHS07' | 'GHS08' | 'GHS09';

export type StorageGroup =
  | 'mineral-acids' | 'organic-acids' | 'oxidizing-acids' | 'hydrofluoric-acid'
  | 'bases' | 'oxidizers' | 'flammables' | 'halogenated-solvents' | 'water-reactives'
  | 'cyanides' | 'sulfides' | 'azides' | 'toxic-solids' | 'bromine'
  | 'hydrogen-peroxide' | 'general';

export type WasteStream =
  | 'acidic-aqueous' | 'oxidizing-acid' | 'fluoride' | 'basic-aqueous'
  | 'oxidizer' | 'halogenated-organic' | 'non-halogenated-organic'
  | 'peroxide-former' | 'water-reactive' | 'cyanide' | 'sulfide' | 'azide'
  | 'heavy-metal' | 'bromine' | 'other-hazardous' | 'aqueous-inorganic';

export type ReactivityTag =
  | 'acid' | 'strong-acid' | 'strong-base' | 'oxidizer' | 'reducer'
  | 'organic' | 'flammable' | 'alcohol' | 'aqueous' | 'halogenated-solvent'
  | 'water-reactive' | 'pyrophoric' | 'alkali-metal' | 'cyanide' | 'sulfide'
  | 'azide' | 'peroxide-former' | 'silicate' | 'hypochlorite' | 'ammonia'
  | 'corrosive' | 'acute-toxic' | 'chronic-hazard' | 'volatile'
  | 'mercury' | 'hydrofluoric-acid' | 'bromine' | 'enclosed-heating-sensitive';

export interface PersonalProtection {
  gloves: string;
  eye: string;
  body: string;
  respiratory: string;
  fumeHoodRequired: boolean;
}

export interface EmergencyCard {
  firstActions: string[];
  specializedMaterials: string[];
}

export interface EmergencyCardSet {
  spill: EmergencyCard;
  exposure: EmergencyCard;
  fire: EmergencyCard;
  doNot: string[];
}

export interface Chemical {
  id: string;
  name: string;
  formula: string;
  cas: string;
  aliases: string[];
  category: string;
  storageGroup: StorageGroup;
  ghsPictograms: GhsPictogramCode[];
  ghsHazardClasses: string[];
  signalWord: 'Danger' | 'Warning' | 'None assigned';
  ppe: PersonalProtection;
  wasteStream: WasteStream;
  incompatibilityTags: ReactivityTag[];
  emergencyProfile: EmergencyCardSet;
  exposureLimitNote: string;
}

export type Severity = 'critical' | 'high' | 'moderate';

export interface IncompatibilityConflict {
  ruleId: string;
  chemicalIds: string[];
  chemicalNames: string[];
  severity: Severity;
  mechanism: string;
  consequence: string;
  segregationPlan: string;
  saferAlternative: string;
}

export interface SegregationGroup {
  storageGroup: StorageGroup;
  label: string;
  guidance: string;
  chemicals: Chemical[];
}

export interface IncompatibilityReport {
  conflicts: IncompatibilityConflict[];
  segregationPlan: SegregationGroup[];
  summary: Record<Severity, number> & { total: number; inventoryCount: number };
}

export interface ChemicalQuantity {
  chemicalId: string;
  amount: number;
  unit: 'mg' | 'g' | 'kg' | 'mL' | 'L';
}

export interface ExperimentInput {
  description: string;
  quantities: ChemicalQuantity[];
  heating: boolean;
  pressure: boolean;
  openFlame: boolean;
  scale: 'microscale' | 'bench' | 'larger-scale';
  inertAtmosphere?: boolean;
  unattended?: boolean;
  supervision?: 'solo' | 'peer' | 'instructor';
}

export interface RiskFactor {
  id: string;
  points: number;
  reason: string;
}

export interface RiskAssessmentResult {
  score: number;
  riskBand: 'Low' | 'Moderate' | 'High' | 'Critical';
  contributingFactors: RiskFactor[];
  requiredControls: {
    fumeHood: boolean;
    blastShield: boolean;
    gloves: string[];
    eye: string[];
    body: string[];
    respiratory: string[];
    supervision: boolean;
  };
  preLabChecklist: string[];
  validationErrors: string[];
  incompatibilities: IncompatibilityReport;
}

export interface WasteContainerPlan {
  wasteStream: WasteStream;
  label: string;
  guidance: string;
  labeling: string;
  chemicals: Chemical[];
}

export interface WasteMixWarning extends IncompatibilityConflict {
  kind: 'reactive' | 'segregation';
}

export interface WasteAdvisorResult {
  containers: WasteContainerPlan[];
  warnings: WasteMixWarning[];
  guidance: string;
}

export type QueryIntent =
  | 'compatibility' | 'ppe' | 'waste' | 'emergency' | 'exposure_limit' | 'chemical_info' | 'unknown';

export interface QueryFact {
  chemicalId: string;
  label: string;
  value: string;
}

export interface QueryResponse {
  answer: string;
  intent: QueryIntent;
  matchedChemicals: Chemical[];
  factsUsed: QueryFact[];
  reasoningSteps: string[];
  isUnknownData: boolean;
}

export interface ExperimentPreset {
  id: string;
  name: string;
  description: string;
  input: ExperimentInput;
}
