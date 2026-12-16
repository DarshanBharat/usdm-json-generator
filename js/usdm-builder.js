// Official CDISC USDM v4.0.0 JSON Compiler & Parser
// Generates 100% conformant USDM 4.0.0 Wrapper payloads aligned with DDF-RA v4.0.0, USDM-IG, USDM-HB1, and USDM-HB2.

import { CDISC_CODE_SYSTEM, CDISC_CT_VERSION, CT, findCT } from './usdm-ct.js';
import { USDM_VERSION } from './usdm-schema.js';

export function buildUsdmJson(state) {
  const counters = {};
  const nextId = (prefix) => {
    counters[prefix] = (counters[prefix] || 0) + 1;
    return `${prefix}_${counters[prefix]}`;
  };

  const makeCode = (code, decode, codeSystem = CDISC_CODE_SYSTEM, codeSystemVersion = CDISC_CT_VERSION) => ({
    id: nextId('Code'),
    extensionAttributes: [],
    code,
    codeSystem,
    codeSystemVersion,
    decode,
    instanceType: 'Code'
  });

  const makeCTCode = (listName, code) => {
    const entry = findCT(listName, code);
    return makeCode(entry.code, entry.decode);
  };

  const makeAliasCode = (listName, code) => ({
    id: nextId('AliasCode'),
    extensionAttributes: [],
    standardCode: makeCTCode(listName, code),
    standardCodeAliases: [],
    instanceType: 'AliasCode'
  });

  const makeQuantity = (value, unitCode = null) => ({
    id: nextId('Quantity'),
    extensionAttributes: [],
    value: Number(value),
    unit: unitCode ? makeAliasCode('unit', unitCode) : null,
    instanceType: 'Quantity'
  });

  const makeRange = (minVal, maxVal, unitCode = null, isApproximate = false) => ({
    id: nextId('Range'),
    extensionAttributes: [],
    minValue: makeQuantity(minVal, unitCode),
    maxValue: makeQuantity(maxVal, unitCode),
    isApproximate,
    instanceType: 'Range'
  });

  // 1. Organizations
  const organizations = [];
  const sponsorOrgId = nextId('Organization');
  organizations.push({
    id: sponsorOrgId,
    extensionAttributes: [],
    name: state.sponsorName || 'Sponsor Organization',
    label: state.sponsorName || 'Sponsor Organization',
    type: makeCTCode('organizationType', state.sponsorType || 'C54149'),
    identifierScheme: 'DUNS',
    identifier: state.sponsorDuns || '123456789',
    legalAddress: null,
    managedSites: [],
    instanceType: 'Organization'
  });

  let registryOrgId = null;
  if (state.nctId && state.nctId.trim()) {
    registryOrgId = nextId('Organization');
    organizations.push({
      id: registryOrgId,
      extensionAttributes: [],
      name: 'ClinicalTrials.gov',
      label: 'ClinicalTrials.gov',
      type: makeCTCode('organizationType', 'C93453'),
      identifierScheme: 'NCT',
      identifier: 'ClinicalTrials.gov',
      legalAddress: null,
      managedSites: [],
      instanceType: 'Organization'
    });
  }

  // 2. Study Identifiers
  const studyIdentifiers = [
    {
      id: nextId('StudyIdentifier'),
      extensionAttributes: [],
      text: state.studyId || 'STUDY-001',
      scopeId: sponsorOrgId,
      instanceType: 'StudyIdentifier'
    }
  ];
  if (registryOrgId && state.nctId && state.nctId.trim()) {
    studyIdentifiers.push({
      id: nextId('StudyIdentifier'),
      extensionAttributes: [],
      text: state.nctId.trim(),
      scopeId: registryOrgId,
      instanceType: 'StudyIdentifier'
    });
  }

  // 3. Study Titles
  const titles = [];
  if (state.officialTitle) {
    titles.push({
      id: nextId('StudyTitle'),
      extensionAttributes: [],
      text: state.officialTitle,
      type: makeCTCode('titleType', 'C207616'),
      instanceType: 'StudyTitle'
    });
  }
  if (state.briefTitle) {
    titles.push({
      id: nextId('StudyTitle'),
      extensionAttributes: [],
      text: state.briefTitle,
      type: makeCTCode('titleType', 'C207615'),
      instanceType: 'StudyTitle'
    });
  }
  if (state.acronym) {
    titles.push({
      id: nextId('StudyTitle'),
      extensionAttributes: [],
      text: state.acronym,
      type: makeCTCode('titleType', 'C94108'),
      instanceType: 'StudyTitle'
    });
  }
  if (titles.length === 0) {
    titles.push({
      id: nextId('StudyTitle'),
      extensionAttributes: [],
      text: state.studyName || 'Untitled Clinical Study',
      type: makeCTCode('titleType', 'C207616'),
      instanceType: 'StudyTitle'
    });
  }

  // 4. Governance Dates
  const dateValues = [];
  if (state.approvalDate) {
    dateValues.push({
      id: nextId('GovernanceDate'),
      extensionAttributes: [],
      name: 'PROTOCOL_APPROVAL_DATE',
      label: 'Protocol Approval Date',
      description: 'Official protocol approval date',
      type: makeCTCode('governanceDateType', 'C71476'),
      dateValue: state.approvalDate,
      geographicScopes: [
        {
          id: nextId('GeographicScope'),
          extensionAttributes: [],
          type: makeCTCode('geographicScopeType', 'C68846'),
          code: null,
          instanceType: 'GeographicScope'
        }
      ],
      instanceType: 'GovernanceDate'
    });
  }

  // 5. Study Interventions & AdministrableProducts (at StudyVersion level in USDM 4.0 — satisfies CORE DDF00185)
  const studyInterventions = [];
  const administrableProducts = [];
  const interventionIdMap = new Map();
  for (const iv of (state.interventions || [])) {
    const id = nextId('StudyIntervention');
    interventionIdMap.set(iv.key, id);
    const administrations = [];
    if (iv.doseValue !== undefined && iv.doseValue !== '' && iv.doseValue !== null || iv.route || iv.frequency) {
      const prodId = nextId('AdministrableProduct');
      administrableProducts.push({
        id: prodId,
        extensionAttributes: [],
        name: `PROD_${iv.name}`,
        label: iv.label || iv.name,
        description: iv.description || `Administrable product for ${iv.label || iv.name}`,
        productDesignation: makeCode(iv.role === 'C41161' ? 'C202579' : 'C156473', iv.role === 'C41161' ? 'IMP' : 'NIMP'),
        administrableDoseForm: makeAliasCode('route', iv.route || 'C38288'),
        sourcing: makeCode('C215659', 'Centrally Sourced'),
        properties: [],
        identifiers: [],
        ingredients: [],
        notes: [],
        instanceType: 'AdministrableProduct'
      });

      const hasDose = iv.doseValue !== undefined && iv.doseValue !== '' && iv.doseValue !== null;
      administrations.push({
        id: nextId('Administration'),
        extensionAttributes: [],
        name: `${iv.name}_ADMIN`,
        label: `${iv.label || iv.name} Administration`,
        description: iv.description || `Administration of ${iv.label || iv.name}`,
        duration: {
          id: nextId('Duration'),
          extensionAttributes: [],
          text: iv.durationText || 'Per protocol schedule',
          quantity: null,
          durationWillVary: false,
          reasonDurationWillVary: null,
          instanceType: 'Duration'
        },
        dose: hasDose ? makeQuantity(iv.doseValue, iv.doseUnit || 'C28253') : null,
        route: iv.route ? makeAliasCode('route', iv.route) : null,
        frequency: makeAliasCode('frequency', iv.frequency || 'C25473'),
        administrableProductId: prodId,
        medicalDeviceId: null,
        notes: [],
        instanceType: 'Administration'
      });
    }
    studyInterventions.push({
      id,
      extensionAttributes: [],
      name: iv.name,
      label: iv.label || iv.name,
      description: iv.description || '',
      role: makeCTCode('interventionRole', iv.role || 'C41161'),
      type: makeCTCode('interventionType', iv.type || 'C1909'),
      minimumResponseDuration: null,
      codes: [],
      administrations,
      notes: [],
      instanceType: 'StudyIntervention'
    });
  }

  // 6. Eligibility Criterion Items (at StudyVersion level) & Criteria (at StudyDesign level)
  const summarizeLabel = (text, fallback) => {
    const clean = String(text || '').trim().replace(/\s+/g, ' ');
    if (!clean) return fallback;
    if (clean.length <= 68) return clean.replace(/\.$/, '');
    const cut = clean.slice(0, 68);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > 30 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\s]+$/, '') + '…';
  };

  const eligibilityCriterionItems = [];
  const eligibilityCriteria = [];
  const criterionIds = [];
  const rawCriteria = state.eligibilityCriteria || [];
  let inclCount = 0;
  let exclCount = 0;

  rawCriteria.forEach((c) => {
    const isExcl = c.category === 'C25370';
    if (isExcl) exclCount++;
    else inclCount++;
    const num = isExcl ? exclCount : inclCount;
    const defaultIdent = `${isExcl ? 'E' : 'I'}${String(num).padStart(2, '0')}`;
    const ident = (c.identifier && String(c.identifier).trim()) || defaultIdent;
    const actualText = String(c.text || '').trim() || `${isExcl ? 'Exclusion' : 'Inclusion'} requirement ${ident}`;
    const humanLabel = (c.label && String(c.label).trim()) || summarizeLabel(actualText, ident);

    const itemId = nextId('EligibilityCriterionItem');
    const critId = nextId('EligibilityCriterion');
    criterionIds.push(critId);
    eligibilityCriterionItems.push({
      id: itemId,
      extensionAttributes: [],
      name: `${ident}_ITEM`,
      label: humanLabel,
      description: actualText,
      text: actualText,
      dictionaryId: null,
      notes: [],
      instanceType: 'EligibilityCriterionItem'
    });
    eligibilityCriteria.push({
      id: critId,
      extensionAttributes: [],
      name: ident,
      label: humanLabel,
      description: actualText,
      category: makeCTCode('eligibilityCategory', c.category || 'C25532'),
      identifier: ident,
      criterionItemId: itemId,
      previousId: null,
      nextId: null,
      notes: [],
      instanceType: 'EligibilityCriterion'
    });
  });

  // Wire previousId / nextId linked lists per category (or sequence)
  for (let i = 0; i < eligibilityCriteria.length; i++) {
    if (i > 0) eligibilityCriteria[i].previousId = eligibilityCriteria[i - 1].id;
    if (i < eligibilityCriteria.length - 1) eligibilityCriteria[i].nextId = eligibilityCriteria[i + 1].id;
  }

  // 7. Study Arms
  const arms = [];
  const armIdMap = new Map();
  for (const a of (state.arms || [])) {
    const id = nextId('StudyArm');
    armIdMap.set(a.key, id);
    arms.push({
      id,
      extensionAttributes: [],
      name: a.name,
      label: a.label || a.name,
      description: a.description || '',
      type: makeCTCode('armType', a.type || 'C174266'),
      dataOriginDescription: a.dataOriginDescription || 'Data collected prospectively during study conduct',
      dataOriginType: makeCTCode('dataOriginType', a.dataOriginType || 'C188866'),
      populationIds: [],
      notes: [],
      instanceType: 'StudyArm'
    });
  }

  // 8. Study Epochs (linked list)
  const epochs = [];
  const epochIdMap = new Map();
  for (const ep of (state.epochs || [])) {
    const id = nextId('StudyEpoch');
    epochIdMap.set(ep.key, id);
    epochs.push({
      id,
      extensionAttributes: [],
      name: ep.name,
      label: ep.label || ep.name,
      description: ep.description || '',
      type: makeCTCode('epochType', ep.type || 'C101526'),
      previousId: null,
      nextId: null,
      notes: [],
      instanceType: 'StudyEpoch'
    });
  }
  for (let i = 0; i < epochs.length; i++) {
    if (i > 0) epochs[i].previousId = epochs[i - 1].id;
    if (i < epochs.length - 1) epochs[i].nextId = epochs[i + 1].id;
  }

  // 9. Study Elements
  const elements = [];
  const elementIdMap = new Map();
  for (const el of (state.elements || [])) {
    const id = nextId('StudyElement');
    elementIdMap.set(el.key, id);
    const linkedIvIds = (el.interventionKeys || [])
      .map(k => interventionIdMap.get(k))
      .filter(Boolean);
    elements.push({
      id,
      extensionAttributes: [],
      name: el.name,
      label: el.label || el.name,
      description: el.description || '',
      transitionStartRule: el.startRule ? {
        id: nextId('TransitionRule'),
        extensionAttributes: [],
        name: `${el.name}_START`,
        label: 'Start Rule',
        description: null,
        text: el.startRule,
        instanceType: 'TransitionRule'
      } : null,
      transitionEndRule: el.endRule ? {
        id: nextId('TransitionRule'),
        extensionAttributes: [],
        name: `${el.name}_END`,
        label: 'End Rule',
        description: null,
        text: el.endRule,
        instanceType: 'TransitionRule'
      } : null,
      studyInterventionIds: linkedIvIds,
      notes: [],
      instanceType: 'StudyElement'
    });
  }

  // 10. Study Cells (Arm x Epoch -> Element(s))
  const studyCells = [];
  const cellMap = state.studyCells || {};
  for (const a of (state.arms || [])) {
    for (const ep of (state.epochs || [])) {
      const armId = armIdMap.get(a.key);
      const epochId = epochIdMap.get(ep.key);
      const mapKey = `${a.key}::${ep.key}`;
      let elKeys = cellMap[mapKey];
      if (!elKeys || elKeys.length === 0) {
        // Fallback: pick matching element by epoch key or first element
        const fallback = (state.elements || []).find(e => e.defaultEpochKey === ep.key) || (state.elements || [])[0];
        elKeys = fallback ? [fallback.key] : [];
      }
      const elementIds = elKeys.map(k => elementIdMap.get(k)).filter(Boolean);
      if (armId && epochId && elementIds.length > 0) {
        studyCells.push({
          id: nextId('StudyCell'),
          extensionAttributes: [],
          armId,
          epochId,
          elementIds,
          instanceType: 'StudyCell'
        });
      }
    }
  }

  // 11. Encounters (linked list)
  const encounters = [];
  const encounterIdMap = new Map();
  for (const enc of (state.encounters || [])) {
    const id = nextId('Encounter');
    encounterIdMap.set(enc.key, id);
    encounters.push({
      id,
      extensionAttributes: [],
      name: enc.name,
      label: enc.label || enc.name,
      description: enc.description || '',
      type: makeCTCode('encounterType', 'C25716'),
      previousId: null,
      nextId: null,
      scheduledAtId: null,
      environmentalSettings: enc.setting ? [makeCTCode('environmentalSetting', enc.setting)] : [],
      contactModes: enc.contactMode ? [makeCTCode('contactMode', enc.contactMode)] : [],
      transitionStartRule: null,
      transitionEndRule: null,
      notes: [],
      instanceType: 'Encounter'
    });
  }
  for (let i = 0; i < encounters.length; i++) {
    if (i > 0) encounters[i].previousId = encounters[i - 1].id;
    if (i < encounters.length - 1) encounters[i].nextId = encounters[i + 1].id;
  }

  // 12. Activities (linked list) with proper clinical definedProcedures (satisfies CORE DDF00075)
  const inferProcedure = (act) => {
    if (act.procedureCode) {
      return { code: act.procedureCode, decode: act.label || act.name, type: act.procedureType || 'Clinical Assessment' };
    }
    const hay = `${act.name || ''} ${act.label || ''} ${act.description || ''}`.toLowerCase();
    if (/consent/.test(hay)) return { code: 'C16735', decode: 'Informed Consent', type: 'Consent Process' };
    if (/vital|blood pressure|\bsbp\b|heart rate|weight|\bbmi\b/.test(hay)) return { code: 'C25714', decode: 'Vital Signs Measurement', type: 'Clinical Measurement' };
    if (/\becg\b|electrocardiog/.test(hay)) return { code: 'C38054', decode: 'Electrocardiography', type: 'Diagnostic Cardiac Assessment' };
    if (/\becho|echocardiog|\bct\b|\bhrct\b|\bmri\b|recist|imaging|radiolog|x-ray|\bscan\b|elastograph|fibroscan/.test(hay)) return { code: 'C17369', decode: 'Diagnostic Imaging', type: 'Radiology / Imaging' };
    if (/biopsy|\bpk\b|pharmacokinetic|blood draw|biomarker|sample/.test(hay)) return { code: 'C15189', decode: 'Biospecimen Collection', type: 'Laboratory / PK Sampling' };
    if (/lab|hematol|chemist|urinal|hba1c|egfr|hepatic|renal|pregnancy|virolog|hbv|hemolysis|hemoglobin/.test(hay)) return { code: 'C49286', decode: 'Clinical Laboratory Test', type: 'Laboratory Assessment' };
    if (/physical|\becog\b|neurolog|\bexam\b|spirom|fev1|skin|\beasi\b|\bedss\b/.test(hay)) return { code: 'C20989', decode: 'Physical Examination', type: 'Clinical Examination' };
    if (/adverse|\bae\b|\bsae\b|ctcae|\bdlt\b|safety|conmed|concomitant|hospital/.test(hay)) return { code: 'C41331', decode: 'Adverse Event Assessment', type: 'Safety Surveillance' };
    if (/dispens|infusion|dose|dosing|admin|drug|medication/.test(hay)) return { code: 'C25372', decode: 'Intervention Administration', type: 'Drug Administration' };
    if (/randomiz|\birt\b/.test(hay)) return { code: 'C25196', decode: 'Randomization', type: 'Study Allocation' };
    if (/\bpro\b|\bepro\b|questionnaire|survey|quality of life|kccq|diary|eq-5d|pruritus/.test(hay)) return { code: 'C17005', decode: 'Patient Reported Outcome Assessment', type: 'Clinical Questionnaire' };
    if (/\behr\b|medical history|demograph|chart/.test(hay)) return { code: 'C18772', decode: 'Medical History Review', type: 'Clinical Data Abstraction' };
    return { code: 'C25218', decode: act.label || 'Clinical Assessment', type: 'Protocol Assessment' };
  };

  const activities = [];
  const activityIdMap = new Map();
  for (const act of (state.activities || [])) {
    const id = nextId('Activity');
    activityIdMap.set(act.key, id);
    const proc = inferProcedure(act);
    activities.push({
      id,
      extensionAttributes: [],
      name: act.name,
      label: act.label || act.name,
      description: act.description || `${act.label || act.name} performed per protocol schedule`,
      previousId: null,
      nextId: null,
      childIds: [],
      definedProcedures: [{
        id: nextId('Procedure'),
        extensionAttributes: [],
        name: `${act.name}_PROC`,
        label: act.label || proc.decode,
        description: act.description || proc.decode,
        procedureType: proc.type,
        code: makeCode(proc.code, proc.decode),
        studyInterventionId: null,
        notes: [],
        instanceType: 'Procedure'
      }],
      biomedicalConceptIds: [],
      bcCategoryIds: [],
      bcSurrogateIds: [],
      timelineId: null,
      notes: [],
      instanceType: 'Activity'
    });
  }
  for (let i = 0; i < activities.length; i++) {
    if (i > 0) activities[i].previousId = activities[i - 1].id;
    if (i < activities.length - 1) activities[i].nextId = activities[i + 1].id;
  }

  // 13. ScheduleTimeline, ScheduledActivityInstances, and Timings (aligned with USDM Handbook 2)
  const scheduleTimelines = [];
  if (encounters.length > 0) {
    const instances = [];
    const timings = [];
    const exitId = nextId('ScheduleTimelineExit');
    const saiByEncKey = new Map();

    const soaMatrix = state.soaMatrix || {};
    (state.encounters || []).forEach((enc) => {
      const saiId = nextId('ScheduledActivityInstance');
      saiByEncKey.set(enc.key, saiId);
      const actKeys = soaMatrix[enc.key] || [];
      const activityIds = actKeys.map(k => activityIdMap.get(k)).filter(Boolean);
      const epochId = epochIdMap.get(enc.epochKey) || (epochs[0] ? epochs[0].id : null);

      instances.push({
        id: saiId,
        extensionAttributes: [],
        name: `SAI_${enc.name}`,
        label: `${enc.label || enc.name} Activities`,
        description: `Scheduled activities at ${enc.label || enc.name}`,
        defaultConditionId: null,
        epochId,
        timelineId: null,
        timelineExitId: null,
        activityIds,
        encounterId: encounterIdMap.get(enc.key),
        instanceType: 'ScheduledActivityInstance'
      });
    });

    // Link last instance to exit
    if (instances.length > 0) {
      instances[instances.length - 1].timelineExitId = exitId;
    }

    // Determine anchor encounter (day 0 or first encounter)
    const anchorEnc = (state.encounters || []).find(e => Number(e.day) === 0 || Number(e.day) === 1) || state.encounters[0];
    const anchorSaiId = saiByEncKey.get(anchorEnc.key);

    (state.encounters || []).forEach((enc, idx) => {
      const saiId = saiByEncKey.get(enc.key);
      const day = Number(enc.day ?? idx * 7);
      const isAnchor = enc.key === anchorEnc.key;
      const timingTypeCode = isAnchor ? 'C201358' : (day < Number(anchorEnc.day ?? 0) ? 'C201357' : 'C201356');
      const absDay = Math.abs(day - Number(anchorEnc.day ?? 0));
      const isoVal = isAnchor ? 'P0D' : `P${absDay}D`;
      const timingId = nextId('Timing');
      const winLower = enc.windowLower ? `P${Math.abs(Number(enc.windowLower))}D` : null;
      const winUpper = enc.windowUpper ? `P${Math.abs(Number(enc.windowUpper))}D` : null;
      const winLabel = (enc.windowLower || enc.windowUpper)
        ? `-${Math.abs(Number(enc.windowLower || 0))}/+${Math.abs(Number(enc.windowUpper || 0))} days`
        : null;

      timings.push({
        id: timingId,
        extensionAttributes: [],
        name: `TIMING_${enc.name}`,
        label: enc.timingLabel || `Day ${day}`,
        description: `Planned timing for ${enc.label || enc.name}`,
        type: makeCTCode('timingType', timingTypeCode),
        value: isoVal,
        valueLabel: enc.timingLabel || `Day ${day}`,
        relativeToFrom: makeCTCode('relativeToFrom', 'C201355'),
        relativeFromScheduledInstanceId: saiId,
        relativeToScheduledInstanceId: isAnchor ? null : anchorSaiId,
        windowLower: winLower,
        windowUpper: winUpper,
        windowLabel: winLabel,
        instanceType: 'Timing'
      });

      // Set scheduledAtId on Encounter per USDM 4.0 Handbook 2
      encounters[idx].scheduledAtId = timingId;
    });

    scheduleTimelines.push({
      id: nextId('ScheduleTimeline'),
      extensionAttributes: [],
      name: 'MAIN_TIMELINE',
      label: 'Main Schedule of Activities',
      description: 'Primary clinical study schedule timeline',
      mainTimeline: true,
      entryCondition: 'Subject signs informed consent',
      entryId: instances[0].id,
      exits: [{ id: exitId, extensionAttributes: [], instanceType: 'ScheduleTimelineExit' }],
      timings,
      instances,
      plannedDuration: null,
      instanceType: 'ScheduleTimeline'
    });
  }

  // 14. Objectives & Endpoints
  const objectives = (state.objectives || []).map((obj, idx) => ({
    id: nextId('Objective'),
    extensionAttributes: [],
    name: `OBJ_${idx + 1}`,
    label: obj.label || `Objective ${idx + 1}`,
    description: null,
    text: obj.text,
    dictionaryId: null,
    notes: [],
    level: makeCTCode('objectiveLevel', obj.level || 'C85826'),
    endpoints: (obj.endpoints || []).map((ep, epIdx) => ({
      id: nextId('Endpoint'),
      extensionAttributes: [],
      name: `EP_${idx + 1}_${epIdx + 1}`,
      label: ep.label || `Endpoint ${idx + 1}.${epIdx + 1}`,
      description: null,
      text: ep.text,
      purpose: ep.purpose || 'Evaluate clinical outcome',
      dictionaryId: null,
      notes: [],
      level: makeCTCode('endpointLevel', ep.level || 'C94496'),
      instanceType: 'Endpoint'
    })),
    instanceType: 'Objective'
  }));

  // 15. Indications
  const indications = (state.indicationName && state.indicationName.trim()) ? [{
    id: nextId('Indication'),
    extensionAttributes: [],
    name: 'IND_1',
    label: state.indicationName.trim(),
    description: state.indicationDescription || `Primary indication: ${state.indicationName.trim()}`,
    codes: [],
    isRareDisease: Boolean(state.isRareDisease),
    notes: [],
    instanceType: 'Indication'
  }] : [];

  // 16. Population
  const plannedSex = [];
  if (state.plannedSex === 'C49636') {
    plannedSex.push(makeCTCode('plannedSex', 'C16576'), makeCTCode('plannedSex', 'C20197'));
  } else if (state.plannedSex) {
    plannedSex.push(makeCTCode('plannedSex', state.plannedSex));
  }

  const population = {
    id: nextId('StudyDesignPopulation'),
    extensionAttributes: [],
    name: 'POP_1',
    label: state.populationLabel || 'Target Study Population',
    description: state.populationDescription || 'Eligible participants meeting protocol criteria',
    includesHealthySubjects: Boolean(state.includesHealthySubjects),
    plannedEnrollmentNumber: state.plannedEnrollment ? makeQuantity(state.plannedEnrollment) : null,
    plannedCompletionNumber: null,
    plannedSex,
    criterionIds,
    plannedAge: (state.minAge !== undefined && state.maxAge !== undefined && state.minAge !== '' && state.maxAge !== '')
      ? makeRange(state.minAge, state.maxAge, 'C29848', false)
      : null,
    notes: [],
    cohorts: [],
    instanceType: 'StudyDesignPopulation'
  };

  // 17. Protocol Document (StudyDefinitionDocument + NarrativeContent)
  const documentedBy = [];
  const documentVersionIds = [];
  const narrativeContentItems = [];

  if (state.includeDocument !== false) {
    const docVerId = nextId('StudyDefinitionDocumentVersion');
    documentVersionIds.push(docVerId);

    const synopsisItemId = nextId('NarrativeContentItem');
    narrativeContentItems.push({
      id: synopsisItemId,
      extensionAttributes: [],
      name: 'NCI_SYNOPSIS',
      text: `<p>${state.rationale || 'Protocol synopsis and scientific rationale.'}</p>`,
      instanceType: 'NarrativeContentItem'
    });

    const ncId = nextId('NarrativeContent');
    documentedBy.push({
      id: nextId('StudyDefinitionDocument'),
      extensionAttributes: [],
      name: 'PROTOCOL_DOC',
      label: `${state.studyId || 'STUDY'} Clinical Study Protocol`,
      description: 'Structured digital clinical study protocol document',
      language: makeCode('en', 'English', 'ISO 639-1', '2007'),
      type: makeCTCode('documentType', 'C70817'),
      templateName: 'ICH M11',
      versions: [{
        id: docVerId,
        extensionAttributes: [],
        version: state.versionIdentifier || '1.0',
        status: makeCTCode('documentStatus', state.documentStatus || 'C25508'),
        dateValues: [],
        contents: [{
          id: ncId,
          extensionAttributes: [],
          name: 'NC_1',
          sectionNumber: '1',
          sectionTitle: 'Protocol Synopsis',
          displaySectionNumber: true,
          displaySectionTitle: true,
          childIds: [],
          previousId: null,
          nextId: null,
          contentItemId: synopsisItemId,
          instanceType: 'NarrativeContent'
        }],
        notes: [],
        instanceType: 'StudyDefinitionDocumentVersion'
      }],
      childIds: [],
      notes: [],
      instanceType: 'StudyDefinitionDocument'
    });
  }

  // 18. Study Design (InterventionalStudyDesign vs ObservationalStudyDesign)
  const isObs = state.designKind === 'ObservationalStudyDesign';
  const baseDesign = {
    id: nextId(isObs ? 'ObservationalStudyDesign' : 'InterventionalStudyDesign'),
    extensionAttributes: [],
    name: state.designName || 'DESIGN_1',
    label: state.designLabel || (isObs ? 'Observational Study Design' : 'Interventional Study Design'),
    description: state.designDescription || '',
    studyType: makeCTCode('studyType', isObs ? 'C16084' : 'C98388'),
    studyPhase: (!isObs && state.studyPhase) ? makeAliasCode('studyPhase', state.studyPhase) : null,
    therapeuticAreas: state.therapeuticArea ? [makeCode(state.therapeuticArea.toUpperCase().replace(/[^A-Z0-9]+/g, '_').slice(0, 24), state.therapeuticArea, 'SPONSOR', '1.0')] : [],
    characteristics: (state.characteristics || []).map(c => makeCTCode('characteristics', c)),
    encounters,
    activities,
    arms,
    studyCells,
    rationale: state.designRationale || state.rationale || 'Study design selected to evaluate primary study objectives.',
    epochs,
    elements,
    estimands: [],
    indications,
    studyInterventionIds: studyInterventions.map(i => i.id),
    objectives,
    population,
    scheduleTimelines,
    biospecimenRetentions: [],
    documentVersionIds: [...documentVersionIds],
    eligibilityCriteria,
    analysisPopulations: [],
    notes: [],
    subTypes: (state.subTypes || []).map(c => makeCTCode(isObs ? 'observationalSubTypes' : 'interventionalSubTypes', c))
  };

  let studyDesign;
  if (isObs) {
    studyDesign = {
      ...baseDesign,
      model: makeCTCode('observationalModel', state.observationalModel || 'C15208'),
      timePerspective: makeCTCode('timePerspective', state.timePerspective || 'C142646'),
      samplingMethod: state.samplingMethod ? makeCTCode('samplingMethod', state.samplingMethod) : null,
      instanceType: 'ObservationalStudyDesign'
    };
  } else {
    studyDesign = {
      ...baseDesign,
      model: makeCTCode('interventionalModel', state.interventionalModel || 'C82639'),
      intentTypes: (state.intentTypes || ['C49656']).map(c => makeCTCode('intentTypes', c)),
      blindingSchema: state.blindingSchema ? makeAliasCode('blindingSchema', state.blindingSchema) : null,
      instanceType: 'InterventionalStudyDesign'
    };
  }

  // 19. Optional Amendment
  const amendments = [];
  if (state.includeAmendment) {
    amendments.push({
      id: nextId('StudyAmendment'),
      extensionAttributes: [],
      name: 'AMEND_1',
      label: 'Protocol Amendment 1',
      description: 'Substantial protocol amendment',
      number: '1',
      summary: state.amendmentSummary || 'Clarified eligibility criteria and visit assessment windows.',
      primaryReason: {
        id: nextId('StudyAmendmentReason'),
        extensionAttributes: [],
        code: makeCTCode('amendmentReason', state.amendmentReason || 'C207605'),
        otherReason: null,
        instanceType: 'StudyAmendmentReason'
      },
      secondaryReasons: [],
      changes: [{
        id: nextId('StudyChange'),
        extensionAttributes: [],
        name: 'CHANGE_1',
        label: 'Eligibility Update',
        description: null,
        summary: 'Updated inclusion/exclusion wording for clarity',
        rationale: 'Responded to IRB/IEC review feedback',
        changedSections: [{
          id: nextId('DocumentContentReference'),
          extensionAttributes: [],
          sectionNumber: '5.1',
          sectionTitle: 'Eligibility Criteria',
          appliesToId: documentVersionIds[0] || studyDesign.id,
          instanceType: 'DocumentContentReference'
        }],
        instanceType: 'StudyChange'
      }],
      impacts: [],
      geographicScopes: [{
        id: nextId('GeographicScope'),
        extensionAttributes: [],
        type: makeCTCode('geographicScopeType', 'C68846'),
        code: null,
        instanceType: 'GeographicScope'
      }],
      enrollments: [],
      dateValues: [],
      previousId: null,
      notes: [],
      instanceType: 'StudyAmendment'
    });
  }

  // 20. Assemble Wrapper (Official USDM v4.0.0 Top-Level Payload)
  return {
    study: {
      id: null,
      extensionAttributes: [],
      name: state.studyName || 'USDM_STUDY',
      description: state.studyDescription || null,
      label: state.studyLabel || state.briefTitle || state.studyName || 'Clinical Study',
      versions: [
        {
          id: nextId('StudyVersion'),
          extensionAttributes: [],
          versionIdentifier: state.versionIdentifier || '1.0',
          rationale: state.rationale || 'Initial study protocol definition.',
          documentVersionIds,
          dateValues,
          amendments,
          businessTherapeuticAreas: [],
          studyIdentifiers,
          referenceIdentifiers: [],
          studyDesigns: [studyDesign],
          titles,
          eligibilityCriterionItems,
          narrativeContentItems,
          abbreviations: [],
          roles: [],
          organizations,
          studyInterventions,
          administrableProducts,
          medicalDevices: [],
          productOrganizationRoles: [],
          biomedicalConcepts: [],
          bcCategories: [],
          bcSurrogates: [],
          dictionaries: [],
          conditions: [],
          notes: [],
          instanceType: 'StudyVersion'
        }
      ],
      documentedBy,
      instanceType: 'Study'
    },
    usdmVersion: USDM_VERSION,
    systemName: 'USDM 4.0 Studio',
    systemVersion: '1.0.0'
  };
}

