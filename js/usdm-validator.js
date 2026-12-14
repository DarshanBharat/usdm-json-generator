// Official CDISC USDM v4.0.0 Schema, Referential Integrity & Controlled Terminology Validator
// Validates against the 81 official schemas extracted from cdisc-org/DDF-RA v4.0.0 USDM_API.json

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
    ctChecks: 0
  };

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    errors.push({ path: '$', category: 'Schema', message: 'Root payload must be a JSON object (USDM Wrapper).' });
    return finalize(errors, warnings, stats);
  }

  // 1. Validate Wrapper top-level
  if (payload.usdmVersion !== USDM_VERSION) {
    if (!payload.usdmVersion) {
      errors.push({ path: '$.usdmVersion', category: 'Schema', message: `Missing required "usdmVersion" (expected "${USDM_VERSION}").` });
    } else {
      warnings.push({ path: '$.usdmVersion', category: 'Version', message: `usdmVersion is "${payload.usdmVersion}"; latest official release is "${USDM_VERSION}".` });
    }
  }
  if (!payload.study || typeof payload.study !== 'object') {
    errors.push({ path: '$.study', category: 'Schema', message: 'Missing required "study" object in Wrapper.' });
    return finalize(errors, warnings, stats);
  }

  // Track all IDs -> { className, path } for cross-reference integrity
  const idIndex = new Map();
  const pendingRefs = [];

  function checkRefField(refId, expectedTypes, path) {
    if (refId === null || refId === undefined || refId === '') return;
    pendingRefs.push({ refId, expectedTypes, path });
  }

  function validateObject(obj, expectedSchemaName, path) {
    if (obj === null || obj === undefined) return;
    if (typeof obj !== 'object' || Array.isArray(obj)) {
      errors.push({ path, category: 'Schema', message: `Expected object (${expectedSchemaName}), got ${Array.isArray(obj) ? 'array' : typeof obj}.` });
      return;
    }

    const instType = obj.instanceType || expectedSchemaName;
    const schema = USDM_SCHEMA[instType];
    if (!schema) {
      errors.push({ path, category: 'Schema', message: `Unknown USDM v4.0.0 instanceType "${instType}".` });
      return;
    }

    stats.totalObjects++;
    stats.schemaChecks++;
    stats.classesUsed.add(instType);

    // Record ID uniqueness
    if (typeof obj.id === 'string' && obj.id.length > 0) {
      if (idIndex.has(obj.id)) {
        errors.push({
          path: `${path}.id`,
          category: 'Integrity',
          message: `Duplicate id "${obj.id}" (already used at ${idIndex.get(obj.id).path}).`
        });
      } else {
        idIndex.set(obj.id, { className: instType, path });
      }
    }

    // Required fields check
    for (const reqKey of schema.required) {
      if (!(reqKey in obj) || obj[reqKey] === undefined || obj[reqKey] === null) {
        errors.push({
          path: `${path}.${reqKey}`,
          category: 'Schema',
          message: `${instType} is missing required property "${reqKey}".`
        });
      }
    }

    // Unknown property check
    for (const key of Object.keys(obj)) {
      if (!(key in schema.properties)) {
        warnings.push({
          path: `${path}.${key}`,
          category: 'Schema',
          message: `Property "${key}" is not defined on USDM v4.0.0 class ${instType}.`
        });
      }
    }

    // Validate CDISC Controlled Terminology on Code objects
    if (instType === 'Code') {
      stats.ctChecks++;
      if (obj.codeSystem === CDISC_CODE_SYSTEM && obj.code) {
        if (!VALID_CT_CODES.has(obj.code) && !/^C\d+$/.test(obj.code)) {
          warnings.push({
            path: `${path}.code`,
            category: 'CT',
            message: `CDISC code "${obj.code}" does not match standard NCI C-code format (C#####).`
          });
        }
      }
    }

    // Record cross-reference checks (CDISC CORE / Referential Integrity)
    if (instType === 'StudyIdentifier') checkRefField(obj.scopeId, ['Organization'], `${path}.scopeId`);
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
    }
    if (instType === 'ScheduleTimeline') {
      checkRefField(obj.entryId, ['ScheduledActivityInstance', 'ScheduledDecisionInstance'], `${path}.entryId`);
    }
    if (instType === 'ScheduledActivityInstance') {
      checkRefField(obj.encounterId, ['Encounter'], `${path}.encounterId`);
      checkRefField(obj.epochId, ['StudyEpoch'], `${path}.epochId`);
      checkRefField(obj.timelineExitId, ['ScheduleTimelineExit'], `${path}.timelineExitId`);
      (obj.activityIds || []).forEach((id, i) => checkRefField(id, ['Activity'], `${path}.activityIds[${i}]`));
    }
    if (instType === 'Timing') {
      checkRefField(obj.relativeFromScheduledInstanceId, ['ScheduledActivityInstance', 'ScheduledDecisionInstance'], `${path}.relativeFromScheduledInstanceId`);
      checkRefField(obj.relativeToScheduledInstanceId, ['ScheduledActivityInstance', 'ScheduledDecisionInstance'], `${path}.relativeToScheduledInstanceId`);
    }
    if (instType === 'StudyVersion') {
      (obj.documentVersionIds || []).forEach((id, i) => checkRefField(id, ['StudyDefinitionDocumentVersion'], `${path}.documentVersionIds[${i}]`));
    }
    if (instType === 'InterventionalStudyDesign' || instType === 'ObservationalStudyDesign') {
      (obj.studyInterventionIds || []).forEach((id, i) => checkRefField(id, ['StudyIntervention'], `${path}.studyInterventionIds[${i}]`));
      (obj.documentVersionIds || []).forEach((id, i) => checkRefField(id, ['StudyDefinitionDocumentVersion'], `${path}.documentVersionIds[${i}]`));
    }
    if (instType === 'StudyDesignPopulation') {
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
        errors.push({ path, category: 'Schema', message: `Expected array, got ${typeof val}.` });
        return;
      }
      if (propSchema.items) {
        val.forEach((item, idx) => validateValue(item, propSchema.items, `${path}[${idx}]`));
      }
      return;
    }
    if (propSchema.type === 'boolean' && typeof val !== 'boolean') {
      errors.push({ path, category: 'Schema', message: `Expected boolean, got ${typeof val}.` });
    } else if (propSchema.type === 'string' && typeof val !== 'string') {
      errors.push({ path, category: 'Schema', message: `Expected string, got ${typeof val}.` });
    } else if ((propSchema.type === 'number' || propSchema.type === 'integer') && typeof val !== 'number') {
      errors.push({ path, category: 'Schema', message: `Expected number, got ${typeof val}.` });
    }
  }

  validateObject(payload.study, 'Study', '$.study');

  // 2. Verify all cross-references
  for (const ref of pendingRefs) {
    stats.refChecks++;
    const target = idIndex.get(ref.refId);
    if (!target) {
      errors.push({
        path: ref.path,
        category: 'Integrity',
        message: `Dangling reference "${ref.refId}" — no object with this id exists in the study.`
      });
    } else if (!ref.expectedTypes.includes(target.className)) {
      errors.push({
        path: ref.path,
        category: 'Integrity',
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
      ctChecks: stats.ctChecks
    }
  };
}
