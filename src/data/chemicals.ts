import type {
  Chemical, EmergencyCardSet, ExperimentPreset, GhsPictogramCode, PersonalProtection,
  ReactivityTag, StorageGroup, WasteStream,
} from '../types/safety';

export const GHS_PICTOGRAM_META: Record<GhsPictogramCode, {
  code: GhsPictogramCode; label: string; description: string;
}> = {
  GHS01: { code: 'GHS01', label: 'Exploding bomb', description: 'Explosion or energetic decomposition hazard' },
  GHS02: { code: 'GHS02', label: 'Flame', description: 'Flammability, pyrophoricity, or related fire hazard' },
  GHS03: { code: 'GHS03', label: 'Flame over circle', description: 'Oxidizer; may cause or intensify fire' },
  GHS04: { code: 'GHS04', label: 'Gas cylinder', description: 'Gas under pressure' },
  GHS05: { code: 'GHS05', label: 'Corrosion', description: 'Corrosive to skin, eyes, or metals' },
  GHS06: { code: 'GHS06', label: 'Skull and crossbones', description: 'Severe acute toxicity' },
  GHS07: { code: 'GHS07', label: 'Exclamation mark', description: 'Harmful, irritant, or sensitizing effects' },
  GHS08: { code: 'GHS08', label: 'Health hazard', description: 'Serious or long-term health effects' },
  GHS09: { code: 'GHS09', label: 'Environment', description: 'Hazardous to the aquatic environment' },
};

const exposureLimitNote =
  'Numerical exposure limits are not stored in this on-device dataset. Consult the current product SDS Section 8 and applicable OSHA, ACGIH, or NIOSH guidance.';

type ChemicalRecord = [
  id: string, name: string, formula: string, cas: string, aliases: string[],
  category: string, storageGroup: StorageGroup, wasteStream: WasteStream,
  pictograms: GhsPictogramCode[], hazardClasses: string[], signalWord: Chemical['signalWord'],
  tags: ReactivityTag[],
];

