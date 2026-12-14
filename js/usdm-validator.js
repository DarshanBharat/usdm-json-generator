// Official CDISC USDM v4.0.0 Schema, CDISC CORE Rules (DDF00xxx), Referential Integrity & CT Validator
// Derived from cdisc-org/DDF-RA v4.0.0 USDM_API.json & Deliverables/RULES/USDM_CORE_Rules.xlsx

import { USDM_SCHEMA, USDM_VERSION } from './usdm-schema.js';
import { getAllValidCodes, CDISC_CODE_SYSTEM } from './usdm-ct.js';

const VALID_CT_CODES = getAllValidCodes();

export function validateUsdm(payload) {
  const errors = [];
  const warnings = [];
  const stats = {
    totalObjects: 0,
    uniqueIds: 0,
    classesUsed: new Set(),
    schemaChecks: 0,
    refChecks: 0,
    ctChecks: 0,
    coreRulesEvaluated: 0
  };

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    errors.push({ ruleId: 'DDF00081', path: '$', category: 'CORE Schema', message: 'Root payload must be a JSON object (USDM Wrapper).' });
    return finalize(errors, warnings, stats);
  }

  // 1. Validate Wrapper top-level
  if (payload.usdmVersion !== USDM_VERSION) {
    if (!payload.usdmVersion) {
      errors.push({ ruleId: 'DDF00125', path: '$.usdmVersion', category: 'CORE Schema', message: `Missing required "usdmVersion" (expected "${USDM_VERSION}").` });
    } else {
      warnings.push({ ruleId: 'DDF00125', path: '$.usdmVersion', category: 'Version', message: `usdmVersion is "${payload.usdmVersion}"; latest official release is "${USDM_VERSION}".` });
    }
  }
  if (!payload.study || typeof payload.study !== 'object') {
    errors.push({ ruleId: 'DDF00125', path: '$.study', category: 'CORE Schema', message: 'Missing required "study" object in Wrapper.' });
    return finalize(errors, warnings, stats);
  }

  const idIndex = new Map();
  const pendingRefs = [];
  const objectsById = new Map();

  function checkRefField(refId, expectedTypes, path) {
    if (refId === null || refId === undefined || refId === '') return;
    pendingRefs.push({ refId, expectedTypes, path });
  }

  // Check doubly-linked list rules DDF00023 & DDF00027
  function checkLinkedList(items, label, path) {
    if (!Array.isArray(items) || items.length === 0) return;
    stats.coreRulesEvaluated += 2;
    const byId = new Map(items.filter(x => x && x.id).map(x => [x.id, x]));
    const seenPrev = new Set();
    const seenNext = new Set();

    items.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      if (item.previousId) {
        if (seenPrev.has(item.previousId)) {
          errors.push({ ruleId: 'DDF00027', path: `${path}[${idx}].previousId`, category: 'CORE Order', message: `${label} "${item.previousId}" is referenced more than once as previousId.` });
        }
        seenPrev.add(item.previousId);
        const prev = byId.get(item.previousId);
        if (prev && prev.nextId !== item.id) {
          errors.push({ ruleId: 'DDF00023', path: `${path}[${idx}].previousId`, category: 'CORE Order', message: `${label} ordering mismatch: "${item.id}".previousId points to "${prev.id}" whose nextId is "${prev.nextId}".` });
        }
      }
      if (item.nextId) {
        if (seenNext.has(item.nextId)) {
          errors.push({ ruleId: 'DDF00027', path: `${path}[${idx}].nextId`, category: 'CORE Order', message: `${label} "${item.nextId}" is referenced more than once as nextId.` });
        }
        seenNext.add(item.nextId);
        const next = byId.get(item.nextId);
        if (next && next.previousId !== item.id) {
          errors.push({ ruleId: 'DDF00023', path: `${path}[${idx}].nextId`, category: 'CORE Order', message: `${label} ordering mismatch: "${item.id}".nextId points to "${next.id}" whose previousId is "${next.previousId}".` });
        }
      }
    });
  }

  // Check DDF00010 (unique child names within same parent collection)
  function checkUniqueNames(items, path) {
    if (!Array.isArray(items) || items.length < 2) return;
    stats.coreRulesEvaluated++;
    const seen = new Set();
    items.forEach((item, idx) => {
      if (item && typeof item.name === 'string' && item.name.length > 0) {
        if (seen.has(item.name)) {
          errors.push({ ruleId: 'DDF00010', path: `${path}[${idx}].name`, category: 'CORE Naming', message: `Duplicate name "${item.name}" among sibling ${item.instanceType || 'items'}.` });
        }
        seen.add(item.name);
      }
    });
  }

  function validateObject(obj, expectedSchemaName, path) {
    if (obj === null || obj === undefined) return;
    if (typeof obj !== 'object' || Array.isArray(obj)) {
      errors.push({ ruleId: 'DDF00081', path, category: 'CORE Schema', message: `Expected object (${expectedSchemaName}), got ${Array.isArray(obj) ? 'array' : typeof obj}.` });
      return;
    }

    const instType = obj.instanceType || expectedSchemaName;
    const schema = USDM_SCHEMA[instType];
    if (!schema) {
      errors.push({ ruleId: 'DDF00081', path, category: 'CORE Schema', message: `Unknown USDM v4.0.0 instanceType "${instType}".` });
      return;
    }

    stats.totalObjects++;
    stats.schemaChecks++;
    stats.classesUsed.add(instType);

    // DDF00083 & DDF00260: Unique IDs and no spaces in IDs
    if (typeof obj.id === 'string' && obj.id.length > 0) {
      stats.coreRulesEvaluated += 2;
      if (/\s/.test(obj.id)) {
        warnings.push({ ruleId: 'DDF00260', path: `${path}.id`, category: 'CORE ID', message: `ID "${obj.id}" should not contain spaces.` });
      }
      if (idIndex.has(obj.id)) {
        errors.push({
          ruleId: 'DDF00083',
          path: `${path}.id`,
          category: 'CORE Integrity',
          message: `Duplicate id "${obj.id}" (already used at ${idIndex.get(obj.id).path}).`
        });
      } else {
        idIndex.set(obj.id, { className: instType, path });
        objectsById.set(obj.id, obj);
      }
    }

    // DDF00125 / DDF00126: Required fields
    for (const reqKey of schema.required) {
      if (!(reqKey in obj) || obj[reqKey] === undefined || obj[reqKey] === null) {
        errors.push({
          ruleId: 'DDF00125',
          path: `${path}.${reqKey}`,
          category: 'CORE Schema',
          message: `${instType} is missing required property "${reqKey}".`
        });
      }
    }

    // DDF00125: No additional/unknown attributes
    for (const key of Object.keys(obj)) {
      if (!(key in schema.properties)) {
        warnings.push({
          ruleId: 'DDF00125',
          path: `${path}.${key}`,
          category: 'CORE Schema',
          message: `Property "${key}" is not defined on USDM v4.0.0 class ${instType}.`
        });
      }
    }

    // Entity-specific CDISC CORE rules
    if (instType === 'Code') {
      stats.ctChecks++;
      if (obj.codeSystem === CDISC_CODE_SYSTEM && obj.code) {
        if (!VALID_CT_CODES.has(obj.code) && !/^C\d+$/.test(obj.code)) {
          warnings.push({
            ruleId: 'DDF00082',
            path: `${path}.code`,
            category: 'CORE CT',
            message: `CDISC code "${obj.code}" does not match standard NCI C-code format (C#####).`
          });
        }
      }
    }

    // DDF00178, DDF00185, DDF00177: Administration dose rules
    if (instType === 'Administration') {
      stats.coreRulesEvaluated += 3;
      if (obj.dose !== null && obj.dose !== undefined) {
        if (!obj.frequency) {
          errors.push({ ruleId: 'DDF00178', path: `${path}.frequency`, category: 'CORE Rule', message: 'Administration specifies a dose, so frequency must also be specified.' });
        }
        if (!obj.administrableProductId && !obj.medicalDeviceId) {
          errors.push({ ruleId: 'DDF00185', path: `${path}.administrableProductId`, category: 'CORE Rule', message: 'Administration specifies a dose, so administrableProductId (or medicalDeviceId) must also be specified.' });
        }
        if (!obj.route) {
          warnings.push({ ruleId: 'DDF00177', path: `${path}.route`, category: 'CORE Rule', message: 'Administration specifies a dose; route of administration is expected.' });
        }
      }
    }

    // DDF00004: Duration.durationWillVary
    if (instType === 'Duration') {
      stats.coreRulesEvaluated++;
      if (obj.durationWillVary === true && !obj.reasonDurationWillVary) {
        errors.push({ ruleId: 'DDF00004', path: `${path}.reasonDurationWillVary`, category: 'CORE Rule', message: 'When durationWillVary is true, reasonDurationWillVary must be provided.' });
      }
    }

    // DDF00045: Address must have at least one populated attribute
    if (instType === 'Address') {
      stats.coreRulesEvaluated++;
      const hasAny = [obj.text, obj.lines?.length, obj.city, obj.district, obj.state, obj.postalCode, obj.country].some(Boolean);
      if (!hasAny) {
        errors.push({ ruleId: 'DDF00045', path, category: 'CORE Rule', message: 'At least one attribute must be specified for an Address.' });
      }
    }

    // DDF00170 / DDF00171: Abbreviation uniqueness on StudyVersion
    if (instType === 'StudyVersion') {
      if (Array.isArray(obj.abbreviations) && obj.abbreviations.length > 1) {
        stats.coreRulesEvaluated += 2;
        const abbrs = new Set();
        const exps = new Set();
        obj.abbreviations.forEach((a, i) => {
          if (abbrs.has(a.abbreviatedText)) {
            errors.push({ ruleId: 'DDF00170', path: `${path}.abbreviations[${i}]`, category: 'CORE Rule', message: `Duplicate abbreviation "${a.abbreviatedText}".` });
          }
          abbrs.add(a.abbreviatedText);
          if (exps.has(a.expandedText)) {
            warnings.push({ ruleId: 'DDF00171', path: `${path}.abbreviations[${i}]`, category: 'CORE Rule', message: `Duplicate abbreviation expandedText "${a.expandedText}".` });
          }
          exps.add(a.expandedText);
        });
      }
      (obj.documentVersionIds || []).forEach((id, i) => checkRefField(id, ['StudyDefinitionDocumentVersion'], `${path}.documentVersionIds[${i}]`));
      checkUniqueNames(obj.organizations, `${path}.organizations`);
      checkUniqueNames(obj.studyInterventions, `${path}.studyInterventions`);
      checkUniqueNames(obj.administrableProducts, `${path}.administrableProducts`);
      checkUniqueNames(obj.medicalDevices, `${path}.medicalDevices`);
      checkUniqueNames(obj.biomedicalConcepts, `${path}.biomedicalConcepts`);
    }

    // Cross-references & linked lists
    if (instType === 'StudyIdentifier') checkRefField(obj.scopeId, ['Organization'], `${path}.scopeId`);
    if (instType === 'ReferenceIdentifier') checkRefField(obj.scopeId, ['Organization'], `${path}.scopeId`);
    if (instType === 'AdministrableProductIdentifier') checkRefField(obj.scopeId, ['Organization'], `${path}.scopeId`);
    if (instType === 'MedicalDeviceIdentifier') checkRefField(obj.scopeId, ['Organization'], `${path}.scopeId`);
    if (instType === 'ProductOrganizationRole') checkRefField(obj.organizationId, ['Organization'], `${path}.organizationId`);
    if (instType === 'Administration') {
      checkRefField(obj.administrableProductId, ['AdministrableProduct'], `${path}.administrableProductId`);
      checkRefField(obj.medicalDeviceId, ['MedicalDevice'], `${path}.medicalDeviceId`);
    }
    if (instType === 'StudyCell') {
      checkRefField(obj.armId, ['StudyArm'], `${path}.armId`);
      checkRefField(obj.epochId, ['StudyEpoch'], `${path}.epochId`);
      (obj.elementIds || []).forEach((id, i) => checkRefField(id, ['StudyElement'], `${path}.elementIds[${i}]`));
    }
    if (instType === 'EligibilityCriterion') {
      checkRefField(obj.criterionItemId, ['EligibilityCriterionItem'], `${path}.criterionItemId`);
      checkRefField(obj.previousId, ['EligibilityCriterion'], `${path}.previousId`);
      checkRefField(obj.nextId, ['EligibilityCriterion'], `${path}.nextId`);
    }
    if (instType === 'StudyEpoch') {
      checkRefField(obj.previousId, ['StudyEpoch'], `${path}.previousId`);
      checkRefField(obj.nextId, ['StudyEpoch'], `${path}.nextId`);
    }
    if (instType === 'Encounter') {
      checkRefField(obj.previousId, ['Encounter'], `${path}.previousId`);
      checkRefField(obj.nextId, ['Encounter'], `${path}.nextId`);
      checkRefField(obj.scheduledAtId, ['Timing'], `${path}.scheduledAtId`);
    }
    if (instType === 'Activity') {
      checkRefField(obj.previousId, ['Activity'], `${path}.previousId`);
      checkRefField(obj.nextId, ['Activity'], `${path}.nextId`);
      (obj.biomedicalConceptIds || []).forEach((id, i) => checkRefField(id, ['BiomedicalConcept'], `${path}.biomedicalConceptIds[${i}]`));
      (obj.bcCategoryIds || []).forEach((id, i) => checkRefField(id, ['BiomedicalConceptCategory'], `${path}.bcCategoryIds[${i}]`));
      (obj.bcSurrogateIds || []).forEach((id, i) => checkRefField(id, ['BiomedicalConceptSurrogate'], `${path}.bcSurrogateIds[${i}]`));
    }
    if (instType === 'ScheduleTimeline') {
      checkRefField(obj.entryId, ['ScheduledActivityInstance', 'ScheduledDecisionInstance'], `${path}.entryId`);
      checkUniqueNames(obj.instances, `${path}.instances`);
      checkUniqueNames(obj.timings, `${path}.timings`);
    }
    if (instType === 'ScheduledActivityInstance') {
      checkRefField(obj.encounterId, ['Encounter'], `${path}.encounterId`);
      checkRefField(obj.epochId, ['StudyEpoch'], `${path}.epochId`);
      checkRefField(obj.timelineExitId, ['ScheduleTimelineExit'], `${path}.timelineExitId`);
      (obj.activityIds || []).forEach((id, i) => checkRefField(id, ['Activity'], `${path}.activityIds[${i}]`));
    }
    if (instType === 'ScheduledDecisionInstance') {
      checkRefField(obj.epochId, ['StudyEpoch'], `${path}.epochId`);
      checkRefField(obj.defaultConditionId, ['ScheduledActivityInstance', 'ScheduledDecisionInstance'], `${path}.defaultConditionId`);
    }
    if (instType === 'ConditionAssignment') {
      checkRefField(obj.conditionTargetId, ['ScheduledActivityInstance', 'ScheduledDecisionInstance'], `${path}.conditionTargetId`);
    }
    if (instType === 'Timing') {
      checkRefField(obj.relativeFromScheduledInstanceId, ['ScheduledActivityInstance', 'ScheduledDecisionInstance'], `${path}.relativeFromScheduledInstanceId`);
      checkRefField(obj.relativeToScheduledInstanceId, ['ScheduledActivityInstance', 'ScheduledDecisionInstance'], `${path}.relativeToScheduledInstanceId`);
    }
    if (instType === 'Estimand') {
      checkRefField(obj.analysisPopulationId, ['AnalysisPopulation'], `${path}.analysisPopulationId`);
      checkRefField(obj.variableOfInterestId, ['Endpoint'], `${path}.variableOfInterestId`);
      (obj.interventionIds || []).forEach((id, i) => checkRefField(id, ['StudyIntervention'], `${path}.interventionIds[${i}]`));
    }
    if (instType === 'InterventionalStudyDesign' || instType === 'ObservationalStudyDesign') {
      (obj.studyInterventionIds || []).forEach((id, i) => checkRefField(id, ['StudyIntervention'], `${path}.studyInterventionIds[${i}]`));
      (obj.documentVersionIds || []).forEach((id, i) => checkRefField(id, ['StudyDefinitionDocumentVersion'], `${path}.documentVersionIds[${i}]`));
      checkLinkedList(obj.epochs, 'StudyEpoch', `${path}.epochs`);
      checkLinkedList(obj.encounters, 'Encounter', `${path}.encounters`);
      checkLinkedList(obj.activities, 'Activity', `${path}.activities`);
      checkLinkedList(obj.eligibilityCriteria, 'EligibilityCriterion', `${path}.eligibilityCriteria`);
      checkUniqueNames(obj.arms, `${path}.arms`);
      checkUniqueNames(obj.epochs, `${path}.epochs`);
      checkUniqueNames(obj.elements, `${path}.elements`);
      checkUniqueNames(obj.encounters, `${path}.encounters`);
      checkUniqueNames(obj.activities, `${path}.activities`);
    }
    if (instType === 'StudyDefinitionDocumentVersion') {
      checkLinkedList(obj.contents, 'NarrativeContent', `${path}.contents`);
    }
    if (instType === 'StudyDesignPopulation' || instType === 'StudyCohort') {
      (obj.criterionIds || []).forEach((id, i) => checkRefField(id, ['EligibilityCriterion'], `${path}.criterionIds[${i}]`));
    }
    if (instType === 'StudyElement') {
      (obj.studyInterventionIds || []).forEach((id, i) => checkRefField(id, ['StudyIntervention'], `${path}.studyInterventionIds[${i}]`));
    }
    if (instType === 'NarrativeContent') {
      checkRefField(obj.contentItemId, ['NarrativeContentItem'], `${path}.contentItemId`);
    }

    // Recurse into properties
    for (const [propKey, propSchema] of Object.entries(schema.properties)) {
      const val = obj[propKey];
      if (val === null || val === undefined) continue;
      validateValue(val, propSchema, `${path}.${propKey}`);
    }
  }

  function validateValue(val, propSchema, path) {
    if (propSchema.ref) {
      validateObject(val, propSchema.ref, path);
      return;
    }
    if (propSchema.anyOf) {
      if (typeof val === 'object' && !Array.isArray(val) && val.instanceType) {
        validateObject(val, val.instanceType, path);
        return;
      }
      const refOpt = propSchema.anyOf.find(o => o.ref);
      if (refOpt && typeof val === 'object' && !Array.isArray(val)) {
        validateObject(val, refOpt.ref, path);
      }
      return;
    }
    if (propSchema.type === 'array') {
      if (!Array.isArray(val)) {
        errors.push({ ruleId: 'DDF00126', path, category: 'CORE Schema', message: `Expected array, got ${typeof val}.` });
        return;
      }
      if (propSchema.items) {
        val.forEach((item, idx) => validateValue(item, propSchema.items, `${path}[${idx}]`));
      }
      return;
    }
    if (propSchema.type === 'boolean' && typeof val !== 'boolean') {
      errors.push({ ruleId: 'DDF00082', path, category: 'CORE Schema', message: `Expected boolean, got ${typeof val}.` });
    } else if (propSchema.type === 'string' && typeof val !== 'string') {
      errors.push({ ruleId: 'DDF00082', path, category: 'CORE Schema', message: `Expected string, got ${typeof val}.` });
    } else if ((propSchema.type === 'number' || propSchema.type === 'integer') && typeof val !== 'number') {
      errors.push({ ruleId: 'DDF00082', path, category: 'CORE Schema', message: `Expected number, got ${typeof val}.` });
    }
  }

  validateObject(payload.study, 'Study', '$.study');

  // 2. Verify all cross-references
  for (const ref of pendingRefs) {
    stats.refChecks++;
    const target = idIndex.get(ref.refId);
    if (!target) {
      errors.push({
        ruleId: 'DDF00081',
        path: ref.path,
        category: 'CORE Integrity',
        message: `Dangling reference "${ref.refId}" — no object with this id exists in the study.`
      });
    } else if (!ref.expectedTypes.includes(target.className)) {
      errors.push({
        ruleId: 'DDF00081',
        path: ref.path,
        category: 'CORE Integrity',
        message: `Reference "${ref.refId}" points to ${target.className}, expected ${ref.expectedTypes.join(' or ')}.`
      });
    }
  }

  stats.uniqueIds = idIndex.size;
  return finalize(errors, warnings, stats);
}

function finalize(errors, warnings, stats) {
  return {
    valid: errors.length === 0,
    errors,
    warnings,
    stats: {
      totalObjects: stats.totalObjects,
      uniqueIds: stats.uniqueIds,
      classesUsedCount: stats.classesUsed.size,
      schemaChecks: stats.schemaChecks,
      refChecks: stats.refChecks,
      ctChecks: stats.ctChecks,
      coreRulesEvaluated: stats.coreRulesEvaluated
    }
  };
}