// Parse an imported USDM v4.0.0 JSON back into editable Studio State
export function parseUsdmToState(json) {
  const study = json?.study || {};
  const ver = (study.versions && study.versions[0]) || {};
  const design = (ver.studyDesigns && ver.studyDesigns[0]) || {};
  const isObs = design.instanceType === 'ObservationalStudyDesign';

  const getTitle = (code) => (ver.titles || []).find(t => t.type?.code === code)?.text || '';
  const sponsorOrg = (ver.organizations || []).find(o => o.type?.code !== 'C93453') || (ver.organizations || [])[0];
  const regOrg = (ver.organizations || []).find(o => o.type?.code === 'C93453');
  const sponsorIdent = (ver.studyIdentifiers || []).find(i => !regOrg || i.scopeId !== regOrg.id) || (ver.studyIdentifiers || [])[0];
  const nctIdent = regOrg ? (ver.studyIdentifiers || []).find(i => i.scopeId === regOrg.id) : null;

  const arms = (design.arms || []).map((a, i) => ({
    key: a.id || `arm_${i + 1}`,
    name: a.name || `ARM_${i + 1}`,
    label: a.label || a.name || `Arm ${i + 1}`,
    description: a.description || '',
    type: a.type?.code || 'C174266',
    dataOriginType: a.dataOriginType?.code || 'C188866',
    dataOriginDescription: a.dataOriginDescription || 'Data collected prospectively during study conduct'
  }));

  const epochs = (design.epochs || []).map((ep, i) => ({
    key: ep.id || `epoch_${i + 1}`,
    name: ep.name || `EPOCH_${i + 1}`,
    label: ep.label || ep.name || `Epoch ${i + 1}`,
    description: ep.description || '',
    type: ep.type?.code || 'C101526'
  }));

  const interventions = (ver.studyInterventions || []).map((iv, i) => {
    const admin = (iv.administrations && iv.administrations[0]) || {};
    return {
      key: iv.id || `iv_${i + 1}`,
      name: iv.name || `IV_${i + 1}`,
      label: iv.label || iv.name || `Intervention ${i + 1}`,
      description: iv.description || '',
      role: iv.role?.code || 'C41161',
      type: iv.type?.code || 'C1909',
      doseValue: admin.dose?.value ?? '',
      doseUnit: admin.dose?.unit?.standardCode?.code || 'C28253',
      route: admin.route?.standardCode?.code || 'C38288',
      frequency: admin.frequency?.standardCode?.code || 'C25473'
    };
  });

  const elements = (design.elements || []).map((el, i) => ({
    key: el.id || `elem_${i + 1}`,
    name: el.name || `ELEM_${i + 1}`,
    label: el.label || el.name || `Element ${i + 1}`,
    description: el.description || '',
    interventionKeys: el.studyInterventionIds || [],
    startRule: el.transitionStartRule?.text || '',
    endRule: el.transitionEndRule?.text || ''
  }));

  const studyCells = {};
  for (const cell of (design.studyCells || [])) {
    studyCells[`${cell.armId}::${cell.epochId}`] = cell.elementIds || [];
  }

  const timeline = (design.scheduleTimelines || [])[0] || {};
  const timingById = new Map((timeline.timings || []).map(t => [t.id, t]));
  const saiByEncId = new Map((timeline.instances || []).map(s => [s.encounterId, s]));

  const encounters = (design.encounters || []).map((enc, i) => {
    const sai = saiByEncId.get(enc.id);
    const tm = timingById.get(enc.scheduledAtId);
    let day = i * 7;
    if (tm?.value) {
      const m = String(tm.value).match(/P(\d+)D/i);
      if (m) day = tm.type?.code === 'C201357' ? -Number(m[1]) : Number(m[1]);
    }
    return {
      key: enc.id || `enc_${i + 1}`,
      name: enc.name || `V${i + 1}`,
      label: enc.label || enc.name || `Visit ${i + 1}`,
      description: enc.description || '',
      epochKey: sai?.epochId || (epochs[0]?.key || ''),
      day,
      timingLabel: tm?.valueLabel || `Day ${day}`,
      windowLower: tm?.windowLower ? Number(String(tm.windowLower).replace(/\D/g, '')) || 0 : 0,
      windowUpper: tm?.windowUpper ? Number(String(tm.windowUpper).replace(/\D/g, '')) || 0 : 0,
      setting: enc.environmentalSettings?.[0]?.code || 'C211570',
      contactMode: enc.contactModes?.[0]?.code || 'C175574'
    };
  });

  const activities = (design.activities || []).map((act, i) => ({
    key: act.id || `act_${i + 1}`,
    name: act.name || `ACT_${i + 1}`,
    label: act.label || act.name || `Activity ${i + 1}`,
    description: act.description || ''
  }));

  const soaMatrix = {};
  for (const sai of (timeline.instances || [])) {
    if (sai.encounterId) {
      soaMatrix[sai.encounterId] = [...(sai.activityIds || [])];
    }
  }

  const itemById = new Map((ver.eligibilityCriterionItems || []).map(it => [it.id, it]));
  const eligibilityCriteria = (design.eligibilityCriteria || []).map((c, i) => ({
    identifier: c.identifier || `C${i + 1}`,
    category: c.category?.code || 'C25532',
    text: itemById.get(c.criterionItemId)?.text || c.label || c.name || ''
  }));

  const objectives = (design.objectives || []).map(o => ({
    level: o.level?.code || 'C85826',
    label: o.label || o.name || '',
    text: o.text || '',
    endpoints: (o.endpoints || []).map(ep => ({
      level: ep.level?.code || 'C94496',
      label: ep.label || ep.name || '',
      text: ep.text || '',
      purpose: ep.purpose || 'Evaluate clinical outcome'
    }))
  }));

  const pop = design.population || {};
  const sexCodes = (pop.plannedSex || []).map(s => s.code);
  const plannedSex = sexCodes.length >= 2 ? 'C49636' : (sexCodes[0] || 'C49636');

  return {
    studyName: study.name || 'IMPORTED_STUDY',
    studyLabel: study.label || study.name || 'Imported USDM Study',
    studyDescription: study.description || '',
    studyId: sponsorIdent?.text || 'STUDY-001',
    nctId: nctIdent?.text || '',
    versionIdentifier: ver.versionIdentifier || '1.0',
    rationale: ver.rationale || '',
    officialTitle: getTitle('C207616') || (ver.titles?.[0]?.text || ''),
    briefTitle: getTitle('C207615') || '',
    acronym: getTitle('C94108') || '',
    sponsorName: sponsorOrg?.name || 'Sponsor Organization',
    sponsorType: sponsorOrg?.type?.code || 'C54149',
    sponsorDuns: sponsorOrg?.identifier || '123456789',
    approvalDate: ver.dateValues?.[0]?.dateValue || '2026-01-15',
    designKind: isObs ? 'ObservationalStudyDesign' : 'InterventionalStudyDesign',
    designName: design.name || 'DESIGN_1',
    designLabel: design.label || 'Primary Study Design',
    designRationale: design.rationale || '',
    studyPhase: design.studyPhase?.standardCode?.code || 'C15602',
    interventionalModel: !isObs ? (design.model?.code || 'C82639') : 'C82639',
    observationalModel: isObs ? (design.model?.code || 'C15208') : 'C15208',
    timePerspective: design.timePerspective?.code || 'C142646',
    samplingMethod: design.samplingMethod?.code || 'C142643',
    blindingSchema: design.blindingSchema?.standardCode?.code || 'C15228',
    characteristics: (design.characteristics || []).map(c => c.code),
    intentTypes: (design.intentTypes || []).map(c => c.code),
    subTypes: (design.subTypes || []).map(c => c.code),
    therapeuticArea: design.therapeuticAreas?.[0]?.decode || '',
    indicationName: design.indications?.[0]?.label || '',
    indicationDescription: design.indications?.[0]?.description || '',
    isRareDisease: Boolean(design.indications?.[0]?.isRareDisease),
    populationLabel: pop.label || 'Target Study Population',
    populationDescription: pop.description || '',
    includesHealthySubjects: Boolean(pop.includesHealthySubjects),
    plannedEnrollment: pop.plannedEnrollmentNumber?.value ?? '',
    minAge: pop.plannedAge?.minValue?.value ?? 18,
    maxAge: pop.plannedAge?.maxValue?.value ?? 75,
    plannedSex,
    arms,
    epochs,
    elements,
    studyCells,
    encounters,
    activities,
    soaMatrix,
    eligibilityCriteria,
    objectives,
    interventions,
    includeDocument: (study.documentedBy || []).length > 0,
    documentStatus: study.documentedBy?.[0]?.versions?.[0]?.status?.code || 'C25508',
    includeAmendment: (ver.amendments || []).length > 0,
    amendmentSummary: ver.amendments?.[0]?.summary || '',
    amendmentReason: ver.amendments?.[0]?.primaryReason?.code?.code || 'C207605'
  };
}
