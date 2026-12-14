// Full-Feature CDISC USDM v4.0.0 Reference Scenarios
// Populates ALL major USDM v4.0.0 classes and optional fields for comprehensive parser, CORE, and workflow testing.

import { CDISC_CODE_SYSTEM, CDISC_CT_VERSION } from './usdm-ct.js';
import { USDM_VERSION } from './usdm-schema.js';
import { buildUsdmJson } from './usdm-builder.js';
import { TEMPLATES } from './usdm-templates.js';

function createIdFactory(prefixStart = 500) {
  const c = {};
  return (type) => {
    c[type] = (c[type] || prefixStart) + 1;
    return `${type}_${c[type]}`;
  };
}

function enrichToFullFeature(baseJson, options = {}) {
  const json = structuredClone(baseJson);
  const nextId = createIdFactory(500);

  const code = (c, decode, sys = CDISC_CODE_SYSTEM, ver = CDISC_CT_VERSION) => ({
    id: nextId('Code'),
    extensionAttributes: [],
    code: c,
    codeSystem: sys,
    codeSystemVersion: ver,
    decode,
    instanceType: 'Code'
  });

  const alias = (c, decode, sys = CDISC_CODE_SYSTEM, ver = CDISC_CT_VERSION) => ({
    id: nextId('AliasCode'),
    extensionAttributes: [],
    standardCode: code(c, decode, sys, ver),
    standardCodeAliases: [],
    instanceType: 'AliasCode'
  });

  const qty = (val, unitCode, unitDecode) => ({
    id: nextId('Quantity'),
    extensionAttributes: [],
    value: val,
    unit: unitCode ? alias(unitCode, unitDecode) : null,
    instanceType: 'Quantity'
  });

  const study = json.study;
  const ver = study.versions[0];
  const design = ver.studyDesigns[0];
  const sponsorOrg = ver.organizations[0];

  // 1. Legal Address & Managed StudySite on Sponsor Organization (CORE DDF00045 compliant)
  sponsorOrg.legalAddress = {
    id: nextId('Address'),
    extensionAttributes: [],
    text: '100 Clinical Innovation Way, Cambridge, MA 02142, USA',
    lines: ['100 Clinical Innovation Way'],
    city: 'Cambridge',
    district: 'Middlesex',
    state: 'MA',
    postalCode: '02142',
    country: code('USA', 'United States of America', 'ISO 3166 1 alpha3', '2020-08'),
    instanceType: 'Address'
  };

  const siteId = nextId('StudySite');
  sponsorOrg.managedSites = [{
    id: siteId,
    extensionAttributes: [],
    name: 'SITE_001',
    label: 'Boston Clinical Research Center',
    description: 'Primary academic clinical trial site',
    country: code('USA', 'United States of America', 'ISO 3166 1 alpha3', '2020-08'),
    instanceType: 'StudySite'
  }];

  // Add CRO & Regulatory Agency Organizations
  const croOrgId = nextId('Organization');
  const regAgencyOrgId = nextId('Organization');
  ver.organizations.push(
    {
      id: croOrgId,
      extensionAttributes: [],
      name: 'GlobalTrials CRO',
      label: 'GlobalTrials Contract Research Organization',
      type: code('C54148', 'Contract Research Organization'),
      identifierScheme: 'DUNS',
      identifier: '099887766',
      legalAddress: {
        id: nextId('Address'),
        extensionAttributes: [],
        text: '45 Research Park Blvd, Raleigh, NC 27606, USA',
        lines: ['45 Research Park Blvd'],
        city: 'Raleigh',
        district: 'Wake',
        state: 'NC',
        postalCode: '27606',
        country: code('USA', 'United States of America', 'ISO 3166 1 alpha3', '2020-08'),
        instanceType: 'Address'
      },
      managedSites: [],
      instanceType: 'Organization'
    },
    {
      id: regAgencyOrgId,
      extensionAttributes: [],
      name: 'EMA',
      label: 'European Medicines Agency',
      type: code('C188863', 'Regulatory Agency'),
      identifierScheme: 'EU-CT',
      identifier: 'EMA-REG',
      legalAddress: null,
      managedSites: [],
      instanceType: 'Organization'
    }
  );

  // 2. Business Therapeutic Areas & Reference Identifiers
  ver.businessTherapeuticAreas = [
    code('BU_CLIN_DEV', options.businessUnit || 'Global Clinical Development', 'SPONSOR', '1.0')
  ];
  ver.referenceIdentifiers = [
    {
      id: nextId('ReferenceIdentifier'),
      extensionAttributes: [],
      text: options.pipId || 'EMEA-002941-PIP01-26',
      scopeId: regAgencyOrgId,
      type: code('C215674', 'Pediatric Investigation Plan'),
      instanceType: 'ReferenceIdentifier'
    }
  ];

  // 3. Additional Titles (Public & Scientific)
  ver.titles.push(
    {
      id: nextId('StudyTitle'),
      extensionAttributes: [],
      text: options.publicTitle || `Public Summary: ${study.label}`,
      type: code('C207617', 'Public Study Title'),
      instanceType: 'StudyTitle'
    },
    {
      id: nextId('StudyTitle'),
      extensionAttributes: [],
      text: options.scientificTitle || `Scientific Title: ${study.label}`,
      type: code('C207618', 'Scientific Study Title'),
      instanceType: 'StudyTitle'
    }
  );

  // 4. Effective GovernanceDate with Country Scope
  ver.dateValues.push({
    id: nextId('GovernanceDate'),
    extensionAttributes: [],
    name: 'PROTOCOL_EFFECTIVE_DATE',
    label: 'Protocol Effective Date',
    description: 'Date protocol became effective for site activation',
    type: code('C215663', 'Effective Date'),
    dateValue: '2026-04-01',
    geographicScopes: [{
      id: nextId('GeographicScope'),
      extensionAttributes: [],
      type: code('C25464', 'Country'),
      code: alias('USA', 'United States of America', 'ISO 3166 1 alpha3', '2020-08'),
      instanceType: 'GeographicScope'
    }],
    instanceType: 'GovernanceDate'
  });

  // 5. Abbreviations (CORE DDF00170/DDF00171 unique)
  ver.abbreviations = [
    { id: nextId('Abbreviation'), extensionAttributes: [], abbreviatedText: 'AE', expandedText: 'Adverse Event', notes: [], instanceType: 'Abbreviation' },
    { id: nextId('Abbreviation'), extensionAttributes: [], abbreviatedText: 'ECG', expandedText: 'Electrocardiogram', notes: [], instanceType: 'Abbreviation' },
    { id: nextId('Abbreviation'), extensionAttributes: [], abbreviatedText: 'ITT', expandedText: 'Intent-to-Treat', notes: [], instanceType: 'Abbreviation' },
    { id: nextId('Abbreviation'), extensionAttributes: [], abbreviatedText: 'SAE', expandedText: 'Serious Adverse Event', notes: [], instanceType: 'Abbreviation' },
    { id: nextId('Abbreviation'), extensionAttributes: [], abbreviatedText: 'SoA', expandedText: 'Schedule of Activities', notes: [], instanceType: 'Abbreviation' }
  ];

  // 6. StudyRoles with AssignedPerson & Masking
  ver.roles = [
    {
      id: nextId('StudyRole'),
      extensionAttributes: [],
      name: 'ROLE_PI',
      label: 'Principal Investigator',
      description: 'Lead clinical investigator responsible for study conduct',
      code: code('C19924', 'Principal investigator'),
      appliesToIds: [ver.id],
      assignedPersons: [{
        id: nextId('AssignedPerson'),
        extensionAttributes: [],
        name: 'PERSON_PI',
        label: 'Dr. Elena Rostova, MD',
        description: 'Lead Study Investigator',
        personName: {
          id: nextId('PersonName'),
          extensionAttributes: [],
          text: 'Dr. Elena Rostova, MD',
          familyName: 'Rostova',
          givenNames: ['Elena'],
          prefixes: ['Dr.'],
          suffixes: ['MD'],
          instanceType: 'PersonName'
        },
        jobTitle: 'Chief of Clinical Research',
        organizationId: sponsorOrg.id,
        instanceType: 'AssignedPerson'
      }],
      organizationIds: [sponsorOrg.id],
      masking: {
        id: nextId('Masking'),
        extensionAttributes: [],
        text: options.isBlinded ? 'Investigator is blinded to treatment assignment.' : 'Open-label study; investigator is unblinded.',
        isMasked: Boolean(options.isBlinded),
        instanceType: 'Masking'
      },
      notes: [],
      instanceType: 'StudyRole'
    },
    {
      id: nextId('StudyRole'),
      extensionAttributes: [],
      name: 'ROLE_DSMB',
      label: 'Data Safety Monitoring Board',
      description: 'Independent committee reviewing interim safety data',
      code: code('C142489', 'Data Safety Monitoring Board'),
      appliesToIds: [design.id],
      assignedPersons: [],
      organizationIds: [croOrgId],
      masking: {
        id: nextId('Masking'),
        extensionAttributes: [],
        text: 'DSMB may review unblinded interim safety summaries.',
        isMasked: false,
        instanceType: 'Masking'
      },
      notes: [],
      instanceType: 'StudyRole'
    }
  ];

  // 7. Rich AdministrableProduct (Ingredients, Substance, Strength, Properties, Identifiers) + MedicalDevice + ProductOrganizationRole
  if (ver.administrableProducts.length > 0) {
    const prod = ver.administrableProducts[0];
    prod.identifiers = [{
      id: nextId('AdministrableProductIdentifier'),
      extensionAttributes: [],
      text: 'NDC-54321-050-01',
      scopeId: sponsorOrg.id,
      instanceType: 'AdministrableProductIdentifier'
    }];
    prod.properties = [{
      id: nextId('AdministrableProductProperty'),
      extensionAttributes: [],
      name: 'PROP_PH',
      text: 'pH 7.0 +/- 0.2',
      type: code('C45997', 'pH'),
      quantity: qty(7.0, null, null),
      instanceType: 'AdministrableProductProperty'
    }];
    prod.ingredients = [{
      id: nextId('Ingredient'),
      extensionAttributes: [],
      role: code('C82533', 'Active Ingredient'),
      substance: {
        id: nextId('Substance'),
        extensionAttributes: [],
        name: 'ACTIVE_SUBSTANCE_1',
        label: 'Active Pharmaceutical Ingredient',
        description: 'Primary active pharmacologic moiety',
        codes: [code('UNII-9X8Y7Z6W', 'Active Moiety', 'FDA UNII', '2025')],
        strengths: [{
          id: nextId('Strength'),
          extensionAttributes: [],
          name: 'STRENGTH_50MG',
          label: '50 mg per tablet',
          description: 'Unit dosage strength',
          denominator: qty(1, 'C48542', 'Tablet'),
          numerator: qty(50, 'C28253', 'Milligram'),
          instanceType: 'Strength'
        }],
        referenceSubstance: null,
        instanceType: 'Substance'
      },
      instanceType: 'Ingredient'
    }];
  }

  const deviceId = nextId('MedicalDevice');
  ver.medicalDevices = [{
    id: deviceId,
    extensionAttributes: [],
    name: 'DEV_BP_MONITOR',
    label: 'Validated Automated Digital Blood Pressure Monitor',
    description: 'Class II calibrated clinical oscillometric BP device',
    hardwareVersion: 'HW-4.2',
    softwareVersion: 'FW-2.1.0',
    embeddedProductId: null,
    sourcing: code('C215659', 'Centrally Sourced'),
    identifiers: [{
      id: nextId('MedicalDeviceIdentifier'),
      extensionAttributes: [],
      text: 'UDI-00812345678901',
      scopeId: sponsorOrg.id,
      type: code('C112279', 'FDA Unique Device Identification'),
      instanceType: 'MedicalDeviceIdentifier'
    }],
    notes: [],
    instanceType: 'MedicalDevice'
  }];

  ver.productOrganizationRoles = [{
    id: nextId('ProductOrganizationRole'),
    extensionAttributes: [],
    name: 'POR_MANUFACTURER',
    label: 'Product Manufacturer',
    description: 'GMP clinical trial material manufacturer',
    code: code('C25392', 'Manufacturer'),
    appliesToIds: ver.administrableProducts.length ? [ver.administrableProducts[0].id] : [deviceId],
    organizationId: sponsorOrg.id,
    instanceType: 'ProductOrganizationRole'
  }];

  // 8. BiomedicalConcepts, BiomedicalConceptCategories, BiomedicalConceptSurrogates
  const bcSbpId = nextId('BiomedicalConcept');
  const bcHrId = nextId('BiomedicalConcept');
  const bcCatId = nextId('BiomedicalConceptCategory');
  const bcSurrId = nextId('BiomedicalConceptSurrogate');

  ver.biomedicalConcepts = [
    {
      id: bcSbpId,
      extensionAttributes: [],
      name: 'BC_SYSBP',
      label: 'Systolic Blood Pressure',
      synonyms: ['SBP'],
      reference: 'https://ncithesaurus.nci.nih.gov/ncitbrowser/ConceptReport.jsp?dictionary=NCI_Thesaurus&code=C25298',
      properties: [{
        id: nextId('BiomedicalConceptProperty'),
        extensionAttributes: [],
        name: 'VSORRES',
        label: 'Result or Finding in Original Units',
        isRequired: true,
        isEnabled: true,
        datatype: 'float',
        responseCodes: [{
          id: nextId('ResponseCode'),
          extensionAttributes: [],
          name: 'RC_MMHG',
          isEnabled: true,
          code: code('C49670', 'mmHg'),
          instanceType: 'ResponseCode'
        }],
        code: alias('C70856', 'Observation Result'),
        instanceType: 'BiomedicalConceptProperty'
      }],
      code: alias('C25298', 'Systolic Blood Pressure'),
      notes: [],
      instanceType: 'BiomedicalConcept'
    },
    {
      id: bcHrId,
      extensionAttributes: [],
      name: 'BC_HR',
      label: 'Heart Rate',
      synonyms: ['Pulse Rate'],
      reference: 'https://ncithesaurus.nci.nih.gov/ncitbrowser/ConceptReport.jsp?dictionary=NCI_Thesaurus&code=C49677',
      properties: [{
        id: nextId('BiomedicalConceptProperty'),
        extensionAttributes: [],
        name: 'HR_VAL',
        label: 'Heart Rate Value',
        isRequired: true,
        isEnabled: true,
        datatype: 'integer',
        responseCodes: [{
          id: nextId('ResponseCode'),
          extensionAttributes: [],
          name: 'RC_BPM',
          isEnabled: true,
          code: code('C49673', 'beats/min'),
          instanceType: 'ResponseCode'
        }],
        code: alias('C70856', 'Observation Result'),
        instanceType: 'BiomedicalConceptProperty'
      }],
      code: alias('C49677', 'Heart Rate'),
      notes: [],
      instanceType: 'BiomedicalConcept'
    }
  ];

  ver.bcCategories = [{
    id: bcCatId,
    extensionAttributes: [],
    name: 'BC_CAT_VITALS',
    label: 'Vital Signs Panel',
    description: 'Core cardiovascular vital signs biomedical concepts',
    childIds: [],
    memberIds: [bcSbpId, bcHrId],
    code: alias('C49672', 'Vital Signs'),
    notes: [],
    instanceType: 'BiomedicalConceptCategory'
  }];

  ver.bcSurrogates = [{
    id: bcSurrId,
    extensionAttributes: [],
    name: 'BC_SURR_CLINICAL_SCORE',
    label: 'Composite Clinical Symptom Score',
    description: 'Sponsor-specific composite assessment pending CDISC BC publication',
    reference: 'SPONSOR_LIB_V1',
    notes: [],
    instanceType: 'BiomedicalConceptSurrogate'
  }];

  // Link BCs to Activities cleanly (without violating CORE DDF00076)
  if (design.activities.length >= 2) {
    design.activities[1].bcCategoryIds = [bcCatId];
  }
  if (design.activities.length >= 3) {
    design.activities[2].bcSurrogateIds = [bcSurrId];
  }

  // 9. SyntaxTemplateDictionary, Condition, CommentAnnotation Notes
  const dictId = nextId('SyntaxTemplateDictionary');
  ver.dictionaries = [{
    id: dictId,
    extensionAttributes: [],
    name: 'DICT_PROTOCOL_VARS',
    label: 'Protocol Parameter Dictionary',
    description: 'Parameter substitution mappings for syntax templates',
    parameterMaps: [{
      id: nextId('ParameterMap'),
      extensionAttributes: [],
      tag: 'TARGET_AGE_MIN',
      reference: '18 years',
      instanceType: 'ParameterMap'
    }],
    instanceType: 'SyntaxTemplateDictionary'
  }];

  ver.conditions = [{
    id: nextId('Condition'),
    extensionAttributes: [],
    name: 'COND_FASTING',
    label: 'Fasting Prerequisite',
    description: 'Participant must fast at least 8 hours prior to laboratory blood draw',
    text: 'Subject has fasted for >= 8 hours prior to venipuncture.',
    dictionaryId: dictId,
    contextIds: design.activities[0] ? [design.activities[0].id] : [],
    appliesToIds: design.encounters[0] ? [design.encounters[0].id] : [],
    notes: [],
    instanceType: 'Condition'
  }];

  ver.notes = [{
    id: nextId('CommentAnnotation'),
    extensionAttributes: [],
    text: 'Full-feature CDISC USDM v4.0.0 reference payload with all optional modules populated for downstream integration testing.',
    codes: [code('C42614', 'Name')],
    instanceType: 'CommentAnnotation'
  }];

  // 10. AnalysisPopulations, Estimands (with IntercurrentEvent), BiospecimenRetentions, StudyCohorts
  const apIttId = nextId('AnalysisPopulation');
  const apSafetyId = nextId('AnalysisPopulation');
  design.analysisPopulations = [
    {
      id: apIttId,
      extensionAttributes: [],
      name: 'AP_ITT',
      label: 'Intent-to-Treat (ITT) Population',
      description: 'All randomized participants analyzed according to assigned arm',
      text: 'All randomized participants regardless of protocol adherence.',
      subsetOfIds: [],
      notes: [],
      instanceType: 'AnalysisPopulation'
    },
    {
      id: apSafetyId,
      extensionAttributes: [],
      name: 'AP_SAFETY',
      label: 'Safety Analysis Set',
      description: 'All participants who received at least one dose of study intervention',
      text: 'All enrolled participants receiving >= 1 dose of study treatment.',
      subsetOfIds: [apIttId],
      notes: [],
      instanceType: 'AnalysisPopulation'
    }
  ];

  const firstEndpointId = design.objectives?.[0]?.endpoints?.[0]?.id;
  if (firstEndpointId) {
    design.estimands = [{
      id: nextId('Estimand'),
      extensionAttributes: [],
      name: 'EST_PRIMARY',
      label: 'Primary Treatment Policy Estimand',
      description: 'ICH E9(R1) primary estimand for clinical efficacy',
      populationSummary: 'Difference in mean change from baseline between treatment and control arms',
      analysisPopulationId: apIttId,
      interventionIds: ver.studyInterventions.map(i => i.id),
      variableOfInterestId: firstEndpointId,
      intercurrentEvents: [{
        id: nextId('IntercurrentEvent'),
        extensionAttributes: [],
        name: 'ICE_DISCONT',
        label: 'Treatment Discontinuation',
        description: 'Early permanent discontinuation of assigned intervention',
        text: 'Participant discontinues study treatment prior to primary assessment.',
        dictionaryId: null,
        strategy: 'Treatment Policy Strategy: all post-discontinuation measurements are included in the primary analysis.',
        notes: [],
        instanceType: 'IntercurrentEvent'
      }],
      notes: [],
      instanceType: 'Estimand'
    }];
  }

  design.biospecimenRetentions = [{
    id: nextId('BiospecimenRetention'),
    extensionAttributes: [],
    name: 'BIOSPEC_SERUM',
    label: 'Exploratory Biomarker Serum Retention',
    description: 'Frozen serum aliquots retained for 5 years for exploratory biomarker assays',
    isRetained: true,
    includesDNA: false,
    instanceType: 'BiospecimenRetention'
  }];

  design.population.cohorts = [{
    id: nextId('StudyCohort'),
    extensionAttributes: [],
    name: 'COHORT_MAIN',
    label: 'Primary Adult Cohort',
    description: 'Main adult study cohort stratified by baseline severity',
    includesHealthySubjects: design.population.includesHealthySubjects,
    plannedEnrollmentNumber: design.population.plannedEnrollmentNumber ? structuredClone(design.population.plannedEnrollmentNumber) : qty(100, null, null),
    plannedCompletionNumber: qty(90, null, null),
    plannedSex: [],
    criterionIds: design.eligibilityCriteria.map(c => c.id),
    plannedAge: null,
    notes: [],
    characteristics: [{
      id: nextId('Characteristic'),
      extensionAttributes: [],
      name: 'CHAR_BASELINE_STAGE',
      label: 'Baseline Disease Severity',
      description: 'Stratified baseline disease characteristic',
      text: 'Participants stratified by baseline clinical severity score.',
      dictionaryId: null,
      notes: [],
      instanceType: 'Characteristic'
    }],
    indicationIds: design.indications.map(i => i.id),
    instanceType: 'StudyCohort'
  }];
  // Fix duplicate ID on cloned plannedEnrollmentNumber
  if (design.population.cohorts[0].plannedEnrollmentNumber) {
    design.population.cohorts[0].plannedEnrollmentNumber.id = nextId('Quantity');
  }

  // 11. StudyAmendment with Impact & SubjectEnrollment
  const docVerId = ver.documentVersionIds[0] || design.id;
  const amend1Id = nextId('StudyAmendment');
  ver.amendments = [{
    id: amend1Id,
    extensionAttributes: [],
    name: 'AMEND_REF_1',
    label: 'Substantial Amendment 1',
    description: 'Comprehensive protocol amendment with impact and enrollment tracking',
    number: '1',
    summary: 'Updated safety monitoring schedule and added exploratory biomarker collection.',
    primaryReason: {
      id: nextId('StudyAmendmentReason'),
      extensionAttributes: [],
      code: code('C207609', 'New Safety Information Available'),
      otherReason: null,
      instanceType: 'StudyAmendmentReason'
    },
    secondaryReasons: [{
      id: nextId('StudyAmendmentReason'),
      extensionAttributes: [],
      code: code('C207604', 'Investigator/Site Feedback'),
      otherReason: null,
      instanceType: 'StudyAmendmentReason'
    }],
    changes: [{
      id: nextId('StudyChange'),
      extensionAttributes: [],
      name: 'CHANGE_SAFETY_1',
      label: 'Added ECG Safety Check',
      description: 'Added mid-study 12-lead ECG safety assessment',
      summary: 'Added ECG at Week 4 visit',
      rationale: 'Enhanced cardiac safety surveillance',
      changedSections: [{
        id: nextId('DocumentContentReference'),
        extensionAttributes: [],
        sectionNumber: '8.2',
        sectionTitle: 'Safety Assessments',
        appliesToId: docVerId,
        instanceType: 'DocumentContentReference'
      }],
      instanceType: 'StudyChange'
    }],
    impacts: [{
      id: nextId('StudyAmendmentImpact'),
      extensionAttributes: [],
      type: code('C215665', 'Study Subject Safety'),
      text: 'Adds one additional non-invasive ECG check to strengthen participant safety monitoring.',
      isSubstantial: true,
      notes: [],
      instanceType: 'StudyAmendmentImpact'
    }],
    geographicScopes: [{
      id: nextId('GeographicScope'),
      extensionAttributes: [],
      type: code('C68846', 'Global'),
      code: null,
      instanceType: 'GeographicScope'
    }],
    enrollments: [{
      id: nextId('SubjectEnrollment'),
      extensionAttributes: [],
      name: 'ENROLL_AT_AMEND_1',
      label: 'Enrollment at Amendment 1',
      description: 'Number of subjects enrolled globally when Amendment 1 was approved',
      quantity: qty(42, null, null),
      forGeographicScope: null,
      forStudyCohortId: design.population.cohorts[0].id,
      forStudySiteId: siteId,
      instanceType: 'SubjectEnrollment'
    }],
    dateValues: [],
    previousId: null,
    notes: [],
    instanceType: 'StudyAmendment'
  }];

  // 12. Optional Decision Branching (ScheduledDecisionInstance) for Adaptive scenario
  if (options.includeDecisionBranch && design.scheduleTimelines.length > 0) {
    const tl = design.scheduleTimelines[0];
    if (tl.instances.length >= 2) {
      const decId = nextId('ScheduledDecisionInstance');
      const targetA = tl.instances[1].id;
      const targetB = tl.instances[tl.instances.length - 1].id;
      tl.instances.push({
        id: decId,
        extensionAttributes: [],
        name: 'DECISION_INTERIM_CHECK',
        label: 'Interim Safety & Responder Gate',
        description: 'Adaptive decision gate routing responders to Period 2 or non-responders to Follow-Up',
        defaultConditionId: targetA,
        epochId: design.epochs[0]?.id || null,
        conditionAssignments: [
          {
            id: nextId('ConditionAssignment'),
            extensionAttributes: [],
            condition: 'Responder criteria met and no Grade >= 3 toxicity',
            conditionTargetId: targetA,
            instanceType: 'ConditionAssignment'
          },
          {
            id: nextId('ConditionAssignment'),
            extensionAttributes: [],
            condition: 'Grade >= 3 DLT or early withdrawal',
            conditionTargetId: targetB,
            instanceType: 'ConditionAssignment'
          }
        ],
        instanceType: 'ScheduledDecisionInstance'
      });
    }
  }

  // 13. Multi-section ICH M11 NarrativeContent linked list
  if (study.documentedBy.length > 0 && study.documentedBy[0].versions.length > 0) {
    const docVer = study.documentedBy[0].versions[0];
    const nci2Id = nextId('NarrativeContentItem');
    const nci3Id = nextId('NarrativeContentItem');
    ver.narrativeContentItems.push(
      { id: nci2Id, extensionAttributes: [], name: 'NCI_OBJECTIVES', text: '<p>Primary and secondary clinical objectives and ICH E9(R1) estimands.</p>', instanceType: 'NarrativeContentItem' },
      { id: nci3Id, extensionAttributes: [], name: 'NCI_SOA', text: '<p>Schedule of Activities covering screening, treatment, and safety follow-up visits.</p>', instanceType: 'NarrativeContentItem' }
    );
    const nc1 = docVer.contents[0];
    const nc2Id = nextId('NarrativeContent');
    const nc3Id = nextId('NarrativeContent');
    if (nc1) nc1.nextId = nc2Id;
    docVer.contents.push(
      {
        id: nc2Id,
        extensionAttributes: [],
        name: 'NC_2',
        sectionNumber: '2',
        sectionTitle: 'Objectives, Endpoints, and Estimands',
        displaySectionNumber: true,
        displaySectionTitle: true,
        childIds: [],
        previousId: nc1 ? nc1.id : null,
        nextId: nc3Id,
        contentItemId: nci2Id,
        instanceType: 'NarrativeContent'
      },
      {
        id: nc3Id,
        extensionAttributes: [],
        name: 'NC_3',
        sectionNumber: '3',
        sectionTitle: 'Schedule of Activities',
        displaySectionNumber: true,
        displaySectionTitle: true,
        childIds: [],
        previousId: nc2Id,
        nextId: null,
        contentItemId: nci3Id,
        instanceType: 'NarrativeContent'
      }
    );
  }

  json.usdmVersion = USDM_VERSION;
  return json;
}

