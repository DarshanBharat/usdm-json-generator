// Official CDISC USDM v4.0.0 Controlled Terminology Catalog
// Sourced from cdisc-org/DDF-RA v4.0.0 Deliverables/CT/USDM_CT.xlsx and CDISC NCI Thesaurus CT (2025-09-26)

export const CDISC_CODE_SYSTEM = 'http://www.cdisc.org';
export const CDISC_CT_VERSION = '2025-09-26';

export const CT = {
  studyType: [
    { code: 'C98388', decode: 'Interventional Study' },
    { code: 'C16084', decode: 'Observational Study' }
  ],
  studyPhase: [
    { code: 'C15600', decode: 'Phase I Trial' },
    { code: 'C15693', decode: 'Phase I/II Trial' },
    { code: 'C15601', decode: 'Phase II Trial' },
    { code: 'C15694', decode: 'Phase II/III Trial' },
    { code: 'C15602', decode: 'Phase III Trial' },
    { code: 'C15603', decode: 'Phase IV Trial' },
    { code: 'C48660', decode: 'Not Applicable' }
  ],
  interventionalModel: [
    { code: 'C82639', decode: 'Parallel Study' },
    { code: 'C82637', decode: 'Crossover Study' },
    { code: 'C82638', decode: 'Factorial Study' },
    { code: 'C82640', decode: 'Single Group Study' },
    { code: 'C142568', decode: 'Sequential Assignment' }
  ],
  observationalModel: [
    { code: 'C15208', decode: 'Cohort Study' },
    { code: 'C15197', decode: 'Case-Control Study' },
    { code: 'C15362', decode: 'Case-Only Study' },
    { code: 'C53310', decode: 'Cross-Sectional Study' }
  ],
  timePerspective: [
    { code: 'C142646', decode: 'Prospective' },
    { code: 'C142674', decode: 'Retrospective' },
    { code: 'C53310', decode: 'Cross-Sectional' }
  ],
  samplingMethod: [
    { code: 'C142643', decode: 'Probability Sample' },
    { code: 'C142615', decode: 'Non-Probability Sample' }
  ],
  blindingSchema: [
    { code: 'C15228', decode: 'Double Blind Study' },
    { code: 'C49659', decode: 'Open Label Study' },
    { code: 'C28233', decode: 'Single Blind Study' }
  ],
  characteristics: [
    { code: 'C46079', decode: 'Randomized' },
    { code: 'C217005', decode: 'Multicentre' },
    { code: 'C217004', decode: 'Single-Centre' },
    { code: 'C217007', decode: 'Multiple Countries' },
    { code: 'C217006', decode: 'Single Country' },
    { code: 'C98704', decode: 'Adaptive' },
    { code: 'C25689', decode: 'Stratification' },
    { code: 'C147145', decode: 'Stratified Randomisation' },
    { code: 'C207613', decode: 'Extension' }
  ],
  intentTypes: [
    { code: 'C49656', decode: 'Treatment Study' },
    { code: 'C49657', decode: 'Prevention Study' },
    { code: 'C49654', decode: 'Diagnostic Study' },
    { code: 'C49655', decode: 'Supportive Care Study' },
    { code: 'C15714', decode: 'Basic Research' }
  ],
  interventionalSubTypes: [
    { code: 'C49666', decode: 'Efficacy Study' },
    { code: 'C49667', decode: 'Safety Study' },
    { code: 'C49663', decode: 'Pharmacokinetic Study' },
    { code: 'C49662', decode: 'Pharmacodynamic Study' },
    { code: 'C49665', decode: 'Bio-equivalence Study' }
  ],
  observationalSubTypes: [
    { code: 'C215675', decode: 'Disease Prevalence' },
    { code: 'C215653', decode: 'Disease Incidence' },
    { code: 'C215655', decode: 'Disease Prognosis' },
    { code: 'C215656', decode: 'Drug Utilization' },
    { code: 'C49667', decode: 'Safety' },
    { code: 'C215658', decode: 'Disease Etiology' }
  ],
  armType: [
    { code: 'C174266', decode: 'Investigational Arm' },
    { code: 'C174267', decode: 'Active Comparator Arm' },
    { code: 'C174268', decode: 'Placebo Control Arm' },
    { code: 'C174270', decode: 'No Intervention Arm' },
    { code: 'C174269', decode: 'Sham Comparator Arm' }
  ],
  dataOriginType: [
    { code: 'C188866', decode: 'Data Generated Within Study' },
    { code: 'C165830', decode: 'Real World Data' },
    { code: 'C188864', decode: 'Historical Data' },
    { code: 'C176263', decode: 'Synthetic Data' }
  ],
  epochType: [
    { code: 'C202487', decode: 'Screening Epoch' },
    { code: 'C125938', decode: 'Baseline Epoch' },
    { code: 'C101526', decode: 'Treatment Epoch' },
    { code: 'C42872', decode: 'Washout Period' },
    { code: 'C202578', decode: 'Follow-Up Epoch' }
  ],
  encounterType: [
    { code: 'C25716', decode: 'Visit' }
  ],
  environmentalSetting: [
    { code: 'C211570', decode: 'Clinic' },
    { code: 'C16281', decode: 'Ambulatory Care Facility' },
    { code: 'C19326', decode: 'Hospital' },
    { code: 'C18002', decode: 'Home' }
  ],
  contactMode: [
    { code: 'C175574', decode: 'In Person' },
    { code: 'C171537', decode: 'Telephone Call' },
    { code: 'C175575', decode: 'Remote' }
  ],
  titleType: [
    { code: 'C207616', decode: 'Official Study Title' },
    { code: 'C207615', decode: 'Brief Study Title' },
    { code: 'C207617', decode: 'Public Study Title' },
    { code: 'C207618', decode: 'Scientific Study Title' },
    { code: 'C94108', decode: 'Study Acronym' }
  ],
  organizationType: [
    { code: 'C54149', decode: 'Pharmaceutical Company' },
    { code: 'C93453', decode: 'Clinical Study Registry' },
    { code: 'C188863', decode: 'Regulatory Agency' },
    { code: 'C54148', decode: 'Contract Research Organization' },
    { code: 'C18240', decode: 'Academic Institution' },
    { code: 'C21541', decode: 'Healthcare Facility' }
  ],
  objectiveLevel: [
    { code: 'C85826', decode: 'Primary Objective' },
    { code: 'C85827', decode: 'Secondary Objective' },
    { code: 'C163559', decode: 'Exploratory Objective' }
  ],
  endpointLevel: [
    { code: 'C94496', decode: 'Primary Endpoint' },
    { code: 'C139173', decode: 'Secondary Endpoint' },
    { code: 'C170559', decode: 'Exploratory Endpoint' }
  ],
  eligibilityCategory: [
    { code: 'C25532', decode: 'Inclusion Criteria' },
    { code: 'C25370', decode: 'Exclusion Criteria' }
  ],
  interventionRole: [
    { code: 'C41161', decode: 'Experimental Intervention' },
    { code: 'C753', decode: 'Placebo' },
    { code: 'C68609', decode: 'Active Comparator' },
    { code: 'C165822', decode: 'Background Treatment' },
    { code: 'C165835', decode: 'Rescue Medicine' }
  ],
  interventionType: [
    { code: 'C1909', decode: 'Pharmacologic Substance' },
    { code: 'C307', decode: 'Biological Agent' },
    { code: 'C16830', decode: 'Medical Device' },
    { code: 'C15329', decode: 'Behavioral Intervention' }
  ],
  timingType: [
    { code: 'C201358', decode: 'Fixed Reference' },
    { code: 'C201356', decode: 'After' },
    { code: 'C201357', decode: 'Before' }
  ],
  relativeToFrom: [
    { code: 'C201355', decode: 'Start to Start' },
    { code: 'C201353', decode: 'End to Start' },
    { code: 'C201352', decode: 'End to End' },
    { code: 'C201354', decode: 'Start to End' }
  ],
  governanceDateType: [
    { code: 'C71476', decode: 'Approval Date' },
    { code: 'C215663', decode: 'Effective Date' },
    { code: 'C215664', decode: 'Issued Date' }
  ],
  geographicScopeType: [
    { code: 'C68846', decode: 'Global' },
    { code: 'C25464', decode: 'Country' },
    { code: 'C41129', decode: 'Region' }
  ],
  documentType: [
    { code: 'C70817', decode: 'Protocol' }
  ],
  documentStatus: [
    { code: 'C25508', decode: 'Final' },
    { code: 'C25425', decode: 'Approved' },
    { code: 'C85255', decode: 'Draft' }
  ],
  plannedSex: [
    { code: 'C49636', decode: 'Both' },
    { code: 'C16576', decode: 'Female' },
    { code: 'C20197', decode: 'Male' }
  ],
  route: [
    { code: 'C38288', decode: 'Oral' },
    { code: 'C38276', decode: 'Intravenous' },
    { code: 'C38299', decode: 'Subcutaneous' },
    { code: 'C38305', decode: 'Transdermal' }
  ],
  frequency: [
    { code: 'C25473', decode: 'Daily' },
    { code: 'C64496', decode: 'Twice Daily' },
    { code: 'C67069', decode: 'Weekly' },
    { code: 'C64576', decode: 'Once' }
  ],
  unit: [
    { code: 'C29848', decode: 'Year' },
    { code: 'C28253', decode: 'Milligram' },
    { code: 'C25301', decode: 'Day' },
    { code: 'C29844', decode: 'Week' },
    { code: 'C28254', decode: 'Milliliter' }
  ],
  amendmentReason: [
    { code: 'C207605', decode: 'IRB/IEC Feedback' },
    { code: 'C207609', decode: 'New Safety Information Available' },
    { code: 'C207612', decode: 'Regulatory Agency Request To Amend' },
    { code: 'C207604', decode: 'Investigator/Site Feedback' },
    { code: 'C207611', decode: 'Recruitment Difficulty' }
  ]
};

export function findCT(listName, code) {
  const list = CT[listName] || [];
  return list.find(item => item.code === code) || list[0] || { code, decode: code };
}

export function getAllValidCodes() {
  const set = new Map();
  for (const list of Object.values(CT)) {
    for (const item of list) {
      set.set(item.code, item.decode);
    }
  }
  return set;
}