const records: ChemicalRecord[] = [
  ['hydrochloric-acid', 'Hydrochloric acid', 'HCl', '7647-01-0', ['muriatic acid'], 'Mineral acid (concentrated aqueous)', 'mineral-acids', 'acidic-aqueous', ['GHS05', 'GHS07'], ['Corrosive to metals', 'Skin corrosion', 'Respiratory irritation'], 'Danger', ['acid', 'strong-acid', 'corrosive', 'aqueous', 'volatile']],
  ['sulfuric-acid', 'Sulfuric acid', 'H2SO4', '7664-93-9', ['sulphuric acid'], 'Mineral acid (concentrated)', 'mineral-acids', 'acidic-aqueous', ['GHS05'], ['Corrosive to metals', 'Skin corrosion'], 'Danger', ['acid', 'strong-acid', 'corrosive']],
  ['nitric-acid', 'Nitric acid', 'HNO3', '7697-37-2', [], 'Oxidizing mineral acid (concentrated aqueous)', 'oxidizing-acids', 'oxidizing-acid', ['GHS03', 'GHS05', 'GHS06'], ['Oxidizing liquid', 'Skin corrosion', 'Acute inhalation toxicity'], 'Danger', ['acid', 'strong-acid', 'oxidizer', 'corrosive', 'acute-toxic', 'aqueous', 'volatile']],
  ['phosphoric-acid', 'Phosphoric acid', 'H3PO4', '7664-38-2', ['orthophosphoric acid'], 'Mineral acid (concentrated aqueous)', 'mineral-acids', 'acidic-aqueous', ['GHS05'], ['Corrosive to metals', 'Skin corrosion'], 'Danger', ['acid', 'corrosive', 'aqueous']],
  ['hydrofluoric-acid', 'Hydrofluoric acid', 'HF', '7664-39-3', ['hydrogen fluoride'], 'Specialty acid (concentrated aqueous)', 'hydrofluoric-acid', 'fluoride', ['GHS05', 'GHS06'], ['Skin corrosion', 'Acute toxicity'], 'Danger', ['acid', 'corrosive', 'acute-toxic', 'aqueous', 'volatile', 'hydrofluoric-acid']],
  ['acetic-acid', 'Acetic acid', 'CH3COOH', '64-19-7', ['glacial acetic acid', 'ethanoic acid'], 'Organic acid (glacial)', 'organic-acids', 'other-hazardous', ['GHS02', 'GHS05'], ['Flammable liquid', 'Skin corrosion'], 'Danger', ['acid', 'organic', 'flammable', 'corrosive', 'volatile']],
  ['formic-acid', 'Formic acid', 'HCOOH', '64-18-6', ['methanoic acid'], 'Organic acid (concentrated)', 'organic-acids', 'other-hazardous', ['GHS02', 'GHS05', 'GHS06'], ['Flammable liquid', 'Skin corrosion', 'Acute toxicity'], 'Danger', ['acid', 'organic', 'flammable', 'corrosive', 'acute-toxic', 'volatile']],
  ['citric-acid', 'Citric acid', 'C6H8O7', '77-92-9', ['anhydrous citric acid'], 'Organic acid', 'organic-acids', 'acidic-aqueous', ['GHS07'], ['Eye irritation'], 'Warning', ['acid', 'organic']],
  ['oxalic-acid', 'Oxalic acid', 'H2C2O4', '144-62-7', ['ethanedioic acid'], 'Organic acid (anhydrous)', 'organic-acids', 'other-hazardous', ['GHS05', 'GHS07'], ['Acute toxicity', 'Serious eye damage'], 'Danger', ['acid', 'organic']],
  ['benzoic-acid', 'Benzoic acid', 'C7H6O2', '65-85-0', [], 'Organic acid', 'organic-acids', 'other-hazardous', ['GHS05', 'GHS08'], ['Serious eye damage', 'Specific target organ toxicity (repeated exposure)'], 'Danger', ['acid', 'organic', 'chronic-hazard']],
  ['sodium-hydroxide', 'Sodium hydroxide', 'NaOH', '1310-73-2', ['caustic soda', 'lye'], 'Strong base (solid)', 'bases', 'basic-aqueous', ['GHS05'], ['Corrosive to metals', 'Skin corrosion'], 'Danger', ['strong-base', 'corrosive']],
  ['potassium-hydroxide', 'Potassium hydroxide', 'KOH', '1310-58-3', ['caustic potash'], 'Strong base (solid)', 'bases', 'basic-aqueous', ['GHS05', 'GHS07'], ['Corrosive to metals', 'Skin corrosion', 'Acute toxicity'], 'Danger', ['strong-base', 'corrosive']],
  ['aqueous-ammonia', 'Aqueous ammonia', 'NH3(aq)', '1336-21-6', ['ammonium hydroxide', 'ammonia', 'NH4OH', 'NH3'], 'Volatile base (concentrated aqueous)', 'bases', 'basic-aqueous', ['GHS05', 'GHS07', 'GHS09'], ['Skin corrosion', 'Respiratory irritation', 'Aquatic hazard'], 'Danger', ['ammonia', 'corrosive', 'aqueous', 'volatile']],
  ['calcium-hydroxide', 'Calcium hydroxide', 'Ca(OH)2', '1305-62-0', ['slaked lime'], 'Base', 'bases', 'basic-aqueous', ['GHS05', 'GHS07'], ['Skin irritation', 'Serious eye damage', 'Respiratory irritation'], 'Danger', ['strong-base']],
  ['sodium-carbonate', 'Sodium carbonate', 'Na2CO3', '497-19-8', ['soda ash'], 'Basic salt', 'bases', 'aqueous-inorganic', ['GHS07'], ['Eye irritation'], 'Warning', []],
  ['hydrogen-peroxide', 'Hydrogen peroxide', 'H2O2', '7722-84-1', ['30% hydrogen peroxide'], 'Oxidizer (representative 30% aqueous)', 'hydrogen-peroxide', 'oxidizer', ['GHS05', 'GHS07'], ['Serious eye damage', 'Skin irritation', 'Acute toxicity'], 'Danger', ['oxidizer', 'aqueous']],
  ['sodium-hypochlorite', 'Sodium hypochlorite', 'NaOCl', '7681-52-9', ['bleach', 'NaClO'], 'Oxidizer (concentrated aqueous)', 'oxidizers', 'oxidizer', ['GHS05', 'GHS09'], ['Skin corrosion', 'Aquatic hazard'], 'Danger', ['oxidizer', 'corrosive', 'aqueous', 'hypochlorite']],
  ['potassium-permanganate', 'Potassium permanganate', 'KMnO4', '7722-64-7', [], 'Oxidizer', 'oxidizers', 'oxidizer', ['GHS03', 'GHS07', 'GHS08', 'GHS09'], ['Oxidizing solid', 'Acute toxicity', 'Reproductive toxicity', 'Aquatic hazard'], 'Danger', ['oxidizer', 'chronic-hazard']],
  ['potassium-nitrate', 'Potassium nitrate', 'KNO3', '7757-79-1', ['saltpeter'], 'Oxidizing salt', 'oxidizers', 'oxidizer', ['GHS03'], ['Oxidizing solid'], 'Warning', ['oxidizer']],
  ['sodium-nitrate', 'Sodium nitrate', 'NaNO3', '7631-99-4', [], 'Oxidizing salt', 'oxidizers', 'oxidizer', ['GHS03', 'GHS07'], ['Oxidizing solid', 'Eye irritation'], 'Warning', ['oxidizer']],
  ['ammonium-persulfate', 'Ammonium persulfate', '(NH4)2S2O8', '7727-54-0', ['ammonium peroxydisulfate', 'APS'], 'Oxidizer', 'oxidizers', 'oxidizer', ['GHS03', 'GHS07', 'GHS08'], ['Oxidizing solid', 'Acute toxicity', 'Skin and respiratory sensitization'], 'Danger', ['oxidizer', 'chronic-hazard']],
  ['sodium-nitrite', 'Sodium nitrite', 'NaNO2', '7632-00-0', [], 'Oxidizing salt', 'oxidizers', 'oxidizer', ['GHS03', 'GHS06', 'GHS09'], ['Oxidizing solid', 'Acute toxicity', 'Aquatic hazard'], 'Danger', ['oxidizer', 'acute-toxic']],
  ['ethanol', 'Ethanol', 'C2H6O', '64-17-5', ['ethyl alcohol', 'EtOH', 'C2H5OH'], 'Flammable alcohol', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07'], ['Flammable liquid', 'Eye irritation'], 'Danger', ['organic', 'flammable', 'alcohol', 'volatile']],
  ['methanol', 'Methanol', 'CH4O', '67-56-1', ['methyl alcohol', 'MeOH', 'CH3OH'], 'Flammable alcohol', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS06', 'GHS08'], ['Flammable liquid', 'Acute toxicity', 'Specific target organ toxicity (single exposure)'], 'Danger', ['organic', 'flammable', 'alcohol', 'volatile', 'acute-toxic']],
  ['isopropanol', 'Isopropanol', 'C3H8O', '67-63-0', ['isopropyl alcohol', '2-propanol', 'propan-2-ol', 'IPA'], 'Flammable alcohol', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07'], ['Flammable liquid', 'Eye irritation', 'Narcotic effects'], 'Danger', ['organic', 'flammable', 'alcohol', 'volatile']],
  ['n-butanol', '1-Butanol', 'C4H10O', '71-36-3', ['n-butanol', 'butan-1-ol', 'butyl alcohol'], 'Flammable alcohol', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS05', 'GHS07'], ['Flammable liquid', 'Serious eye damage', 'Acute toxicity', 'Respiratory irritation'], 'Danger', ['organic', 'flammable', 'alcohol', 'volatile']],
  ['acetone', 'Acetone', 'C3H6O', '67-64-1', ['propanone', 'dimethyl ketone'], 'Flammable ketone', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07'], ['Flammable liquid', 'Eye irritation', 'Narcotic effects'], 'Danger', ['organic', 'flammable', 'volatile']],
  ['methyl-ethyl-ketone', '2-Butanone', 'C4H8O', '78-93-3', ['methyl ethyl ketone', 'MEK', 'butan-2-one'], 'Flammable ketone', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07'], ['Flammable liquid', 'Eye irritation', 'Narcotic effects'], 'Danger', ['organic', 'flammable', 'volatile']],
  ['ethyl-acetate', 'Ethyl acetate', 'C4H8O2', '141-78-6', ['ethyl ethanoate', 'EtOAc'], 'Flammable ester', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07'], ['Flammable liquid', 'Eye irritation', 'Narcotic effects'], 'Danger', ['organic', 'flammable', 'volatile']],
  ['acetonitrile', 'Acetonitrile', 'CH3CN', '75-05-8', ['methyl cyanide', 'MeCN'], 'Flammable nitrile', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07'], ['Flammable liquid', 'Acute toxicity', 'Eye irritation'], 'Danger', ['organic', 'flammable', 'volatile']],
  ['toluene', 'Toluene', 'C7H8', '108-88-3', ['methylbenzene'], 'Flammable aromatic solvent', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07', 'GHS08'], ['Flammable liquid', 'Aspiration hazard', 'Skin irritation', 'Reproductive toxicity', 'Specific target organ toxicity'], 'Danger', ['organic', 'flammable', 'volatile', 'chronic-hazard']],
  ['benzene', 'Benzene', 'C6H6', '71-43-2', [], 'Flammable aromatic solvent', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07', 'GHS08'], ['Flammable liquid', 'Carcinogenicity', 'Germ cell mutagenicity', 'Aspiration hazard', 'Skin and eye irritation'], 'Danger', ['organic', 'flammable', 'volatile', 'chronic-hazard']],
  ['n-hexane', 'n-Hexane', 'C6H14', '110-54-3', ['hexane'], 'Flammable hydrocarbon', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07', 'GHS08', 'GHS09'], ['Flammable liquid', 'Aspiration hazard', 'Reproductive toxicity', 'Specific target organ toxicity', 'Aquatic hazard'], 'Danger', ['organic', 'flammable', 'volatile', 'chronic-hazard']],
  ['heptane', 'n-Heptane', 'C7H16', '142-82-5', ['heptane'], 'Flammable hydrocarbon', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07', 'GHS08', 'GHS09'], ['Flammable liquid', 'Aspiration hazard', 'Skin irritation', 'Narcotic effects', 'Aquatic hazard'], 'Danger', ['organic', 'flammable', 'volatile']],
  ['cyclohexane', 'Cyclohexane', 'C6H12', '110-82-7', [], 'Flammable hydrocarbon', 'flammables', 'non-halogenated-organic', ['GHS02', 'GHS07', 'GHS08', 'GHS09'], ['Flammable liquid', 'Aspiration hazard', 'Skin irritation', 'Narcotic effects', 'Aquatic hazard'], 'Danger', ['organic', 'flammable', 'volatile']],
  ['dichloromethane', 'Dichloromethane', 'CH2Cl2', '75-09-2', ['methylene chloride', 'DCM'], 'Halogenated solvent', 'halogenated-solvents', 'halogenated-organic', ['GHS07', 'GHS08'], ['Skin and eye irritation', 'Narcotic effects', 'Suspected carcinogenicity'], 'Warning', ['organic', 'volatile', 'halogenated-solvent', 'chronic-hazard']],
  ['chloroform', 'Chloroform', 'CHCl3', '67-66-3', ['trichloromethane'], 'Halogenated solvent', 'halogenated-solvents', 'halogenated-organic', ['GHS06', 'GHS08'], ['Acute inhalation toxicity', 'Suspected carcinogenicity', 'Reproductive toxicity', 'Specific target organ toxicity'], 'Danger', ['organic', 'volatile', 'halogenated-solvent', 'acute-toxic', 'chronic-hazard']],
  ['carbon-tetrachloride', 'Carbon tetrachloride', 'CCl4', '56-23-5', ['tetrachloromethane'], 'Halogenated solvent', 'halogenated-solvents', 'halogenated-organic', ['GHS06', 'GHS08', 'GHS07'], ['Acute toxicity', 'Suspected carcinogenicity', 'Specific target organ toxicity', 'Hazardous to the ozone layer'], 'Danger', ['organic', 'volatile', 'halogenated-solvent', 'acute-toxic', 'chronic-hazard']],
  ['trichloroethylene', 'Trichloroethylene', 'C2HCl3', '79-01-6', ['trichloroethene', 'TCE'], 'Halogenated solvent', 'halogenated-solvents', 'halogenated-organic', ['GHS07', 'GHS08'], ['Carcinogenicity', 'Germ cell mutagenicity', 'Skin and eye irritation', 'Narcotic effects'], 'Danger', ['organic', 'volatile', 'halogenated-solvent', 'chronic-hazard']],
  ['diethyl-ether', 'Diethyl ether', 'C4H10O', '60-29-7', ['ethyl ether', 'ether', 'Et2O'], 'Peroxide-forming solvent', 'flammables', 'peroxide-former', ['GHS02', 'GHS07'], ['Flammable liquid', 'Acute toxicity', 'Narcotic effects'], 'Danger', ['organic', 'flammable', 'volatile', 'peroxide-former', 'enclosed-heating-sensitive']],
  ['tetrahydrofuran', 'Tetrahydrofuran', 'C4H8O', '109-99-9', ['THF'], 'Peroxide-forming solvent', 'flammables', 'peroxide-former', ['GHS02', 'GHS07', 'GHS08'], ['Flammable liquid', 'Eye and respiratory irritation', 'Suspected carcinogenicity'], 'Danger', ['organic', 'flammable', 'volatile', 'peroxide-former', 'chronic-hazard', 'enclosed-heating-sensitive']],
  ['dioxane', '1,4-Dioxane', 'C4H8O2', '123-91-1', ['dioxane', 'p-dioxane'], 'Peroxide-forming solvent', 'flammables', 'peroxide-former', ['GHS02', 'GHS07', 'GHS08'], ['Flammable liquid', 'Eye and respiratory irritation', 'Carcinogenicity'], 'Danger', ['organic', 'flammable', 'volatile', 'peroxide-former', 'chronic-hazard', 'enclosed-heating-sensitive']],
  ['diisopropyl-ether', 'Diisopropyl ether', 'C6H14O', '108-20-3', ['isopropyl ether', 'DIPE'], 'Peroxide-forming solvent', 'flammables', 'peroxide-former', ['GHS02', 'GHS07'], ['Flammable liquid', 'Narcotic effects'], 'Danger', ['organic', 'flammable', 'volatile', 'peroxide-former', 'enclosed-heating-sensitive']],
  ['sodium-metal', 'Sodium metal', 'Na', '7440-23-5', ['metallic sodium', 'sodium'], 'Water-reactive alkali metal', 'water-reactives', 'water-reactive', ['GHS02', 'GHS05'], ['Substance which emits flammable gas in contact with water', 'Skin corrosion'], 'Danger', ['water-reactive', 'alkali-metal', 'reducer', 'corrosive']],
  ['potassium-metal', 'Potassium metal', 'K', '7440-09-7', ['metallic potassium', 'potassium'], 'Water-reactive alkali metal', 'water-reactives', 'water-reactive', ['GHS02', 'GHS05'], ['Substance which emits flammable gas in contact with water', 'Skin corrosion'], 'Danger', ['water-reactive', 'alkali-metal', 'reducer', 'corrosive']],
  ['lithium-metal', 'Lithium metal', 'Li', '7439-93-2', ['metallic lithium', 'lithium'], 'Water-reactive alkali metal', 'water-reactives', 'water-reactive', ['GHS02', 'GHS05'], ['Substance which emits flammable gas in contact with water', 'Skin corrosion'], 'Danger', ['water-reactive', 'alkali-metal', 'reducer', 'corrosive']],
  ['sodium-hydride', 'Sodium hydride', 'NaH', '7646-69-7', ['sodium hydride dispersion'], 'Water-reactive hydride', 'water-reactives', 'water-reactive', ['GHS02', 'GHS05'], ['Substance which emits flammable gas in contact with water', 'Skin corrosion'], 'Danger', ['water-reactive', 'strong-base', 'reducer', 'corrosive']],
  ['lithium-aluminum-hydride', 'Lithium aluminum hydride', 'LiAlH4', '16853-85-3', ['lithium aluminium hydride', 'LAH'], 'Water-reactive hydride', 'water-reactives', 'water-reactive', ['GHS02', 'GHS05'], ['Substance which emits flammable gas in contact with water', 'Skin corrosion'], 'Danger', ['water-reactive', 'reducer', 'corrosive']],
  ['n-butyllithium', 'n-Butyllithium', 'C4H9Li', '109-72-8', ['butyllithium', 'n-BuLi'], 'Pyrophoric reagent (common hydrocarbon solution)', 'water-reactives', 'water-reactive', ['GHS02', 'GHS05', 'GHS08', 'GHS09'], ['Pyrophoric liquid', 'Substance which emits flammable gas in contact with water', 'Skin corrosion', 'Aspiration hazard', 'Aquatic hazard'], 'Danger', ['organic', 'water-reactive', 'pyrophoric', 'reducer', 'corrosive', 'flammable']],
  ['sodium-cyanide', 'Sodium cyanide', 'NaCN', '143-33-9', [], 'Acid-sensitive cyanide salt', 'cyanides', 'cyanide', ['GHS06', 'GHS09'], ['Acute toxicity', 'Aquatic hazard'], 'Danger', ['cyanide', 'acute-toxic']],
  ['potassium-cyanide', 'Potassium cyanide', 'KCN', '151-50-8', [], 'Acid-sensitive cyanide salt', 'cyanides', 'cyanide', ['GHS06', 'GHS09'], ['Acute toxicity', 'Aquatic hazard'], 'Danger', ['cyanide', 'acute-toxic']],
  ['sodium-sulfide', 'Sodium sulfide', 'Na2S', '1313-82-2', ['sodium sulphide'], 'Acid-sensitive sulfide salt (anhydrous)', 'sulfides', 'sulfide', ['GHS05', 'GHS06', 'GHS09'], ['Skin corrosion', 'Acute toxicity', 'Aquatic hazard'], 'Danger', ['sulfide', 'reducer', 'corrosive', 'acute-toxic']],
  ['sodium-azide', 'Sodium azide', 'NaN3', '26628-22-8', [], 'Acid-sensitive azide salt', 'azides', 'azide', ['GHS06', 'GHS09'], ['Acute toxicity', 'Aquatic hazard'], 'Danger', ['azide', 'acute-toxic']],
  ['mercury-metal', 'Mercury', 'Hg', '7439-97-6', ['elemental mercury', 'mercury metal'], 'Toxic metal', 'toxic-solids', 'heavy-metal', ['GHS06', 'GHS08', 'GHS09'], ['Acute inhalation toxicity', 'Reproductive toxicity', 'Specific target organ toxicity', 'Aquatic hazard'], 'Danger', ['mercury', 'acute-toxic', 'chronic-hazard']],
  ['lead-nitrate', 'Lead(II) nitrate', 'Pb(NO3)2', '10099-74-8', ['lead nitrate', 'lead ii nitrate', 'lead (ii) nitrate'], 'Oxidizing toxic metal salt', 'oxidizers', 'heavy-metal', ['GHS03', 'GHS07', 'GHS08', 'GHS09'], ['Oxidizing solid', 'Acute toxicity', 'Reproductive toxicity', 'Specific target organ toxicity', 'Aquatic hazard'], 'Danger', ['oxidizer', 'chronic-hazard']],
  ['cadmium-chloride', 'Cadmium chloride', 'CdCl2', '10108-64-2', [], 'Toxic metal salt', 'toxic-solids', 'heavy-metal', ['GHS06', 'GHS08', 'GHS09'], ['Acute toxicity', 'Carcinogenicity', 'Reproductive toxicity', 'Germ cell mutagenicity', 'Specific target organ toxicity', 'Aquatic hazard'], 'Danger', ['acute-toxic', 'chronic-hazard']],
  ['potassium-dichromate', 'Potassium dichromate', 'K2Cr2O7', '7778-50-9', [], 'Oxidizing Cr(VI) salt', 'oxidizers', 'heavy-metal', ['GHS03', 'GHS05', 'GHS06', 'GHS08', 'GHS09'], ['Oxidizing solid', 'Skin corrosion', 'Acute toxicity', 'Carcinogenicity', 'Reproductive toxicity', 'Aquatic hazard'], 'Danger', ['oxidizer', 'corrosive', 'acute-toxic', 'chronic-hazard']],
  ['nickel-chloride-hexahydrate', 'Nickel(II) chloride hexahydrate', 'NiCl2·6H2O', '7791-20-0', ['nickel chloride', 'nickel chloride hexahydrate'], 'Toxic metal salt (hexahydrate)', 'toxic-solids', 'heavy-metal', ['GHS06', 'GHS08', 'GHS09'], ['Acute toxicity', 'Carcinogenicity', 'Reproductive toxicity', 'Skin and respiratory sensitization', 'Aquatic hazard'], 'Danger', ['acute-toxic', 'chronic-hazard']],
  ['copper-sulfate-pentahydrate', 'Copper(II) sulfate pentahydrate', 'CuSO4·5H2O', '7758-99-8', ['copper sulfate', 'copper sulphate', 'copper sulfate pentahydrate'], 'Aquatic-toxic metal salt (pentahydrate)', 'toxic-solids', 'heavy-metal', ['GHS05', 'GHS07', 'GHS09'], ['Acute toxicity', 'Serious eye damage', 'Aquatic hazard'], 'Danger', []],
  ['silver-nitrate', 'Silver nitrate', 'AgNO3', '7761-88-8', [], 'Oxidizing metal salt', 'oxidizers', 'heavy-metal', ['GHS03', 'GHS05', 'GHS09'], ['Oxidizing solid', 'Skin corrosion', 'Aquatic hazard'], 'Danger', ['oxidizer', 'corrosive']],
  ['bromine', 'Bromine', 'Br2', '7726-95-6', ['elemental bromine'], 'Specialty corrosive halogen', 'bromine', 'bromine', ['GHS05', 'GHS06', 'GHS09'], ['Skin corrosion', 'Acute inhalation toxicity', 'Aquatic hazard'], 'Danger', ['bromine', 'corrosive', 'oxidizer', 'acute-toxic', 'volatile']],
  ['sodium-thiosulfate-pentahydrate', 'Sodium thiosulfate pentahydrate', 'Na2S2O3·5H2O', '10102-17-7', ['sodium thiosulfate', 'sodium thiosulphate'], 'Reducing salt (pentahydrate)', 'general', 'aqueous-inorganic', [], [], 'None assigned', ['reducer']],
  ['sodium-chloride', 'Sodium chloride', 'NaCl', '7647-14-5', ['table salt'], 'Inorganic salt', 'general', 'aqueous-inorganic', [], [], 'None assigned', []],
  ['potassium-chloride', 'Potassium chloride', 'KCl', '7447-40-7', [], 'Inorganic salt', 'general', 'aqueous-inorganic', [], [], 'None assigned', []],
  ['sodium-bicarbonate', 'Sodium bicarbonate', 'NaHCO3', '144-55-8', ['sodium hydrogen carbonate', 'baking soda'], 'Buffer salt', 'general', 'aqueous-inorganic', [], [], 'None assigned', []],
  ['sodium-acetate', 'Sodium acetate', 'CH3COONa', '127-09-3', ['anhydrous sodium acetate'], 'Buffer salt', 'general', 'aqueous-inorganic', [], [], 'None assigned', ['organic']],
  ['monosodium-phosphate', 'Sodium dihydrogen phosphate', 'NaH2PO4', '7558-80-7', ['monosodium phosphate', 'sodium phosphate monobasic'], 'Buffer salt (anhydrous)', 'general', 'aqueous-inorganic', [], [], 'None assigned', []],
  ['disodium-phosphate', 'Disodium hydrogen phosphate', 'Na2HPO4', '7558-79-4', ['disodium phosphate', 'sodium phosphate dibasic'], 'Buffer salt (anhydrous)', 'general', 'aqueous-inorganic', [], [], 'None assigned', []],
  ['tris', 'Tris base', 'C4H11NO3', '77-86-1', ['Tris', 'tromethamine', 'tris(hydroxymethyl)aminomethane'], 'Buffer reagent', 'general', 'aqueous-inorganic', ['GHS07'], ['Skin and eye irritation'], 'Warning', ['organic']],
  ['magnesium-sulfate', 'Magnesium sulfate', 'MgSO4', '7487-88-9', ['magnesium sulphate'], 'Drying salt (anhydrous)', 'general', 'aqueous-inorganic', [], [], 'None assigned', []],
  ['sodium-sulfate', 'Sodium sulfate', 'Na2SO4', '7757-82-6', ['sodium sulphate'], 'Drying salt (anhydrous)', 'general', 'aqueous-inorganic', [], [], 'None assigned', []],
  ['calcium-chloride', 'Calcium chloride', 'CaCl2', '10043-52-4', [], 'Drying salt (anhydrous)', 'general', 'aqueous-inorganic', ['GHS07'], ['Eye irritation'], 'Warning', []],
  ['water', 'Water', 'H2O', '7732-18-5', ['distilled water', 'deionized water'], 'Aqueous solvent', 'general', 'aqueous-inorganic', [], [], 'None assigned', ['aqueous']],
  ['silica', 'Silica gel', 'SiO2', '112926-00-8', ['silica', 'silicon dioxide', 'amorphous silica'], 'Silica (amorphous gel)', 'general', 'other-hazardous', [], [], 'None assigned', ['silicate']],
];

function personalProtection(id: string, tags: ReactivityTag[], pictograms: GhsPictogramCode[]): PersonalProtection {
  const splashRisk = pictograms.includes('GHS05') || tags.includes('water-reactive');
  const fumeHoodRequired = tags.some((tag) =>
    ['volatile', 'acute-toxic', 'water-reactive', 'pyrophoric', 'chronic-hazard'].includes(tag),
  );
  const glovesById: Record<string, string> = {
    dichloromethane: 'Use an SDS-verified barrier glove selected from the manufacturer permeation chart; do not rely on ordinary disposable nitrile for dichloromethane.',
    chloroform: 'Use a chemically resistant barrier glove verified for chloroform and the task; do not assume disposable nitrile is adequate.',
    'hydrofluoric-acid': 'Use HF-rated gloves selected for the exact concentration, contact time, and institutional HF SOP.',
    bromine: 'Use gloves specifically verified for bromine permeation and breakthrough time under the local SOP.',
  };
  return {
    gloves: glovesById[id] ?? (pictograms.length
      ? 'Select chemical-resistant gloves by the product SDS and manufacturer permeation data for the concentration and task.'
      : 'Wear lab gloves as required by the task and local SOP; check compatibility with any contaminants.'),
    eye: splashRisk ? 'Chemical splash goggles; add a face shield over goggles for splash-prone transfers.' : 'Chemical splash goggles.',
    body: tags.includes('water-reactive') ? 'Flame-resistant lab coat as specified by the local procedure, long pants, and closed shoes.'
      : splashRisk ? 'Lab coat, long pants, closed shoes, and a chemical-resistant apron for splash-prone transfers.'
        : 'Lab coat, long pants, and closed shoes.',
    respiratory: 'No routine respirator recommendation; consult SDS Section 8 and EHS. Respirators require an approved program.',
    fumeHoodRequired,
  };
}

function emergencyProfile(tags: ReactivityTag[]): EmergencyCardSet {
  const has = (tag: ReactivityTag) => tags.includes(tag);
  const spill = {
    firstActions: ['Only trained personnel should manage a spill within the local SOP; evacuate if the material or extent is uncertain.'],
    specializedMaterials: [] as string[],
  };
  const exposure = {
    firstActions: ['Alert others and get emergency medical assistance for serious or uncertain exposure. Identify the substance, route, and product SDS.'],
    specializedMaterials: [] as string[],
  };
  const fire = {
    firstActions: ['Raise the alarm, evacuate, close doors if safe, and call emergency services. Tell responders which chemicals are involved.'],
    specializedMaterials: [] as string[],
  };
  const doNot = ['Do not enter a contaminated area or put yourself at risk to rescue someone.'];
  if (has('hydrofluoric-acid')) {
    spill.firstActions.push('Isolate the HF spill and request the institution’s trained HF spill response.');
    exposure.firstActions.push('Report suspected HF exposure to emergency medical responders immediately, even if pain is absent. Activate the institutional HF exposure protocol.');
    exposure.specializedMaterials.push('Calcium gluconate gel for HF skin exposure, per the institutional HF protocol and trained response. Never put skin gel into eyes.');
    doNot.push('Do not delay emergency medical care for HF exposure or wait for pain.');
  }
  if (has('water-reactive')) {
    spill.firstActions.push('Tell responders that the spill contains a water-reactive material so they can choose a compatible response.');
    fire.firstActions.push('Identify the exact reactive reagent to emergency responders; suppression depends on the material and product form.');
    doNot.push('Do not apply water to a water-reactive spill or fire. This is not a prohibition on emergency eyewash or safety-shower use for people.');
  }
  if (has('alkali-metal')) {
    fire.specializedMaterials.push('Material-compatible Class D extinguishing agent for trained responders; confirm against the exact metal and SDS Section 5.');
    doNot.push('Do not use ordinary ABC or CO₂ extinguishers on alkali-metal fires unless the material-specific plan explicitly specifies a compatible agent.');
  }
  if (has('acute-toxic') || has('bromine')) {
    spill.firstActions.push('Evacuate and keep others out; report a potentially toxic release to emergency responders.');
    exposure.firstActions.push('Tell emergency responders the exact substance and exposure route. Move to fresh air only when safe; do not enter a contaminated area to rescue someone.');
  }
  if (has('cyanide') || has('sulfide') || has('azide')) {
    doNot.push('Do not acidify spills or residues of cyanide, sulfide, or azide salts.');
  }
  if (has('mercury')) {
    spill.specializedMaterials.push('Mercury spill kit for authorized responders following the institutional protocol.');
    doNot.push('Do not vacuum or sweep mercury.');
  }
  if (has('peroxide-former')) {
    spill.firstActions.push('If an old ether or other peroxide-former has crystals, deposits, or an uncertain history, isolate the area and call EHS.');
    doNot.push('Do not handle, open, or move an aged or suspect peroxide-former container.');
  }
  if (has('oxidizer')) {
    doNot.push('Do not use combustible cleanup materials on oxidizer spills.');
  }
  if (has('flammable')) {
    spill.firstActions.push('Warn responders that flammable vapors may be present; leave ignition control to responders if entering the area would be unsafe.');
    doNot.push('Do not operate switches or create sparks in a possible flammable vapor area.');
  }
  return { spill, exposure, fire, doNot };
}

export const CHEMICALS: Chemical[] = records.map(([
  id, name, formula, cas, aliases, category, storageGroup, wasteStream,
  ghsPictograms, ghsHazardClasses, signalWord, incompatibilityTags,
]) => ({
  id, name, formula, cas, aliases, category, storageGroup, wasteStream,
  ghsPictograms, ghsHazardClasses, signalWord, incompatibilityTags,
  ppe: personalProtection(id, incompatibilityTags, ghsPictograms),
  emergencyProfile: emergencyProfile(incompatibilityTags),
  exposureLimitNote,
}));

export const EXPERIMENT_PRESETS: ExperimentPreset[] = [
  {
    id: 'phosphate-buffer', name: 'Prepare a phosphate buffer',
    description: 'Lower-hazard example: dissolve phosphate salts in water under a teaching SOP.',
    input: { description: 'Prepare a phosphate buffer.', quantities: [
      { chemicalId: 'monosodium-phosphate', amount: 1, unit: 'g' },
      { chemicalId: 'disodium-phosphate', amount: 1, unit: 'g' },
      { chemicalId: 'water', amount: 50, unit: 'mL' },
    ], heating: false, pressure: false, openFlame: false, scale: 'bench' },
  },
  {
    id: 'acid-base-titration', name: 'Acid–base titration',
    description: 'Compare concentrate hazards with the actual dilute titration reagents and their SDS.',
    input: { description: 'Screen dilute acid/base titration reagents conservatively using representative records.', quantities: [
      { chemicalId: 'hydrochloric-acid', amount: 10, unit: 'mL' },
      { chemicalId: 'sodium-hydroxide', amount: 10, unit: 'mL' },
    ], heating: false, pressure: false, openFlame: false, scale: 'microscale' },
  },
  {
    id: 'chromatography', name: 'Thin-layer chromatography',
    description: 'Screen flammable eluent handling and contaminated solid waste.',
    input: { description: 'Plan a teaching-lab TLC run using silica and a flammable eluent.', quantities: [
      { chemicalId: 'ethyl-acetate', amount: 10, unit: 'mL' },
      { chemicalId: 'heptane', amount: 10, unit: 'mL' },
      { chemicalId: 'silica', amount: 1, unit: 'g' },
    ], heating: false, pressure: false, openFlame: false, scale: 'microscale' },
  },
  {
    id: 'recrystallization', name: 'Recrystallization planning',
    description: 'Review flammable-solvent heating controls before instructor approval.',
    input: { description: 'Screen heated-solvent recrystallization of an organic solid.', quantities: [
      { chemicalId: 'benzoic-acid', amount: 2, unit: 'g' },
      { chemicalId: 'ethanol', amount: 25, unit: 'mL' },
    ], heating: true, pressure: false, openFlame: false, scale: 'bench' },
  },
];