export const REFERENCE_SCENARIOS = [
  {
    id: 'ref_full_interventional',
    filename: 'ref_01_full_interventional_usdm_v4.json',
    title: 'Complete Interventional Reference (All Features)',
    badge: 'Full-Feature · 55+ Classes',
    summary: 'Every major USDM v4.0.0 class populated: Estimands & IntercurrentEvents, BiomedicalConcepts & Categories, AdministrableProducts with Ingredients/Strengths, MedicalDevices, StudyRoles & Masking, Addresses & Sites, Abbreviations, Biospecimens, Amendments with Impacts & Enrollment, and ICH M11 Narrative.',
    highlights: ['55+ USDM Classes', 'Estimands & BCs', 'IMP + Device', 'CORE Verified'],
    buildJson: () => {
      const base = buildUsdmJson(TEMPLATES[0].createState());
      return enrichToFullFeature(base, { isBlinded: true, businessUnit: 'Cardiovascular Development' });
    }
  },
  {
    id: 'ref_full_observational',
    filename: 'ref_02_full_observational_rwd_usdm_v4.json',
    title: 'Complete Observational RWD Reference (All Features)',
    badge: 'Full-Feature · Observational',
    summary: 'Complete ObservationalStudyDesign reference with timePerspective, samplingMethod, Real-World Data cohorts, Characteristics, Estimands, BiomedicalConcepts, StudyRoles, Sites, Abbreviations, Amendments, and full longitudinal SoA.',
    highlights: ['ObservationalStudyDesign', 'RWD Cohorts', 'Estimands & BCs', 'CORE Verified'],
    buildJson: () => {
      const base = buildUsdmJson(TEMPLATES[3].createState());
      return enrichToFullFeature(base, { isBlinded: false, businessUnit: 'Real-World Evidence & Epidemiology' });
    }
  },
  {
    id: 'ref_full_adaptive_branching',
    filename: 'ref_03_full_crossover_branching_usdm_v4.json',
    title: 'Complete Crossover + Adaptive Branching Reference',
    badge: 'Full-Feature · Decision Gate',
    summary: 'Complex 2x2 Crossover + Washout reference study featuring ScheduledDecisionInstance & ConditionAssignment branching, MedicalDevice + IMP, Estimands, BiomedicalConcepts, Roles, Amendments, and multi-section ICH M11 protocol.',
    highlights: ['Decision Branching', '2x2 Crossover', 'Washout Cells', 'CORE Verified'],
    buildJson: () => {
      const base = buildUsdmJson(TEMPLATES[2].createState());
      return enrichToFullFeature(base, { isBlinded: false, includeDecisionBranch: true, businessUnit: 'Clinical Pharmacology & Translational Medicine' });
    }
  }
];
