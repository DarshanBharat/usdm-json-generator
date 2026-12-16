// USDM 4.0 Studio — Streamlined Interactive Application Controller

import { CT } from './usdm-ct.js';
import { buildUsdmJson, parseUsdmToState } from './usdm-builder.js';
import { validateUsdm } from './usdm-validator.js';
import { TEMPLATES } from './usdm-templates.js';
import { REFERENCE_SCENARIOS, generateRandomFullStudy, enrichToFullFeature } from './usdm-reference-scenarios.js';
import { BACKEND_FILES } from './backend-bundle.js?v=202612140945';
import { runPyScriptValidation } from './pyscript-runner.js?v=202612141046';
import { createZipBlob } from './zip-writer.js';

const appState = {
  activeTab: 'templates',
  exploreSegment: 'reference', // 'reference' | 'templates'
  exploreFilters: {
    designType: 'all', // 'all' | 'interventional' | 'observational'
    phaseModel: 'all', // 'all' | 'phase1' | 'phase2' | 'phase3' | 'rwd'
    depth: 'full',     // 'minimal' | 'standard' | 'full'
    modules: {
      blinding: true,
      decisionBranch: true,
      estimands: true,
      biomedicalConcepts: true,
      devicesBiospecimens: true,
      amendmentsNarrative: true
    }
  },
  soaSelectedTimelineId: null,
  soaSelectedVisitId: null,
  soaSelectedActId: null,
  soaDetailTab: 'instance', // 'instance' | 'timing' | 'encounter' | 'activity'
  soaEditMode: false,
  validateSegment: 'pyscript', // 'pyscript' | 'browser' | 'python'
  builderSection: 'overview',
  activeTemplateId: TEMPLATES[0].id,
  activeReferenceJson: null,
  activeReferenceFilename: '',
  study: TEMPLATES[0].createState(),
  minified: false,
  drawerOpen: false,
  showIssues: false,
  importedJson: null,
  importedValidation: null,
  importedFilename: '',
  pyscriptBusy: false,
  pyscriptStatus: '',
  pyscriptResult: null,
  backendUrl: 'http://127.0.0.1:8000',
  backendHealth: null,
  backendResult: null,
  backendBusy: false
};

let currentJson = null;
let currentValidation = null;
let toastTimer = null;

// --- Utilities ---
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function downloadFile(filename, content, mime = 'application/json') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function activeFilename() {
  if (appState.activeReferenceJson && appState.activeReferenceFilename) {
    return appState.activeReferenceFilename;
  }
  const slug = (appState.study.studyId || appState.study.studyName || 'study')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_');
  return `${slug}_usdm_v4.json`;
}

function highlightJson(jsonStr) {
  const escaped = esc(jsonStr);
  return escaped.replace(
    /(&quot;(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\&]|&(?!quot;))*&quot;(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
    (match) => {
      if (match.startsWith('&quot;')) {
        return match.endsWith(':')
          ? `<span class="json-key">${match}</span>`
          : `<span class="json-str">${match}</span>`;
      }
      if (match === 'true' || match === 'false') return `<span class="json-bool">${match}</span>`;
      if (match === 'null') return `<span class="json-null">${match}</span>`;
      return `<span class="json-num">${match}</span>`;
    }
  );
}

function selectOptions(listName, selectedCode) {
  return (CT[listName] || [])
    .map(item => `<option value="${esc(item.code)}" ${item.code === selectedCode ? 'selected' : ''}>${esc(item.decode)} (${esc(item.code)})</option>`)
    .join('');
}

function setDrawerOpen(open) {
  appState.drawerOpen = open;
  document.getElementById('json-drawer').classList.toggle('open', open);
  document.getElementById('drawer-backdrop').classList.toggle('open', open);
}

// --- Live JSON, Context Strip & Validation Refresh ---
function refreshJsonPane(clearRef = false) {
  if (clearRef) {
    appState.activeReferenceJson = null;
    appState.activeReferenceFilename = '';
  }
  currentJson = appState.activeReferenceJson || buildUsdmJson(appState.study);
  currentValidation = validateUsdm(currentJson);

  const raw = appState.minified ? JSON.stringify(currentJson) : JSON.stringify(currentJson, null, 2);
  const kb = (new Blob([raw]).size / 1024).toFixed(1);
  const v = currentValidation;

  // Update topbar status pill & active study context strip
  const dot = document.getElementById('top-status-dot');
  const label = document.getElementById('top-status-label');
  dot.classList.toggle('invalid', !v.valid);
  label.textContent = v.valid ? `Valid · ${kb} KB` : `${v.errors.length} Error(s) · JSON`;

  const studyTitle = currentJson.study?.label || currentJson.study?.name || appState.study.studyId;
  document.getElementById('ctx-study-name').textContent = studyTitle;
  document.getElementById('ctx-study-meta').textContent =
    `${activeFilename()} · ${v.stats.classesUsedCount} classes · ${v.stats.totalObjects} objects · ${v.valid ? '✓ CORE Valid' : `✕ ${v.errors.length} errors`}`;

  // Update slide-over drawer
  document.getElementById('json-size-badge').textContent = `${kb} KB`;
  document.getElementById('active-study-filename').textContent = activeFilename();
  document.getElementById('btn-format-toggle').textContent = appState.minified ? 'Formatted' : 'Minified';

  const viewer = document.getElementById('json-viewer');
  if (raw.length < 220000) {
    viewer.innerHTML = highlightJson(raw);
  } else {
    viewer.textContent = raw;
  }

  const strip = document.getElementById('validation-strip');
  const summary = document.getElementById('validation-summary');
  const stats = document.getElementById('validation-stats');
  const toggleBtn = document.getElementById('btn-toggle-issues');
  const issuesBox = document.getElementById('validation-issues');

  strip.classList.toggle('is-valid', v.valid);
  strip.classList.toggle('is-invalid', !v.valid);
  summary.textContent = v.valid
    ? `✓ Valid USDM v4.0.0 · CDISC CORE (${v.warnings.length} warnings)`
    : `✕ ${v.errors.length} CDISC CORE / Schema Error(s)`;
  stats.textContent = `${v.stats.totalObjects} objects · ${v.stats.classesUsedCount} classes · ${v.stats.coreRulesEvaluated} CORE checks · ${v.stats.refChecks} refs`;

  const allIssues = [
    ...v.errors.map(e => ({ sev: 'ERROR', ...e })),
    ...v.warnings.map(w => ({ sev: 'WARN', ...w }))
  ];

  if (allIssues.length > 0) {
    toggleBtn.style.display = 'inline-flex';
    toggleBtn.textContent = appState.showIssues ? 'Hide' : `Details (${allIssues.length})`;
    issuesBox.style.display = appState.showIssues ? 'flex' : 'none';
    issuesBox.innerHTML = allIssues
      .map(it => `<div class="issue-item"><strong>[${it.sev} · ${esc(it.ruleId || it.category)}]</strong> ${esc(it.path)}: ${esc(it.message)}</div>`)
      .join('');
  } else {
    toggleBtn.style.display = 'none';
    issuesBox.style.display = 'none';
  }
}

// --- Workspace Rendering ---
function renderWorkspace() {
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === appState.activeTab);
  });

  const ws = document.getElementById('workspace');
  if (appState.activeTab === 'templates') ws.innerHTML = renderExploreView();
  else if (appState.activeTab === 'builder') ws.innerHTML = renderBuilderView();
  else if (appState.activeTab === 'soa') ws.innerHTML = renderSoaView();
  else if (appState.activeTab === 'import') ws.innerHTML = renderValidateView();

  bindWorkspaceEvents();
}

// 1. EXPLORE VIEW (Clean Segmented Reference Scenarios & Starter Templates + Filters)
function getExploreItemMeta(item) {
  const id = item.id || '';
  if (id === 'ref_full_observational' || id === 'observational_cohort') {
    return { designType: 'observational', phaseModel: 'rwd' };
  }
  if (id === 'ref_full_adaptive_branching' || id === 'phase2_oncology') {
    return { designType: 'interventional', phaseModel: 'phase2' };
  }
  if (id === 'phase1_crossover' || id === 'dose_escalation' || id === 'minimal_valid') {
    return { designType: 'interventional', phaseModel: 'phase1' };
  }
  return { designType: 'interventional', phaseModel: 'phase3' };
}

function applyExploreFiltersToJson(baseJson, stateFallback = null) {
  const f = appState.exploreFilters;
  const mods = f.modules;
  let json;

  if (f.depth === 'minimal' || f.depth === 'standard') {
    const st = stateFallback || parseUsdmToState(baseJson);
    json = buildUsdmJson(st);
  } else {
    json = structuredClone(baseJson);
  }

  const ver = json?.study?.versions?.[0];
  const design = ver?.studyDesigns?.[0];
  if (!ver || !design) return json;

  if (f.depth === 'minimal') {
    if (Array.isArray(design.estimands)) design.estimands = [];
    if (Array.isArray(design.biospecimenRetentions)) design.biospecimenRetentions = [];
    if (Array.isArray(design.analysisPopulations)) design.analysisPopulations = [];
    if (Array.isArray(ver.biomedicalConcepts)) ver.biomedicalConcepts = [];
    if (Array.isArray(ver.bcCategories)) ver.bcCategories = [];
    if (Array.isArray(ver.bcSurrogates)) ver.bcSurrogates = [];
    if (Array.isArray(ver.medicalDevices)) ver.medicalDevices = [];
    if (Array.isArray(ver.amendments)) ver.amendments = [];
    if (Array.isArray(ver.narrativeContentItems)) ver.narrativeContentItems = [];
    if (Array.isArray(ver.abbreviations)) ver.abbreviations = [];
    if (Array.isArray(ver.roles)) ver.roles = [];
    if (Array.isArray(ver.conditions)) ver.conditions = [];
    (design.activities || []).forEach(a => {
      if (Array.isArray(a.biomedicalConceptIds)) a.biomedicalConceptIds = [];
      if (Array.isArray(a.bcCategoryIds)) a.bcCategoryIds = [];
      if (Array.isArray(a.bcSurrogateIds)) a.bcSurrogateIds = [];
    });
    (design.scheduleTimelines || []).forEach(tl => {
      if (Array.isArray(tl.instances)) {
        tl.instances = tl.instances.filter(inst => inst.instanceType !== 'ScheduledDecisionInstance');
      }
    });
    return json;
  }

  if (!mods.blinding) {
    if (design.blindingSchema) delete design.blindingSchema;
    (ver.roles || []).forEach(r => { if (r.masking) r.masking = null; });
  }
  if (!mods.decisionBranch) {
    if (Array.isArray(ver.conditions)) ver.conditions = [];
    (design.scheduleTimelines || []).forEach(tl => {
      if (Array.isArray(tl.instances)) {
        tl.instances = tl.instances.filter(inst => inst.instanceType !== 'ScheduledDecisionInstance');
        tl.instances.forEach(inst => {
          if (inst.defaultConditionId) delete inst.defaultConditionId;
          if (Array.isArray(inst.conditionAssignments)) inst.conditionAssignments = [];
        });
      }
    });
  }
  if (!mods.estimands) {
    if (Array.isArray(design.estimands)) design.estimands = [];
  }
  if (!mods.biomedicalConcepts) {
    if (Array.isArray(ver.biomedicalConcepts)) ver.biomedicalConcepts = [];
    if (Array.isArray(ver.bcCategories)) ver.bcCategories = [];
    if (Array.isArray(ver.bcSurrogates)) ver.bcSurrogates = [];
    (design.activities || []).forEach(a => {
      if (Array.isArray(a.biomedicalConceptIds)) a.biomedicalConceptIds = [];
      if (Array.isArray(a.bcCategoryIds)) a.bcCategoryIds = [];
      if (Array.isArray(a.bcSurrogateIds)) a.bcSurrogateIds = [];
    });
  }
  if (!mods.devicesBiospecimens) {
    if (Array.isArray(ver.medicalDevices)) ver.medicalDevices = [];
    if (Array.isArray(design.biospecimenRetentions)) design.biospecimenRetentions = [];
  }
  if (!mods.amendmentsNarrative) {
    if (Array.isArray(ver.amendments)) ver.amendments = [];
    if (Array.isArray(ver.narrativeContentItems)) ver.narrativeContentItems = [];
  }

  return json;
}

function renderExploreView() {
  const isRef = appState.exploreSegment === 'reference';
  const f = appState.exploreFilters;
  const mods = f.modules;

  const matchesCardFilter = (item) => {
    const meta = getExploreItemMeta(item);
    if (f.designType !== 'all' && meta.designType !== f.designType) return false;
    if (f.phaseModel !== 'all' && meta.phaseModel !== f.phaseModel) return false;
    return true;
  };

  const filteredRefs = REFERENCE_SCENARIOS.filter(matchesCardFilter);
  const filteredTpls = TEMPLATES.filter(matchesCardFilter);

  const cardsHtml = isRef
    ? (filteredRefs.length
        ? filteredRefs.map(ref => {
            const isActive = appState.activeReferenceFilename === ref.filename;
            return `
              <article class="template-card ${isActive ? 'active-template' : ''}">
                <div class="template-kicker">${esc(ref.badge)}</div>
                <h3>${esc(ref.title)}</h3>
                <p>${esc(ref.summary)}</p>
                <div class="template-actions">
                  <button class="btn btn-primary btn-sm" data-action="inspect-ref" data-id="${esc(ref.id)}">Inspect JSON</button>
                  <button class="btn btn-sm" data-action="download-ref" data-id="${esc(ref.id)}">Download</button>
                </div>
              </article>
            `;
          }).join('')
        : `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--ink-muted);">No reference scenarios match the current Design Type / Phase filters.</div>`)
    : (filteredTpls.length
        ? filteredTpls.map(tpl => {
            const isActive = !appState.activeReferenceJson && tpl.id === appState.activeTemplateId;
            return `
              <article class="template-card ${isActive ? 'active-template' : ''}">
                <div class="template-kicker">${esc(tpl.badge)} · ${esc(tpl.category)}</div>
                <h3>${esc(tpl.title)}</h3>
                <p>${esc(tpl.summary)}</p>
                <div class="template-actions">
                  <button class="btn btn-primary btn-sm" data-action="load-template" data-id="${esc(tpl.id)}">Open in Builder</button>
                  <button class="btn btn-sm" data-action="download-template" data-id="${esc(tpl.id)}">Download</button>
                </div>
              </article>
            `;
          }).join('')
        : `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--ink-muted);">No starter templates match the current Design Type / Phase filters.</div>`);

  const moduleList = [
    { key: 'blinding', label: 'Blinding & Masking' },
    { key: 'decisionBranch', label: 'Decision Branching' },
    { key: 'estimands', label: 'Estimands & ICEs' },
    { key: 'biomedicalConcepts', label: 'Biomedical Concepts' },
    { key: 'devicesBiospecimens', label: 'Devices & Biospecimens' },
    { key: 'amendmentsNarrative', label: 'Amendments & M11 Narrative' }
  ];

  return `
    <div class="view-header">
      <div>
        <h2>USDM v4.0.0 Study Library</h2>
        <p>Filter studies by design and phase, and customize the USDM depth and modules included in the generated JSON.</p>
      </div>
      ${isRef
        ? `<button id="btn-download-ref-pack" class="btn btn-primary" data-action="download-ref-pack">Download Reference Pack (ZIP)</button>`
        : `<button class="btn btn-primary" data-action="go-builder">Open Builder →</button>`}
    </div>

    <div class="segmented" role="tablist">
      <button class="seg-btn ${isRef ? 'active' : ''}" data-explore-seg="reference">Full-Feature Reference (${filteredRefs.length}/${REFERENCE_SCENARIOS.length})</button>
      <button class="seg-btn ${!isRef ? 'active' : ''}" data-explore-seg="templates">Starter Templates (${filteredTpls.length}/${TEMPLATES.length})</button>
    </div>

    <div class="explore-filter-bar card">
      <div class="explore-filter-row">
        <div class="field">
          <label for="ef-design">Design Type</label>
          <select id="ef-design">
            <option value="all" ${f.designType === 'all' ? 'selected' : ''}>All Designs</option>
            <option value="interventional" ${f.designType === 'interventional' ? 'selected' : ''}>Interventional</option>
            <option value="observational" ${f.designType === 'observational' ? 'selected' : ''}>Observational</option>
          </select>
        </div>
        <div class="field">
          <label for="ef-phase">Study Phase / Model</label>
          <select id="ef-phase">
            <option value="all" ${f.phaseModel === 'all' ? 'selected' : ''}>All Phases &amp; Models</option>
            <option value="phase1" ${f.phaseModel === 'phase1' ? 'selected' : ''}>Phase I / Dose Escalation</option>
            <option value="phase2" ${f.phaseModel === 'phase2' ? 'selected' : ''}>Phase II / Adaptive</option>
            <option value="phase3" ${f.phaseModel === 'phase3' ? 'selected' : ''}>Phase III Parallel</option>
            <option value="rwd" ${f.phaseModel === 'rwd' ? 'selected' : ''}>Observational / RWD Cohort</option>
          </select>
        </div>
        <div class="field">
          <label for="ef-depth">JSON Feature Depth</label>
          <select id="ef-depth">
            <option value="full" ${f.depth === 'full' ? 'selected' : ''}>Full-Feature (65–76 classes)</option>
            <option value="standard" ${f.depth === 'standard' ? 'selected' : ''}>Standard Protocol</option>
            <option value="minimal" ${f.depth === 'minimal' ? 'selected' : ''}>Minimal Schema-Valid</option>
          </select>
        </div>
      </div>

      <div class="explore-modules-row ${f.depth === 'minimal' ? 'disabled' : ''}">
        <span class="explore-modules-label">Optional USDM Modules:</span>
        <div class="explore-modules-list">
          ${moduleList.map(m => `
            <label class="explore-mod-chip">
              <input type="checkbox" data-explore-mod="${m.key}" ${mods[m.key] ? 'checked' : ''} ${f.depth === 'minimal' ? 'disabled' : ''} />
              <span>${m.label}</span>
            </label>
          `).join('')}
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-action="reset-explore-filters">Reset</button>
      </div>
    </div>

    <section class="template-grid">${cardsHtml}</section>
  `;
}

// 2. STUDY BUILDER VIEW (2-Column Stepper + Focused Form)
function renderBuilderView() {
  const sections = [
    { id: 'overview', label: '1. Overview & IDs' },
    { id: 'design', label: '2. Design & Population' },
    { id: 'structure', label: '3. Arms, Epochs & Cells' },
    { id: 'objectives', label: '4. Objectives & Eligibility' },
    { id: 'interventions', label: '5. Interventions' }
  ];

  const sidebar = sections.map(s => `
    <button class="step-btn ${appState.builderSection === s.id ? 'active' : ''}" data-builder-sec="${s.id}">${s.label}</button>
  `).join('');

  let body = '';
  if (appState.builderSection === 'overview') body = renderBuilderOverview();
  else if (appState.builderSection === 'design') body = renderBuilderDesign();
  else if (appState.builderSection === 'structure') body = renderBuilderStructure();
  else if (appState.builderSection === 'objectives') body = renderBuilderObjectives();
  else if (appState.builderSection === 'interventions') body = renderBuilderInterventions();

  return `
    <div class="view-header">
      <div>
        <h2>Study Builder</h2>
        <p>Configure protocol metadata with official CDISC Controlled Terminology. Changes validate automatically.</p>
      </div>
      <button class="btn" data-action="go-soa">Schedule of Activities →</button>
    </div>

    <div class="builder-layout">
      <aside class="builder-sidebar">${sidebar}</aside>
      <div>${body}</div>
    </div>
  `;
}

function renderBuilderOverview() {
  const s = appState.study;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Study Identification &amp; Titles</h3>
          <p class="card-subtitle">Study, StudyVersion, StudyIdentifier, and StudyTitle.</p>
        </div>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="f-studyId">Sponsor Study ID <span class="field-hint">Required</span></label>
          <input id="f-studyId" type="text" data-bind="studyId" value="${esc(s.studyId)}" />
        </div>
        <div class="field">
          <label for="f-nctId">ClinicalTrials.gov ID <span class="field-hint">Optional</span></label>
          <input id="f-nctId" type="text" data-bind="nctId" placeholder="NCT06812401" value="${esc(s.nctId)}" />
        </div>
        <div class="field">
          <label for="f-studyName">Study Short Name</label>
          <input id="f-studyName" type="text" data-bind="studyName" value="${esc(s.studyName)}" />
        </div>
        <div class="field">
          <label for="f-acronym">Acronym</label>
          <input id="f-acronym" type="text" data-bind="acronym" value="${esc(s.acronym)}" />
        </div>
        <div class="field full">
          <label for="f-officialTitle">Official Study Title</label>
          <textarea id="f-officialTitle" data-bind="officialTitle">${esc(s.officialTitle)}</textarea>
        </div>
        <div class="field full">
          <label for="f-briefTitle">Brief Title</label>
          <input id="f-briefTitle" type="text" data-bind="briefTitle" value="${esc(s.briefTitle)}" />
        </div>
        <div class="field full">
          <label for="f-rationale">Version Rationale</label>
          <textarea id="f-rationale" data-bind="rationale">${esc(s.rationale)}</textarea>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Sponsor, Governance &amp; Protocol Document</h3>
          <p class="card-subtitle">Organization, GovernanceDate, StudyDefinitionDocument (ICH M11), and StudyAmendment.</p>
        </div>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="f-sponsorName">Sponsor Organization</label>
          <input id="f-sponsorName" type="text" data-bind="sponsorName" value="${esc(s.sponsorName)}" />
        </div>
        <div class="field">
          <label for="f-sponsorType">Organization Type</label>
          <select id="f-sponsorType" data-bind="sponsorType">${selectOptions('organizationType', s.sponsorType)}</select>
        </div>
        <div class="field">
          <label for="f-versionIdentifier">Version Identifier</label>
          <input id="f-versionIdentifier" type="text" data-bind="versionIdentifier" value="${esc(s.versionIdentifier)}" />
        </div>
        <div class="field">
          <label for="f-approvalDate">Approval Date</label>
          <input id="f-approvalDate" type="date" data-bind="approvalDate" value="${esc(s.approvalDate)}" />
        </div>
        <div class="field">
          <label for="f-documentStatus">Protocol Document Status</label>
          <select id="f-documentStatus" data-bind="documentStatus">${selectOptions('documentStatus', s.documentStatus)}</select>
        </div>
        <div class="field">
          <label>Optional Modules</label>
          <div class="checkbox-row">
            <label class="chip-check"><input type="checkbox" data-bind-bool="includeDocument" ${s.includeDocument ? 'checked' : ''} /> ICH M11 Document</label>
            <label class="chip-check"><input type="checkbox" data-bind-bool="includeAmendment" ${s.includeAmendment ? 'checked' : ''} /> Amendment 1</label>
          </div>
        </div>
        ${s.includeAmendment ? `
          <div class="field">
            <label for="f-amendReason">Amendment Reason</label>
            <select id="f-amendReason" data-bind="amendmentReason">${selectOptions('amendmentReason', s.amendmentReason)}</select>
          </div>
          <div class="field">
            <label for="f-amendSummary">Amendment Summary</label>
            <input id="f-amendSummary" type="text" data-bind="amendmentSummary" value="${esc(s.amendmentSummary)}" />
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function renderBuilderDesign() {
  const s = appState.study;
  const isObs = s.designKind === 'ObservationalStudyDesign';
  const subTypeList = isObs ? 'observationalSubTypes' : 'interventionalSubTypes';

  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Study Design Classification</h3>
          <p class="card-subtitle">InterventionalStudyDesign vs. ObservationalStudyDesign.</p>
        </div>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="f-designKind">Design Class</label>
          <select id="f-designKind" data-bind-rerender="designKind">
            <option value="InterventionalStudyDesign" ${!isObs ? 'selected' : ''}>InterventionalStudyDesign (C98388)</option>
            <option value="ObservationalStudyDesign" ${isObs ? 'selected' : ''}>ObservationalStudyDesign (C16084)</option>
          </select>
        </div>
        ${!isObs ? `
          <div class="field">
            <label for="f-studyPhase">Trial Phase</label>
            <select id="f-studyPhase" data-bind="studyPhase">${selectOptions('studyPhase', s.studyPhase)}</select>
          </div>
          <div class="field">
            <label for="f-intModel">Interventional Model</label>
            <select id="f-intModel" data-bind="interventionalModel">${selectOptions('interventionalModel', s.interventionalModel)}</select>
          </div>
          <div class="field">
            <label for="f-blinding">Blinding Schema</label>
            <select id="f-blinding" data-bind="blindingSchema">${selectOptions('blindingSchema', s.blindingSchema)}</select>
          </div>
        ` : `
          <div class="field">
            <label for="f-obsModel">Observational Model</label>
            <select id="f-obsModel" data-bind="observationalModel">${selectOptions('observationalModel', s.observationalModel)}</select>
          </div>
          <div class="field">
            <label for="f-timePersp">Time Perspective</label>
            <select id="f-timePersp" data-bind="timePerspective">${selectOptions('timePerspective', s.timePerspective)}</select>
          </div>
          <div class="field">
            <label for="f-sampling">Sampling Method</label>
            <select id="f-sampling" data-bind="samplingMethod">${selectOptions('samplingMethod', s.samplingMethod)}</select>
          </div>
        `}
        <div class="field full">
          <label>Design Characteristics</label>
          <div class="checkbox-row">
            ${CT.characteristics.map(c => `
              <label class="chip-check">
                <input type="checkbox" data-bind-array="characteristics" value="${c.code}" ${(s.characteristics || []).includes(c.code) ? 'checked' : ''} />
                ${esc(c.decode)}
              </label>
            `).join('')}
          </div>
        </div>
        <div class="field full">
          <label>Study Sub-Types</label>
          <div class="checkbox-row">
            ${CT[subTypeList].map(c => `
              <label class="chip-check">
                <input type="checkbox" data-bind-array="subTypes" value="${c.code}" ${(s.subTypes || []).includes(c.code) ? 'checked' : ''} />
                ${esc(c.decode)}
              </label>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Indication &amp; Target Population</h3>
          <p class="card-subtitle">Indication and StudyDesignPopulation.</p>
        </div>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="f-ta">Therapeutic Area</label>
          <input id="f-ta" type="text" data-bind="therapeuticArea" value="${esc(s.therapeuticArea)}" />
        </div>
        <div class="field">
          <label for="f-indName">Primary Indication</label>
          <input id="f-indName" type="text" data-bind="indicationName" value="${esc(s.indicationName)}" />
        </div>
        <div class="field">
          <label for="f-enroll">Planned Enrollment</label>
          <input id="f-enroll" type="number" min="1" data-bind-num="plannedEnrollment" value="${esc(s.plannedEnrollment)}" />
        </div>
        <div class="field">
          <label for="f-sex">Planned Sex</label>
          <select id="f-sex" data-bind="plannedSex">${selectOptions('plannedSex', s.plannedSex)}</select>
        </div>
        <div class="field">
          <label for="f-minAge">Min Age (Years)</label>
          <input id="f-minAge" type="number" min="0" max="120" data-bind-num="minAge" value="${esc(s.minAge)}" />
        </div>
        <div class="field">
          <label for="f-maxAge">Max Age (Years)</label>
          <input id="f-maxAge" type="number" min="0" max="120" data-bind-num="maxAge" value="${esc(s.maxAge)}" />
        </div>
        <div class="field full">
          <div class="checkbox-row">
            <label class="chip-check"><input type="checkbox" data-bind-bool="includesHealthySubjects" ${s.includesHealthySubjects ? 'checked' : ''} /> Healthy Volunteers</label>
            <label class="chip-check"><input type="checkbox" data-bind-bool="isRareDisease" ${s.isRareDisease ? 'checked' : ''} /> Rare Disease</label>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderBuilderStructure() {
  const s = appState.study;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Study Arms (${s.arms.length})</h3>
          <p class="card-subtitle">Participant groups with required USDM v4.0 data origin metadata.</p>
        </div>
        <button class="btn btn-sm btn-primary" data-action="add-arm">+ Add Arm</button>
      </div>
      <div class="item-list">
        ${s.arms.map((arm, idx) => `
          <div class="item-row">
            <div class="item-row-head">
              <span class="item-index">ARM #${idx + 1}</span>
              ${s.arms.length > 1 ? `<button class="btn btn-sm btn-danger" data-action="remove-arm" data-idx="${idx}">Remove</button>` : ''}
            </div>
            <div class="form-grid-3">
              <div class="field"><label>Label</label><input type="text" data-list="arms" data-idx="${idx}" data-field="label" value="${esc(arm.label)}" /></div>
              <div class="field"><label>Type</label><select data-list="arms" data-idx="${idx}" data-field="type">${selectOptions('armType', arm.type)}</select></div>
              <div class="field"><label>Data Origin</label><select data-list="arms" data-idx="${idx}" data-field="dataOriginType">${selectOptions('dataOriginType', arm.dataOriginType)}</select></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Study Epochs (${s.epochs.length})</h3>
          <p class="card-subtitle">Sequential study phases automatically chained via previousId / nextId.</p>
        </div>
        <button class="btn btn-sm btn-primary" data-action="add-epoch">+ Add Epoch</button>
      </div>
      <div class="item-list">
        ${s.epochs.map((ep, idx) => `
          <div class="item-row">
            <div class="item-row-head">
              <span class="item-index">EPOCH #${idx + 1}</span>
              ${s.epochs.length > 1 ? `<button class="btn btn-sm btn-danger" data-action="remove-epoch" data-idx="${idx}">Remove</button>` : ''}
            </div>
            <div class="form-grid">
              <div class="field"><label>Label</label><input type="text" data-list="epochs" data-idx="${idx}" data-field="label" value="${esc(ep.label)}" /></div>
              <div class="field"><label>Type</label><select data-list="epochs" data-idx="${idx}" data-field="type">${selectOptions('epochType', ep.type)}</select></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">StudyCell Matrix</h3>
          <p class="card-subtitle">Assign a StudyElement to each Arm × Epoch intersection.</p>
        </div>
        <button class="btn btn-sm" data-action="add-element">+ Add Element</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Study Arm</th>
              ${s.epochs.map(ep => `<th>${esc(ep.label)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${s.arms.map(arm => `
              <tr>
                <td><strong>${esc(arm.label)}</strong></td>
                ${s.epochs.map(ep => {
                  const key = `${arm.key}::${ep.key}`;
                  const currentEl = (s.studyCells[key] && s.studyCells[key][0]) || (s.elements[0]?.key || '');
                  return `
                    <td>
                      <select data-cell-key="${esc(key)}">
                        ${s.elements.map(el => `<option value="${esc(el.key)}" ${el.key === currentEl ? 'selected' : ''}>${esc(el.label)}</option>`).join('')}
                      </select>
                    </td>
                  `;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderBuilderObjectives() {
  const s = appState.study;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Objectives &amp; Endpoints (${s.objectives.length})</h3>
          <p class="card-subtitle">Primary, secondary, and exploratory objectives with linked endpoints.</p>
        </div>
        <button class="btn btn-sm btn-primary" data-action="add-objective">+ Add Objective</button>
      </div>
      <div class="item-list">
        ${s.objectives.length === 0 ? '<p class="card-subtitle">No objectives yet.</p>' : ''}
        ${s.objectives.map((obj, idx) => `
          <div class="item-row">
            <div class="item-row-head">
              <span class="item-index">OBJECTIVE #${idx + 1}</span>
              <button class="btn btn-sm btn-danger" data-action="remove-objective" data-idx="${idx}">Remove</button>
            </div>
            <div class="form-grid">
              <div class="field"><label>Level</label><select data-obj-idx="${idx}" data-obj-field="level">${selectOptions('objectiveLevel', obj.level)}</select></div>
              <div class="field"><label>Label</label><input type="text" data-obj-idx="${idx}" data-obj-field="label" value="${esc(obj.label)}" /></div>
              <div class="field full"><label>Objective Statement</label><textarea data-obj-idx="${idx}" data-obj-field="text">${esc(obj.text)}</textarea></div>
              ${(obj.endpoints || []).map((ep, epIdx) => `
                <div class="field"><label>Endpoint Level</label><select data-obj-idx="${idx}" data-ep-idx="${epIdx}" data-ep-field="level">${selectOptions('endpointLevel', ep.level)}</select></div>
                <div class="field"><label>Endpoint Label</label><input type="text" data-obj-idx="${idx}" data-ep-idx="${epIdx}" data-ep-field="label" value="${esc(ep.label)}" /></div>
                <div class="field full"><label>Endpoint Text</label><input type="text" data-obj-idx="${idx}" data-ep-idx="${epIdx}" data-ep-field="text" value="${esc(ep.text)}" /></div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Eligibility Criteria (${s.eligibilityCriteria.length})</h3>
          <p class="card-subtitle">Synced with StudyVersion.eligibilityCriterionItems automatically.</p>
        </div>
        <button class="btn btn-sm btn-primary" data-action="add-criterion">+ Add Criterion</button>
      </div>
      <div class="item-list">
        ${s.eligibilityCriteria.map((c, idx) => `
          <div class="item-row">
            <div class="item-row-head">
              <span class="item-index">${esc(c.identifier)}</span>
              <button class="btn btn-sm btn-danger" data-action="remove-criterion" data-idx="${idx}">Remove</button>
            </div>
            <div class="form-grid-3">
              <div class="field"><label>ID</label><input type="text" data-list="eligibilityCriteria" data-idx="${idx}" data-field="identifier" value="${esc(c.identifier)}" /></div>
              <div class="field"><label>Category</label><select data-list="eligibilityCriteria" data-idx="${idx}" data-field="category">${selectOptions('eligibilityCategory', c.category)}</select></div>
              <div class="field"><label>Text</label><input type="text" data-list="eligibilityCriteria" data-idx="${idx}" data-field="text" value="${esc(c.text)}" /></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderBuilderInterventions() {
  const s = appState.study;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Interventions &amp; Administrations (${s.interventions.length})</h3>
          <p class="card-subtitle">Auto-links AdministrableProduct for CDISC CORE DDF00185 compliance.</p>
        </div>
        <button class="btn btn-sm btn-primary" data-action="add-intervention">+ Add Intervention</button>
      </div>
      <div class="item-list">
        ${s.interventions.length === 0 ? '<p class="card-subtitle">No interventions defined.</p>' : ''}
        ${s.interventions.map((iv, idx) => `
          <div class="item-row">
            <div class="item-row-head">
              <span class="item-index">INTERVENTION #${idx + 1}</span>
              <button class="btn btn-sm btn-danger" data-action="remove-intervention" data-idx="${idx}">Remove</button>
            </div>
            <div class="form-grid-3">
              <div class="field"><label>Label</label><input type="text" data-list="interventions" data-idx="${idx}" data-field="label" value="${esc(iv.label)}" /></div>
              <div class="field"><label>Role</label><select data-list="interventions" data-idx="${idx}" data-field="role">${selectOptions('interventionRole', iv.role)}</select></div>
              <div class="field"><label>Type</label><select data-list="interventions" data-idx="${idx}" data-field="type">${selectOptions('interventionType', iv.type)}</select></div>
              <div class="field"><label>Dose (mg)</label><input type="number" data-list="interventions" data-idx="${idx}" data-field="doseValue" value="${esc(iv.doseValue)}" /></div>
              <div class="field"><label>Route</label><select data-list="interventions" data-idx="${idx}" data-field="route">${selectOptions('route', iv.route)}</select></div>
              <div class="field"><label>Frequency</label><select data-list="interventions" data-idx="${idx}" data-field="frequency">${selectOptions('frequency', iv.frequency)}</select></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// 3. SCHEDULE OF ACTIVITIES (SoA) MATRIX VIEW (Concordare Inspector Style)
function parseIsoDurationDays(iso) {
  if (!iso || typeof iso !== 'string') return 0;
  const m = iso.match(/P(?:(\d+)W)?(?:(\d+)D)?/i);
  if (!m) return 0;
  return (Number(m[1] || 0) * 7) + Number(m[2] || 0);
}

function highlightUsdmJsonLines(obj, focusKeys = [], focusValues = []) {
  if (!obj) return '';
  const raw = JSON.stringify(obj, null, 2);
  const lines = raw.split('\n');
  return lines.map(line => {
    const isFocused = focusKeys.some(k => line.includes(`"${k}":`)) ||
      focusValues.some(v => v && line.includes(`"${v}"`));
    const colored = esc(line).replace(
      /(&quot;(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\&]|&(?!quot;))*&quot;(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        if (match.startsWith('&quot;')) {
          return match.endsWith(':')
            ? `<span class="csoa-jk">${match}</span>`
            : `<span class="csoa-js">${match}</span>`;
        }
        if (match === 'true' || match === 'false' || match === 'null') return `<span class="csoa-jb">${match}</span>`;
        return `<span class="csoa-jn">${match}</span>`;
      }
    );
    return `<span class="csoa-jline ${isFocused ? 'is-hl' : ''}">${colored}</span>`;
  }).join('\n');
}

function renderSoaView() {
  const s = appState.study;
  const json = currentJson || buildUsdmJson(s);
  const ver = json?.study?.versions?.[0];
  const design = ver?.studyDesigns?.[0];
  const timelines = design?.scheduleTimelines || [];
  const activeTl = timelines.find(t => t.id === appState.soaSelectedTimelineId)
    || timelines.find(t => t.mainTimeline)
    || timelines[0];

  const epochs = design?.epochs || [];
  const encounters = design?.encounters || [];
  const activities = design?.activities || [];
  const timings = activeTl?.timings || [];

  const epochById = new Map(epochs.map(e => [e.id, e]));
  const encounterById = new Map(encounters.map(e => [e.id, e]));
  const timingById = new Map(timings.map(t => [t.id, t]));
  const activityById = new Map(activities.map(a => [a.id, a]));

  const instances = (activeTl?.instances || []).filter(i => i.instanceType === 'ScheduledActivityInstance');

  const visits = instances.map((inst, idx) => {
    const enc = encounterById.get(inst.encounterId) || null;
    const ep = epochById.get(inst.epochId) || (enc ? epochById.get(enc.epochId) : null) || null;
    const timing = (enc && timingById.get(enc.scheduledAtId))
      || timings.find(t => t.relativeFromScheduledInstanceId === inst.id)
      || null;

    let dayNum = null;
    let isAnchor = false;
    if (timing) {
      const tCode = timing.type?.code;
      const d = parseIsoDurationDays(timing.value);
      if (tCode === 'C201358') {
        isAnchor = true;
        dayNum = 1;
      } else if (tCode === 'C201357') {
        dayNum = -d;
      } else if (tCode === 'C201356') {
        dayNum = d + 1;
      }
      if (timing.valueLabel) {
        const lm = String(timing.valueLabel).match(/Day\s*(-?\d+)/i);
        if (lm) dayNum = Number(lm[1]);
      }
    }
    if (dayNum === null && s.encounters[idx]) {
      dayNum = Number(s.encounters[idx].day ?? idx * 14);
      if (dayNum === 0) isAnchor = true;
    }
    if (dayNum === null) dayNum = idx * 14;

    const winLower = timing?.windowLower ? parseIsoDurationDays(timing.windowLower) : 0;
    const winUpper = timing?.windowUpper ? parseIsoDurationDays(timing.windowUpper) : 0;
    const hasWindow = winLower > 0 || winUpper > 0;
    const windowText = hasWindow ? `-${winLower}..+${winUpper} days` : '–';

    const stateEnc = s.encounters[idx] || s.encounters.find(e => e.label === enc?.label || e.name === enc?.name) || null;

    return {
      idx,
      inst,
      enc,
      ep,
      timing,
      stateEnc,
      id: inst.id,
      name: enc?.label || enc?.name || inst.label || inst.name || `Visit ${idx + 1}`,
      epochLabel: (ep?.label || ep?.name || 'Study').toUpperCase(),
      epochId: ep?.id || 'none',
      dayNum,
      dayText: `Day ${dayNum}`,
      isAnchor,
      winLower,
      winUpper,
      hasWindow,
      windowText,
      actIds: new Set(inst.activityIds || [])
    };
  });

  const anyWindow = visits.some(v => v.hasWindow);

  // Group contiguous visits by StudyEpoch
  const epochGroups = [];
  visits.forEach(v => {
    const last = epochGroups[epochGroups.length - 1];
    if (last && last.epochId === v.epochId && last.epochLabel === v.epochLabel) {
      last.colspan += 1;
    } else {
      epochGroups.push({ epochId: v.epochId, epochLabel: v.epochLabel, colspan: 1 });
    }
  });

  // Proportional timeline strip geometry
  let timelineStripHtml = '';
  if (visits.length >= 2) {
    const minExtent = Math.min(...visits.map(v => v.dayNum - v.winLower));
    const maxExtent = Math.max(...visits.map(v => v.dayNum + v.winUpper));
    const span = Math.max(1, maxExtent - minExtent);
    const toPct = (d) => 6 + ((d - minExtent) / span) * 88;

    const nodesHtml = visits.map(v => {
      const leftPct = toPct(v.dayNum);
      const isSelected = appState.soaSelectedVisitId === v.id;
      let winHtml = '';
      if (v.hasWindow) {
        const wStart = toPct(v.dayNum - v.winLower);
        const wEnd = toPct(v.dayNum + v.winUpper);
        const wWidth = Math.max(1.2, wEnd - wStart);
        winHtml = `<span class="csoa-strip-win ${isSelected ? 'is-selected' : ''}" style="left:${wStart.toFixed(2)}%;width:${wWidth.toFixed(2)}%;"></span>`;
      }
      return `
        ${winHtml}
        <button type="button" class="csoa-strip-node ${isSelected ? 'is-selected' : ''} ${v.isAnchor ? 'is-anchor' : ''}" style="left:${leftPct.toFixed(2)}%;" data-soa-visit="${esc(v.id)}" title="${esc(v.name)} (${esc(v.dayText)})">
          <span class="csoa-strip-dot"></span>
          <span class="csoa-strip-name">${esc(v.name)}</span>
          <span class="csoa-strip-day">${esc(v.dayText)}</span>
        </button>
      `;
    }).join('');

    timelineStripHtml = `
      <div class="csoa-strip" aria-label="Proportional study timeline">
        <div class="csoa-strip-inner">
          <div class="csoa-strip-axis"></div>
          ${nodesHtml}
        </div>
      </div>
    `;
  }

  // Selection resolution for Interactive Detail Panel
  const selVisit = visits.find(v => v.id === appState.soaSelectedVisitId) || null;
  const selAct = (selVisit && appState.soaSelectedActId)
    ? (activities.find(a => a.id === appState.soaSelectedActId) || null)
    : null;

  let detailHtml = `
    <p class="csoa-detail-idle">Select a mark or a visit name to see the USDM objects behind it.</p>
  `;

  if (selVisit) {
    const isMark = Boolean(selAct);
    const activeTab = (!isMark && appState.soaDetailTab === 'activity') ? 'instance' : appState.soaDetailTab;

    const tabs = [
      { id: 'instance', label: 'Scheduled instance', obj: selVisit.inst },
      { id: 'timing', label: 'Timing', obj: selVisit.timing },
      { id: 'encounter', label: 'Encounter', obj: selVisit.enc }
    ];
    if (isMark) {
      tabs.push({ id: 'activity', label: 'Activity', obj: selAct });
    }
    const currentTabObj = tabs.find(t => t.id === activeTab)?.obj || selVisit.inst;

    const focusKeys = ['encounterId', 'epochId', 'scheduledAtId', 'relativeFromScheduledInstanceId', 'relativeToScheduledInstanceId', 'value'];
    const focusVals = isMark ? [selAct.id] : [];

    const overline = isMark ? 'WHY THIS MARK IS HERE' : 'HOW THIS VISIT IS PLACED';
    const heading = isMark ? `${selAct.label || selAct.name} at ${selVisit.name}` : selVisit.name;

    const stateActIdx = isMark ? s.activities.findIndex(a => a.label === selAct.label || a.name === selAct.name) : -1;
    const canRemoveMark = isMark && selVisit.stateEnc && stateActIdx >= 0;

    const whatText = isMark
      ? `<code>${esc(selVisit.inst.id)}</code> schedules <code>${esc(selAct.id)}</code> (<em>${esc(selAct.label || selAct.name)}</em>) inside <code>activityIds</code>.`
      : `<code>${esc(selVisit.inst.id)}</code> defines scheduled visit <em>${esc(selVisit.name)}</em> with ${selVisit.actIds.size} scheduled activities.`;
    const whereText = `Linked to Encounter <code>${esc(selVisit.enc?.id || '—')}</code> within StudyEpoch <code>${esc(selVisit.ep?.id || '—')}</code> (${esc(selVisit.ep?.label || selVisit.epochLabel)}).`;
    const whenText = selVisit.timing
      ? `Timing <code>${esc(selVisit.timing.id)}</code> places this visit at <strong>${esc(selVisit.dayText)}</strong> (${esc(selVisit.timing.value || 'P0D')})${selVisit.hasWindow ? ` with window <strong>${esc(selVisit.windowText)}</strong>` : ''}.`
      : `Planned for <strong>${esc(selVisit.dayText)}</strong>.`;

    detailHtml = `
      <div class="csoa-detail-card">
        <div class="csoa-detail-left" aria-live="polite">
          <div class="csoa-detail-overline">${overline}</div>
          <h3 class="csoa-detail-title">${esc(heading)}</h3>
          <ol class="csoa-detail-list">
            <li><strong>What.</strong> ${whatText}</li>
            <li><strong>Where.</strong> ${whereText}</li>
            <li><strong>When.</strong> ${whenText}</li>
          </ol>
          ${canRemoveMark ? `
            <div style="margin-top:14px;">
              <button type="button" class="btn btn-sm btn-danger" data-action="soa-remove-mark" data-enc-key="${esc(selVisit.stateEnc.key)}" data-act-key="${esc(s.activities[stateActIdx].key)}">Remove mark from visit</button>
            </div>
          ` : ''}
        </div>
        <div class="csoa-detail-right">
          <div class="csoa-json-tabs" role="tablist">
            ${tabs.map(t => `
              <button type="button" class="csoa-json-tab ${t.id === activeTab ? 'active' : ''}" data-soa-tab="${t.id}" ${!t.obj ? 'disabled' : ''}>${t.label}</button>
            `).join('')}
          </div>
          <div class="csoa-code-card">
            <div class="csoa-code-head">
              <span class="csoa-code-id">${esc(currentTabObj?.id || 'No object')}</span>
              <button type="button" class="csoa-copy-btn" data-action="soa-copy-obj">Copy</button>
            </div>
            <pre id="csoa-json-pre" class="csoa-code-pre">${currentTabObj ? highlightUsdmJsonLines(currentTabObj, focusKeys, focusVals) : '// No object linked'}</pre>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <section id="inspector-soa" class="csoa-section">
      <div class="csoa-header">
        <div>
          <h2 class="csoa-title">Schedule of activities</h2>
          <p class="csoa-entry">Entry: ${esc(activeTl?.entryCondition || 'Potential participant identified.')}</p>
        </div>
        <div class="csoa-controls">
          ${timelines.length > 1 ? `
            <label class="csoa-tl-label">
              Timeline
              <select id="csoa-timeline-select" class="csoa-tl-select">
                ${timelines.map(tl => `
                  <option value="${esc(tl.id)}" ${tl.id === activeTl?.id ? 'selected' : ''}>
                    ${esc(tl.label || tl.name)}${tl.mainTimeline ? ' (main)' : ''}
                  </option>
                `).join('')}
              </select>
            </label>
          ` : ''}
          <button type="button" class="btn btn-sm ${appState.soaEditMode ? 'btn-primary' : ''}" data-action="toggle-soa-edit">
            ${appState.soaEditMode ? 'Editing Marks (On)' : 'Edit Marks'}
          </button>
          <button type="button" class="btn btn-sm" data-action="add-visit">+ Add Visit</button>
          <button type="button" class="btn btn-sm" data-action="add-activity">+ Add Activity</button>
        </div>
      </div>

      ${timelineStripHtml}

      <div class="csoa-table-wrap">
        <table class="csoa-table">
          <thead>
            <tr class="csoa-row-epoch">
              <th class="csoa-sticky-col"></th>
              ${epochGroups.map(g => `<th colspan="${g.colspan}" scope="colgroup" class="csoa-epoch-th">${esc(g.epochLabel)}</th>`).join('')}
            </tr>
            <tr class="csoa-row-visit">
              <th class="csoa-sticky-col csoa-act-head">ACTIVITY</th>
              ${visits.map(v => `
                <th scope="col" class="csoa-visit-th ${appState.soaSelectedVisitId === v.id ? 'is-col-selected' : ''}">
                  <button type="button" class="csoa-visit-btn" data-soa-visit="${esc(v.id)}">${esc(v.name)}</button>
                </th>
              `).join('')}
            </tr>
            <tr class="csoa-row-meta">
              <th scope="row" class="csoa-sticky-col csoa-meta-label">Planned day</th>
              ${visits.map(v => `<td class="csoa-meta-val ${appState.soaSelectedVisitId === v.id ? 'is-col-selected' : ''}">${esc(v.dayText)}</td>`).join('')}
            </tr>
            ${anyWindow ? `
              <tr class="csoa-row-meta">
                <th scope="row" class="csoa-sticky-col csoa-meta-label">Window</th>
                ${visits.map(v => `<td class="csoa-meta-val ${appState.soaSelectedVisitId === v.id ? 'is-col-selected' : ''}">${esc(v.windowText)}</td>`).join('')}
              </tr>
            ` : ''}
          </thead>
          <tbody>
            ${activities.map((act, aIdx) => {
              const stateAct = s.activities[aIdx] || s.activities.find(a => a.label === act.label || a.name === act.name);
              return `
                <tr class="csoa-act-row">
                  <th scope="row" class="csoa-sticky-col csoa-act-th">${esc(act.label || act.name)}</th>
                  ${visits.map(v => {
                    const scheduled = v.actIds.has(act.id);
                    const isColSel = appState.soaSelectedVisitId === v.id;
                    const isPressed = isColSel && appState.soaSelectedActId === act.id;
                    if (appState.soaEditMode && v.stateEnc && stateAct) {
                      return `
                        <td class="csoa-cell ${isColSel ? 'is-col-selected' : ''}">
                          <button type="button" class="csoa-dot-btn is-edit-target" data-soa-enc="${esc(v.stateEnc.key)}" data-soa-act="${esc(stateAct.key)}" aria-pressed="${scheduled}" aria-label="Toggle ${esc(act.label || act.name)} at ${esc(v.name)}">
                            <span class="csoa-dot ${scheduled ? '' : 'is-empty'}"></span>
                          </button>
                        </td>
                      `;
                    }
                    return `
                      <td class="csoa-cell ${isColSel ? 'is-col-selected' : ''}">
                        ${scheduled
                          ? `<button type="button" class="csoa-dot-btn" data-soa-inspect-visit="${esc(v.id)}" data-soa-inspect-act="${esc(act.id)}" aria-pressed="${isPressed}" aria-label="${esc(act.label || act.name)} at ${esc(v.name)}"><span class="csoa-dot ${isPressed ? 'is-pressed' : ''}"></span></button>`
                          : `<span class="csoa-empty-cell"></span>`
                        }
                      </td>
                    `;
                  }).join('')}
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      ${detailHtml}
    </section>

    <details class="clean-details" style="margin-top:20px;">
      <summary>Configure Visits &amp; Timings (${s.encounters.length}) <span class="field-hint">Click to expand</span></summary>
      <div class="item-list">
        ${s.encounters.map((enc, idx) => `
          <div class="item-row">
            <div class="item-row-head">
              <span class="item-index">VISIT #${idx + 1} (${esc(enc.name)})</span>
              ${s.encounters.length > 1 ? `<button class="btn btn-sm btn-danger" data-action="remove-visit" data-idx="${idx}">Remove</button>` : ''}
            </div>
            <div class="form-grid-3">
              <div class="field"><label>Label</label><input type="text" data-list="encounters" data-idx="${idx}" data-field="label" value="${esc(enc.label)}" /></div>
              <div class="field"><label>Study Day (0 = Baseline)</label><input type="number" data-list="encounters" data-idx="${idx}" data-field="day" value="${esc(enc.day)}" /></div>
              <div class="field">
                <label>Epoch</label>
                <select data-list="encounters" data-idx="${idx}" data-field="epochKey">
                  ${s.epochs.map(ep => `<option value="${esc(ep.key)}" ${ep.key === enc.epochKey ? 'selected' : ''}>${esc(ep.label)}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </details>
  `;
}

// 4. VALIDATE VIEW (Clean Segmented Browser Validator vs Python Backend)
function renderValidateView() {
  const isBrowser = appState.validateSegment === 'browser';
  const imp = appState.importedJson;
  const val = appState.importedValidation;
  const bh = appState.backendHealth;
  const br = appState.backendResult;

  const browserPane = `
    <div id="import-dropzone" class="dropzone">
      <h3>Drop a USDM .json file here, or click to browse</h3>
      <p>Runs 81-class OpenAPI schema, CDISC CORE rules, and CT validation 100% locally in your browser.</p>
      <input id="import-file-input" type="file" accept=".json,application/json" style="display:none;" />
    </div>

    <div class="card">
      <div class="card-header">
        <div><h3 class="card-title">Or Paste USDM JSON</h3></div>
        <button class="btn btn-primary btn-sm" data-action="parse-pasted">Validate Pasted JSON</button>
      </div>
      <textarea id="import-paste-area" rows="5" placeholder='{ "study": { ... }, "usdmVersion": "4.0.0" }'></textarea>
    </div>

    ${imp && val ? `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${esc(appState.importedFilename || 'Pasted USDM JSON')}</h3>
            <p class="card-subtitle">USDM ${esc(imp.usdmVersion || 'Unknown')} · ${esc(imp.study?.versions?.[0]?.studyDesigns?.[0]?.instanceType || 'No Design')}</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <span class="badge ${val.valid ? 'badge-valid' : 'badge-error'}">${val.valid ? '✓ Valid v4.0.0' : `✕ ${val.errors.length} Error(s)`}</span>
            <button class="btn btn-primary btn-sm" data-action="load-imported">Load into Builder</button>
          </div>
        </div>
        <div class="stat-grid">
          <div class="stat-box"><div class="stat-box-label">Objects</div><div class="stat-box-val">${val.stats.totalObjects}</div></div>
          <div class="stat-box"><div class="stat-box-label">Classes</div><div class="stat-box-val">${val.stats.classesUsedCount}</div></div>
          <div class="stat-box"><div class="stat-box-label">CORE Checks</div><div class="stat-box-val">${val.stats.coreRulesEvaluated}</div></div>
          <div class="stat-box"><div class="stat-box-label">Ref Checks</div><div class="stat-box-val">${val.stats.refChecks}</div></div>
        </div>
        ${val.errors.length > 0 || val.warnings.length > 0 ? `
          <div class="validation-issues" style="max-height:240px;">
            ${val.errors.map(e => `<div class="issue-item" style="border-left:3px solid var(--error);"><strong>[ERROR · ${esc(e.ruleId || e.category)}]</strong> ${esc(e.path)}: ${esc(e.message)}</div>`).join('')}
            ${val.warnings.map(w => `<div class="issue-item" style="border-left:3px solid var(--warn);"><strong>[WARN · ${esc(w.ruleId || w.category)}]</strong> ${esc(w.path)}: ${esc(w.message)}</div>`).join('')}
          </div>
        ` : `<p style="color:var(--valid);font-weight:600;margin:0;">All schema rules, CDISC CORE checks, and cross-reference IDs passed with zero issues.</p>`}
      </div>
    ` : ''}
  `;

  const pythonPane = `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Download Local Python Validator</h3>
          <p class="card-subtitle">Run official CDISC <code>usdm4</code> (Pydantic) and CDISC CORE CLI locally on your machine with automatic free-port fallback.</p>
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button id="btn-download-server-py" class="btn btn-primary btn-sm" data-action="download-backend-file" data-file="server.py">Download server.py</button>
        <button id="btn-download-cli-py" class="btn btn-sm" data-action="download-backend-file" data-file="cli_validate.py">Download cli_validate.py</button>
        <button id="btn-download-backend" class="btn btn-sm" data-action="download-backend">Download Full ZIP</button>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Connect Running Local Backend</h3>
          <p class="card-subtitle">Start <code>python server.py</code> locally, then test or validate the active study directly from this page.</p>
        </div>
      </div>
      <div class="form-grid" style="align-items:end;">
        <div class="field">
          <label for="backend-url-input">Local Backend URL</label>
          <input id="backend-url-input" type="text" value="${esc(appState.backendUrl)}" placeholder="http://127.0.0.1:8000" />
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm" data-action="test-backend" ${appState.backendBusy ? 'disabled' : ''}>Test Connection</button>
          <button class="btn btn-primary btn-sm" data-action="run-backend-check" ${appState.backendBusy ? 'disabled' : ''}>${appState.backendBusy ? 'Running...' : 'Run Python Check'}</button>
        </div>
      </div>

      ${bh ? `
        <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span class="badge ${bh.ok ? 'badge-valid' : 'badge-error'}">${bh.ok ? '✓ Connected' : '✕ Not Reachable'}</span>
          ${bh.ok ? `
            <span class="badge ${bh.engines?.usdm4?.available ? 'badge-valid' : 'badge-warn'}">usdm4: ${bh.engines?.usdm4?.available ? 'Ready' : 'Not Installed'}</span>
            <span class="badge ${bh.engines?.cdisc_core_cli?.available ? 'badge-valid' : 'badge-warn'}">CORE CLI: ${bh.engines?.cdisc_core_cli?.available ? 'Ready' : 'Not on PATH'}</span>
          ` : `<span class="field-hint">${esc(bh.message)}</span>`}
        </div>
      ` : ''}

      ${br ? `
        <div style="margin-top:16px;border-top:1px solid var(--border);padding-top:14px;">
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">
            <strong>Result (${esc(br.targetName)}):</strong>
            <span class="badge ${br.usdm4?.valid ? 'badge-valid' : (br.usdm4?.valid === false ? 'badge-error' : 'badge-warn')}">usdm4: ${br.usdm4?.valid ? 'PASS' : (br.usdm4?.valid === false ? 'FAIL' : 'SKIPPED')}</span>
            <span class="badge ${br.cdisc_core?.valid ? 'badge-valid' : (br.cdisc_core?.valid === false ? 'badge-error' : 'badge-warn')}">CORE CLI: ${br.cdisc_core?.valid ? 'PASS' : (br.cdisc_core?.valid === false ? 'FAIL' : 'SKIPPED')}</span>
          </div>
          <div class="issue-item" style="margin-bottom:6px;"><strong>usdm4:</strong> ${esc(br.usdm4?.message || '')}</div>
          <div class="issue-item"><strong>CDISC CORE CLI:</strong> ${esc(br.cdisc_core?.message || '')}</div>
          ${(br.usdm4?.errors || []).map(e => `<div class="issue-item" style="border-left:3px solid var(--error);margin-top:4px;"><strong>[usdm4]</strong> ${esc(e.loc)}: ${esc(e.msg)}</div>`).join('')}
          ${(br.cdisc_core?.issues || []).slice(0, 25).map(i => `<div class="issue-item" style="border-left:3px solid var(--warn);margin-top:4px;"><strong>[CORE ${esc(i.core_id || '')}]</strong> ${esc(i.message || JSON.stringify(i))}</div>`).join('')}
        </div>
      ` : ''}
    </div>
  `;

  const pr = appState.pyscriptResult;
  const pyscriptPane = `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">In-Browser Python Validator (PyScript · usdm4 + 260 DDF Rules)</h3>
          <p class="card-subtitle">Runs real Python (Pyodide WebAssembly), official CDISC <code>usdm4</code> Pydantic v2 models, and all <strong>260 official CDISC <code>rule_ddf*.py</code> conformance rules</strong> directly in your browser — zero server, zero install, zero socket errors.</p>
        </div>
        <button id="btn-run-pyscript" class="btn btn-primary btn-sm" data-action="run-pyscript-check" ${appState.pyscriptBusy ? 'disabled' : ''}>
          ${appState.pyscriptBusy ? 'Running Python...' : 'Run PyScript (260 Rules)'}
        </button>
      </div>

      <p class="card-subtitle" style="margin-top:0;">
        Target payload: <code>${esc(appState.importedJson ? (appState.importedFilename || 'imported_usdm.json') : activeFilename())}</code>
        ${appState.pyscriptStatus ? `<br /><strong style="color:var(--accent);">${esc(appState.pyscriptStatus)}</strong>` : ''}
      </p>

      ${pr ? `
        <div style="margin-top:16px;border-top:1px solid var(--border);padding-top:14px;">
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap;">
            <strong>PyScript Result (${esc(pr.targetName)}):</strong>
            <span class="badge ${pr.pydanticValid ? 'badge-valid' : 'badge-error'}">Pydantic v2: ${pr.pydanticValid ? 'PASS' : 'FAIL'}</span>
            ${pr.ruleStats ? `<span class="badge ${pr.ruleStats.failed === 0 ? 'badge-valid' : 'badge-warn'}">DDF Rules: ${pr.ruleStats.passed} passed / ${pr.ruleStats.failed} failed</span>` : ''}
            ${pr.pythonVersion ? `<span class="badge">Python ${esc(pr.pythonVersion)}</span>` : ''}
            ${pr.usdm4Version ? `<span class="badge">usdm4 ${esc(pr.usdm4Version)}</span>` : ''}
            ${pr.elapsedMs !== undefined ? `<span class="badge">${esc(pr.elapsedMs)} ms</span>` : ''}
          </div>
          ${pr.ruleStats ? `
            <div class="stat-grid">
              <div class="stat-box"><div class="stat-box-label">DDF Rules Run</div><div class="stat-box-val">${pr.ruleStats.total}</div></div>
              <div class="stat-box"><div class="stat-box-label">Passed</div><div class="stat-box-val" style="color:var(--valid);">${pr.ruleStats.passed}</div></div>
              <div class="stat-box"><div class="stat-box-label">Findings</div><div class="stat-box-val" style="color:${pr.ruleStats.failed ? 'var(--error)' : 'var(--valid)'};">${pr.ruleStats.failed}</div></div>
              <div class="stat-box"><div class="stat-box-label">Not Impl.</div><div class="stat-box-val">${pr.ruleStats.notImplemented}</div></div>
            </div>
          ` : ''}
          <div class="issue-item" style="margin-bottom:8px;">${esc(pr.message || '')}</div>
          ${(pr.errors || []).map(e => `<div class="issue-item" style="border-left:3px solid var(--error);margin-top:4px;"><strong>[Pydantic · ${esc(e.type || 'error')}]</strong> ${esc(e.loc)}: ${esc(e.msg)}</div>`).join('')}
          ${(pr.ruleFindings || []).length > 0 ? `
            <div class="validation-issues" style="max-height:280px;margin-top:8px;">
              ${pr.ruleFindings.map(r => `<div class="issue-item" style="border-left:3px solid ${String(r.level || '').toLowerCase() === 'warning' ? 'var(--warn)' : 'var(--error)'};"><strong>[${esc(r.rule_id || 'DDF')} · ${esc(r.level || r.status || '')}]</strong> ${esc(r.klass || '')} ${esc(r.path || '')}: ${esc(r.message || r.exception || '')}</div>`).join('')}
            </div>
          ` : ''}
        </div>
      ` : ''}
    </div>
  `;

  const seg = appState.validateSegment;
  const activePane = seg === 'pyscript' ? pyscriptPane : (seg === 'browser' ? browserPane : pythonPane);

  return `
    <div class="view-header">
      <div>
        <h2>Validate &amp; Import</h2>
        <p>Run official Python <strong>CDISC <code>usdm4</code> + 260 DDF conformance rules</strong> directly in your browser with PyScript, or upload/paste any JSON file.</p>
      </div>
    </div>

    <div class="segmented" role="tablist">
      <button class="seg-btn ${seg === 'pyscript' ? 'active' : ''}" data-validate-seg="pyscript">Python (PyScript · 260 Rules)</button>
      <button class="seg-btn ${seg === 'browser' ? 'active' : ''}" data-validate-seg="browser">Upload / Paste (JS)</button>
      <button class="seg-btn ${seg === 'python' ? 'active' : ''}" data-validate-seg="python">Local CLI (.py)</button>
    </div>

    ${activePane}
  `;
}

// --- Event Binding ---
function bindWorkspaceEvents() {
  const ws = document.getElementById('workspace');

  ws.querySelectorAll('[data-explore-seg]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.exploreSegment = btn.dataset.exploreSeg;
      renderWorkspace();
    });
  });

  ws.querySelectorAll('[data-validate-seg]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.validateSegment = btn.dataset.validateSeg;
      renderWorkspace();
    });
  });

  const efDesign = document.getElementById('ef-design');
  const efPhase = document.getElementById('ef-phase');
  const efDepth = document.getElementById('ef-depth');
  if (efDesign) efDesign.addEventListener('change', () => { appState.exploreFilters.designType = efDesign.value; renderWorkspace(); });
  if (efPhase) efPhase.addEventListener('change', () => { appState.exploreFilters.phaseModel = efPhase.value; renderWorkspace(); });
  if (efDepth) efDepth.addEventListener('change', () => { appState.exploreFilters.depth = efDepth.value; renderWorkspace(); });
  ws.querySelectorAll('[data-explore-mod]').forEach(cb => {
    cb.addEventListener('change', () => {
      appState.exploreFilters.modules[cb.dataset.exploreMod] = cb.checked;
    });
  });

  ws.querySelectorAll('[data-builder-sec]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.builderSection = btn.dataset.builderSec;
      renderWorkspace();
    });
  });

  ws.querySelectorAll('[data-bind]').forEach(el => {
    const handler = () => {
      appState.study[el.dataset.bind] = el.value;
      refreshJsonPane(true);
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  ws.querySelectorAll('[data-bind-rerender]').forEach(el => {
    el.addEventListener('change', () => {
      appState.study[el.dataset.bindRerender] = el.value;
      refreshJsonPane(true);
      renderWorkspace();
    });
  });

  ws.querySelectorAll('[data-bind-num]').forEach(el => {
    el.addEventListener('input', () => {
      appState.study[el.dataset.bindNum] = el.value === '' ? '' : Number(el.value);
      refreshJsonPane(true);
    });
  });

  ws.querySelectorAll('[data-bind-bool]').forEach(el => {
    el.addEventListener('change', () => {
      appState.study[el.dataset.bindBool] = el.checked;
      refreshJsonPane(true);
      renderWorkspace();
    });
  });

  ws.querySelectorAll('[data-bind-array]').forEach(el => {
    el.addEventListener('change', () => {
      const key = el.dataset.bindArray;
      const arr = new Set(appState.study[key] || []);
      if (el.checked) arr.add(el.value);
      else arr.delete(el.value);
      appState.study[key] = [...arr];
      refreshJsonPane(true);
    });
  });

  ws.querySelectorAll('[data-list]').forEach(el => {
    const handler = () => {
      const list = appState.study[el.dataset.list];
      const idx = Number(el.dataset.idx);
      const field = el.dataset.field;
      if (list && list[idx]) {
        list[idx][field] = el.type === 'number' ? (el.value === '' ? 0 : Number(el.value)) : el.value;
        if (field === 'label' && list[idx].name) {
          list[idx].name = el.value.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '') || list[idx].name;
        }
        refreshJsonPane(true);
        if (el.dataset.list === 'encounters' && (field === 'day' || field === 'epochKey')) {
          renderWorkspace();
        }
      }
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  ws.querySelectorAll('[data-cell-key]').forEach(sel => {
    sel.addEventListener('change', () => {
      appState.study.studyCells[sel.dataset.cellKey] = [sel.value];
      refreshJsonPane(true);
    });
  });

  ws.querySelectorAll('[data-obj-idx]').forEach(el => {
    const handler = () => {
      const obj = appState.study.objectives[Number(el.dataset.objIdx)];
      if (!obj) return;
      if (el.dataset.epField) {
        const ep = obj.endpoints[Number(el.dataset.epIdx)];
        if (ep) ep[el.dataset.epField] = el.value;
      } else {
        obj[el.dataset.objField] = el.value;
      }
      refreshJsonPane(true);
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  ws.querySelectorAll('[data-soa-enc]').forEach(cell => {
    cell.addEventListener('click', () => {
      const encKey = cell.dataset.soaEnc;
      const actKey = cell.dataset.soaAct;
      const set = new Set(appState.study.soaMatrix[encKey] || []);
      if (set.has(actKey)) set.delete(actKey);
      else set.add(actKey);
      appState.study.soaMatrix[encKey] = [...set];
      refreshJsonPane(true);
      renderWorkspace();
    });
  });

  const tlSelect = document.getElementById('csoa-timeline-select');
  if (tlSelect) {
    tlSelect.addEventListener('change', () => {
      appState.soaSelectedTimelineId = tlSelect.value;
      appState.soaSelectedVisitId = null;
      appState.soaSelectedActId = null;
      renderWorkspace();
    });
  }

  ws.querySelectorAll('[data-soa-visit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const vid = btn.dataset.soaVisit;
      if (appState.soaSelectedVisitId === vid && !appState.soaSelectedActId) {
        appState.soaSelectedVisitId = null;
      } else {
        appState.soaSelectedVisitId = vid;
        appState.soaSelectedActId = null;
      }
      renderWorkspace();
    });
  });

  ws.querySelectorAll('[data-soa-inspect-visit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const vid = btn.dataset.soaInspectVisit;
      const aid = btn.dataset.soaInspectAct;
      if (appState.soaSelectedVisitId === vid && appState.soaSelectedActId === aid) {
        appState.soaSelectedVisitId = null;
        appState.soaSelectedActId = null;
      } else {
        appState.soaSelectedVisitId = vid;
        appState.soaSelectedActId = aid;
      }
      renderWorkspace();
    });
  });

  ws.querySelectorAll('[data-soa-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.soaDetailTab = btn.dataset.soaTab;
      renderWorkspace();
    });
  });

  const dz = document.getElementById('import-dropzone');
  const fi = document.getElementById('import-file-input');
  if (dz && fi) {
    dz.addEventListener('click', () => fi.click());
    dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file) handleImportedFile(file);
    });
    fi.addEventListener('change', () => {
      if (fi.files[0]) handleImportedFile(fi.files[0]);
    });
  }

  ws.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => handleAction(btn.dataset.action, btn.dataset));
  });
}

function handleImportedFile(file) {
  const reader = new FileReader();
  reader.onload = () => inspectRawJson(String(reader.result), file.name);
  reader.readAsText(file);
}

function inspectRawJson(rawText, filename = 'pasted.json') {
  try {
    const parsed = JSON.parse(rawText);
    appState.importedJson = parsed;
    appState.importedValidation = validateUsdm(parsed);
    appState.importedFilename = filename;
    showToast(appState.importedValidation.valid ? 'Valid USDM v4.0.0 file!' : 'Validation completed with issues.');
    renderWorkspace();
  } catch (err) {
    showToast(`Invalid JSON syntax: ${err.message}`);
  }
}

function handleAction(action, data) {
  const s = appState.study;

  if (action === 'reset-explore-filters') {
    appState.exploreFilters = {
      designType: 'all',
      phaseModel: 'all',
      depth: 'full',
      modules: {
        blinding: true,
        decisionBranch: true,
        estimands: true,
        biomedicalConcepts: true,
        devicesBiospecimens: true,
        amendmentsNarrative: true
      }
    };
    renderWorkspace();
    showToast('Reset Explore filters');
  } else if (action === 'inspect-ref') {
    const ref = REFERENCE_SCENARIOS.find(r => r.id === data.id);
    if (!ref) return;
    appState.activeReferenceJson = applyExploreFiltersToJson(ref.buildJson());
    appState.activeReferenceFilename = ref.filename;
    appState.study = parseUsdmToState(appState.activeReferenceJson);
    appState.soaSelectedTimelineId = null;
    appState.soaSelectedVisitId = null;
    appState.soaSelectedActId = null;
    refreshJsonPane(false);
    renderWorkspace();
    setDrawerOpen(true);
    showToast(`Loaded "${ref.title}"`);
  } else if (action === 'download-ref') {
    const ref = REFERENCE_SCENARIOS.find(r => r.id === data.id);
    if (!ref) return;
    const filtered = applyExploreFiltersToJson(ref.buildJson());
    downloadFile(ref.filename, JSON.stringify(filtered, null, 2));
    showToast(`Downloaded ${ref.filename}`);
  } else if (action === 'download-ref-pack') {
    const files = REFERENCE_SCENARIOS.map(ref => {
      const json = applyExploreFiltersToJson(ref.buildJson());
      return { name: ref.filename, content: JSON.stringify(json, null, 2), meta: { filename: ref.filename, title: ref.title, validation: validateUsdm(json) } };
    });
    const zipEntries = files.map(f => ({ name: f.name, content: f.content }));
    zipEntries.push({
      name: 'manifest.json',
      content: JSON.stringify({
        generator: 'USDM 4.0 Studio',
        usdmVersion: '4.0.0',
        cdiscCoreChecked: true,
        generatedAt: new Date().toISOString(),
        scenarios: files.map(f => ({
          filename: f.meta.filename,
          title: f.meta.title,
          valid: f.meta.validation.valid,
          objects: f.meta.validation.stats.totalObjects,
          classesUsed: f.meta.validation.stats.classesUsedCount
        }))
      }, null, 2)
    });
    downloadFile('usdm_v4_full_reference_pack.zip', createZipBlob(zipEntries), 'application/zip');
    showToast(`Downloaded Reference Pack ZIP (${REFERENCE_SCENARIOS.length} studies)`);
  } else if (action === 'load-template') {
    const tpl = TEMPLATES.find(t => t.id === data.id);
    if (!tpl) return;
    appState.activeTemplateId = tpl.id;
    const st = tpl.createState();
    appState.study = st;
    if (appState.exploreFilters.depth === 'full') {
      const enriched = enrichToFullFeature(buildUsdmJson(st), {
        isBlinded: st.blindingSchema === 'C15228',
        includeDecisionBranch: appState.exploreFilters.modules.decisionBranch,
        businessUnit: `${st.therapeuticArea || 'Clinical'} Development`
      });
      appState.activeReferenceJson = applyExploreFiltersToJson(enriched, st);
      appState.activeReferenceFilename = `${tpl.id}_usdm_v4.json`;
      refreshJsonPane(false);
    } else {
      appState.activeReferenceJson = applyExploreFiltersToJson(buildUsdmJson(st), st);
      appState.activeReferenceFilename = `${tpl.id}_usdm_v4.json`;
      refreshJsonPane(false);
    }
    appState.soaSelectedTimelineId = null;
    appState.soaSelectedVisitId = null;
    appState.soaSelectedActId = null;
    appState.activeTab = 'builder';
    renderWorkspace();
    showToast(`Loaded "${tpl.title}" in Builder`);
  } else if (action === 'download-template') {
    const tpl = TEMPLATES.find(t => t.id === data.id);
    if (!tpl) return;
    const st = tpl.createState();
    const base = appState.exploreFilters.depth === 'full'
      ? enrichToFullFeature(buildUsdmJson(st), {
          isBlinded: st.blindingSchema === 'C15228',
          includeDecisionBranch: appState.exploreFilters.modules.decisionBranch,
          businessUnit: `${st.therapeuticArea || 'Clinical'} Development`
        })
      : buildUsdmJson(st);
    const json = applyExploreFiltersToJson(base, st);
    downloadFile(`${tpl.id}_usdm_v4.json`, JSON.stringify(json, null, 2));
    showToast(`Downloaded ${tpl.id}_usdm_v4.json`);
  } else if (action === 'go-builder') {
    appState.activeTab = 'builder';
    refreshJsonPane(true);
    renderWorkspace();
  } else if (action === 'go-soa') {
    appState.activeTab = 'soa';
    refreshJsonPane(true);
    renderWorkspace();
  } else if (action === 'add-arm') {
    const presets = [
      { name: 'ARM_HIGH_DOSE', label: 'Investigational High-Dose Arm', type: 'C174266' },
      { name: 'ARM_ACTIVE_COMP', label: 'Active Comparator Arm', type: 'C174267' },
      { name: 'ARM_EXTENSION', label: 'Open-Label Extension Arm', type: 'C174266' },
      { name: 'ARM_LOW_DOSE', label: 'Investigational Low-Dose Arm', type: 'C174266' }
    ];
    const p = presets[s.arms.length % presets.length];
    const suffix = s.arms.some(a => a.name === p.name) ? `_${s.arms.length + 1}` : '';
    s.arms.push({ key: `arm_${Date.now()}`, name: `${p.name}${suffix}`, label: `${p.label}${suffix ? ` ${s.arms.length + 1}` : ''}`, description: `Clinical participant group for ${p.label}`, type: p.type, dataOriginType: 'C188866', dataOriginDescription: 'Data collected prospectively during study conduct' });
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'remove-arm') {
    s.arms.splice(Number(data.idx), 1);
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'add-epoch') {
    const presets = [
      { name: 'EXTENSION_PERIOD', label: 'Open-Label Extension', type: 'C101526' },
      { name: 'WASHOUT_PERIOD', label: 'Washout Period', type: 'C42872' },
      { name: 'MAINTENANCE_PERIOD', label: 'Maintenance Treatment', type: 'C101526' },
      { name: 'LONG_TERM_FOLLOWUP', label: 'Long-Term Follow-Up', type: 'C202578' }
    ];
    const p = presets[s.epochs.length % presets.length];
    const suffix = s.epochs.some(e => e.name === p.name) ? `_${s.epochs.length + 1}` : '';
    s.epochs.push({ key: `ep_${Date.now()}`, name: `${p.name}${suffix}`, label: p.label, description: `${p.label} study epoch`, type: p.type });
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'remove-epoch') {
    s.epochs.splice(Number(data.idx), 1);
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'add-element') {
    const n = s.elements.length + 1;
    s.elements.push({ key: `el_${Date.now()}`, name: `ELEM_REGIMEN_${n}`, label: `Extension Regimen ${n}`, description: 'Protocol-defined study treatment or observation element', interventionKeys: [], startRule: 'Completion of prior epoch', endRule: 'End of scheduled element period' });
    refreshJsonPane(true); renderWorkspace();
    showToast(`Added Extension Regimen ${n}`);
  } else if (action === 'add-objective') {
    const n = s.objectives.length + 1;
    const isPrim = n === 1;
    s.objectives.push({
      level: isPrim ? 'C85826' : (n === 2 ? 'C85827' : 'C163559'),
      label: isPrim ? 'Primary Efficacy Objective' : (n === 2 ? 'Secondary Safety Objective' : 'Exploratory Biomarker Objective'),
      text: isPrim ? 'To evaluate the primary clinical efficacy outcome compared with control at End of Treatment.' : (n === 2 ? 'To evaluate the safety, tolerability, and laboratory profile throughout the study.' : 'To explore changes in pharmacodynamic and disease-related biomarkers from baseline.'),
      endpoints: [{
        level: isPrim ? 'C94496' : (n === 2 ? 'C139173' : 'C170559'),
        label: isPrim ? 'Primary Clinical Efficacy Endpoint' : (n === 2 ? 'Incidence of Treatment-Emergent Adverse Events' : 'Change from Baseline in Biomarker Panel'),
        text: isPrim ? 'Mean change from baseline to End of Treatment in the primary efficacy measure.' : (n === 2 ? 'Proportion of participants experiencing TEAEs, SAEs, or discontinuation due to AEs.' : 'Percent change from baseline to End of Treatment in circulating biomarker concentrations.'),
        purpose: isPrim ? 'Primary efficacy evaluation' : 'Secondary / exploratory clinical assessment'
      }]
    });
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'remove-objective') {
    s.objectives.splice(Number(data.idx), 1);
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'add-criterion') {
    const inclCount = s.eligibilityCriteria.filter(c => c.category !== 'C25370').length + 1;
    const presets = [
      { category: 'C25532', label: 'Written Informed Consent & Protocol Compliance', text: 'Willing and able to provide written informed consent and comply with all scheduled study visits and procedures.' },
      { category: 'C25532', label: 'Adequate Hepatic and Renal Function', text: 'Adequate hepatic (ALT/AST <= 2.5x ULN) and renal function (eGFR >= 45 mL/min/1.73m2) at Screening.' },
      { category: 'C25370', label: 'Recent Investigational Drug Exposure', text: 'Participation in another interventional clinical study or receipt of an investigational agent within 30 days prior to Screening.' },
      { category: 'C25370', label: 'Pregnancy or Inadequate Contraception', text: 'Pregnant or breastfeeding females, or participants of childbearing potential unwilling to use highly effective contraception.' }
    ];
    const p = presets[s.eligibilityCriteria.length % presets.length];
    const isExcl = p.category === 'C25370';
    const countInCat = s.eligibilityCriteria.filter(c => (c.category === 'C25370') === isExcl).length + 1;
    s.eligibilityCriteria.push({
      identifier: `${isExcl ? 'E' : 'I'}${String(countInCat).padStart(2, '0')}`,
      category: p.category,
      label: p.label,
      text: p.text
    });
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'remove-criterion') {
    s.eligibilityCriteria.splice(Number(data.idx), 1);
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'add-intervention') {
    const n = s.interventions.length + 1;
    s.interventions.push({ key: `iv_${Date.now()}`, name: `ACTIVE_COMPARATOR_${n}`, label: `Active Comparator ${n * 25} mg`, description: 'Standard-of-care or investigational study intervention', role: n === 1 ? 'C41161' : 'C68609', type: 'C1909', doseValue: n * 25, doseUnit: 'C28253', route: 'C38288', frequency: 'C25473' });
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'remove-intervention') {
    s.interventions.splice(Number(data.idx), 1);
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'add-visit') {
    const lastDay = s.encounters.length ? Number(s.encounters[s.encounters.length - 1].day) : -14;
    const newDay = lastDay + 14;
    const weekNum = Math.max(1, Math.round(newDay / 7));
    const key = `v_${Date.now()}`;
    const baseName = `WEEK_${weekNum}_VISIT`;
    const uniqueName = s.encounters.some(e => e.name === baseName) ? `${baseName}_D${newDay}` : baseName;
    s.encounters.push({
      key,
      name: uniqueName,
      label: `Week ${weekNum} Visit`,
      epochKey: s.epochs[s.epochs.length - 1]?.key || '',
      day: newDay,
      timingLabel: `Week ${weekNum} (Day ${newDay})`,
      windowLower: 3,
      windowUpper: 3,
      setting: 'C211570',
      contactMode: 'C175574'
    });
    s.soaMatrix[key] = s.activities.length > 1 ? [s.activities[1].key] : (s.activities[0] ? [s.activities[0].key] : []);
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'remove-visit') {
    const removed = s.encounters.splice(Number(data.idx), 1)[0];
    if (removed) delete s.soaMatrix[removed.key];
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'add-activity') {
    const activityLibrary = [
      { name: 'PHYSICAL_EXAM', label: 'Complete Physical Examination', description: 'Comprehensive head-to-toe clinical physical examination' },
      { name: 'URINALYSIS', label: 'Urinalysis & Microscopy', description: 'Urine dipstick for protein, glucose, blood, and microscopy if indicated' },
      { name: 'PREGNANCY_TEST', label: 'Serum / Urine Pregnancy Test', description: 'Beta-hCG pregnancy testing for participants of childbearing potential' },
      { name: 'PK_BLOOD_SAMPLE', label: 'Pharmacokinetic (PK) Blood Draw', description: 'Pre-dose and post-dose plasma collection for drug concentration assay' },
      { name: 'EQ5D_QOL_SURVEY', label: 'Quality of Life (EQ-5D-5L) Survey', description: 'Validated health-related quality of life patient-reported outcome' },
      { name: 'BIOMARKER_PANEL', label: 'Exploratory Biomarker Blood Draw', description: 'Serum and plasma aliquots for translational biomarker profiling' },
      { name: 'MEDICAL_HISTORY', label: 'Demographics & Medical History', description: 'Capture baseline demographics, medical/surgical history, and prior therapies' },
      { name: 'CONMED_REVIEW', label: 'Concomitant Medication Review', description: 'Review all prescription, OTC, and herbal concomitant medications' }
    ];
    const existingNames = new Set(s.activities.map(a => a.name));
    const pickAct = activityLibrary.find(a => !existingNames.has(a.name)) || {
      name: `CLINICAL_ASSESSMENT_${s.activities.length + 1}`,
      label: `Targeted Clinical Assessment ${s.activities.length + 1}`,
      description: 'Protocol-specified clinical evaluation'
    };
    s.activities.push({ key: `act_${Date.now()}`, ...pickAct });
    refreshJsonPane(true); renderWorkspace();
  } else if (action === 'toggle-soa-edit') {
    appState.soaEditMode = !appState.soaEditMode;
    renderWorkspace();
  } else if (action === 'soa-remove-mark') {
    const set = new Set(s.soaMatrix[data.encKey] || []);
    set.delete(data.actKey);
    s.soaMatrix[data.encKey] = [...set];
    appState.soaSelectedActId = null;
    refreshJsonPane(true);
    renderWorkspace();
    showToast('Removed activity from visit');
  } else if (action === 'soa-copy-obj') {
    const pre = document.getElementById('csoa-json-pre');
    if (pre) {
      navigator.clipboard?.writeText(pre.textContent || '');
      showToast('Copied USDM object JSON');
    }
  } else if (action === 'parse-pasted') {
    const txt = document.getElementById('import-paste-area')?.value || '';
    if (!txt.trim()) { showToast('Paste USDM JSON first.'); return; }
    inspectRawJson(txt, 'pasted_usdm.json');
  } else if (action === 'load-imported') {
    if (!appState.importedJson) return;
    appState.study = parseUsdmToState(appState.importedJson);
    appState.activeTemplateId = '';
    appState.activeTab = 'builder';
    refreshJsonPane(true);
    renderWorkspace();
    showToast('Loaded imported study into Builder!');
  } else if (action === 'run-pyscript-check') {
    runInBrowserPyScript();
  } else if (action === 'download-backend') {
    downloadPythonBackendZip();
  } else if (action === 'download-backend-file') {
    downloadSingleBackendFile(data.file);
  } else if (action === 'test-backend') {
    testPythonBackend();
  } else if (action === 'run-backend-check') {
    runPythonBackendValidation();
  }
}

async function runInBrowserPyScript() {
  const payload = appState.importedJson || currentJson;
  const targetName = appState.importedJson ? (appState.importedFilename || 'imported_usdm.json') : activeFilename();
  appState.pyscriptBusy = true;
  appState.pyscriptStatus = 'Starting PyScript runtime...';
  renderWorkspace();
  try {
    const res = await runPyScriptValidation(payload, (statusMsg) => {
      appState.pyscriptStatus = statusMsg;
      renderWorkspace();
    });
    appState.pyscriptResult = { ...res, targetName };
    appState.pyscriptStatus = '';
    showToast(res.valid ? 'PyScript (usdm4) validation PASSED!' : 'PyScript (usdm4) reported issues.');
  } catch (err) {
    appState.pyscriptStatus = '';
    appState.pyscriptResult = {
      valid: false,
      targetName,
      message: err.message || 'PyScript failed to run.',
      errors: [{ loc: 'pyscript', type: 'runtime', msg: String(err.message || err) }]
    };
    showToast('PyScript error — see details.');
  } finally {
    appState.pyscriptBusy = false;
    renderWorkspace();
  }
}

function downloadSingleBackendFile(filename) {
  if (!filename || !(filename in BACKEND_FILES)) {
    showToast(`File not found: ${filename}`);
    return;
  }
  downloadFile(filename, BACKEND_FILES[filename], 'text/plain;charset=utf-8');
  showToast(`Downloaded ${filename}!`);
}

function downloadPythonBackendZip() {
  const entries = Object.entries(BACKEND_FILES).map(([name, content]) => ({
    name: `usdm-core-backend/${name}`,
    content
  }));
  downloadFile('usdm_core_python_backend.zip', createZipBlob(entries), 'application/zip');
  showToast('Downloaded usdm_core_python_backend.zip!');
}

function getBackendBaseUrl() {
  const inp = document.getElementById('backend-url-input');
  if (inp && inp.value.trim()) {
    appState.backendUrl = inp.value.trim().replace(/\/+$/, '');
  }
  return appState.backendUrl;
}

async function testPythonBackend() {
  const baseUrl = getBackendBaseUrl();
  appState.backendBusy = true;
  renderWorkspace();
  try {
    const resp = await fetch(`${baseUrl}/health`);
    const data = await resp.json();
    appState.backendHealth = { ok: resp.ok, engines: data.engines, message: '' };
    showToast('Connected to local Python backend!');
  } catch {
    appState.backendHealth = { ok: false, message: `Could not reach ${baseUrl}. Start it locally with: python3 server.py` };
    showToast('Backend not reachable — run python3 server.py locally.');
  } finally {
    appState.backendBusy = false;
    renderWorkspace();
  }
}

async function runPythonBackendValidation() {
  const baseUrl = getBackendBaseUrl();
  const payload = appState.importedJson || currentJson;
  const targetName = appState.importedJson ? (appState.importedFilename || 'imported_usdm.json') : activeFilename();
  appState.backendBusy = true;
  renderWorkspace();
  try {
    const resp = await fetch(`${baseUrl}/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await resp.json();
    appState.backendHealth = { ok: true, engines: data.engines, message: '' };
    appState.backendResult = { ...data, targetName };
    showToast(data.valid ? 'Python backend validation PASSED!' : 'Python backend reported issues.');
  } catch {
    appState.backendHealth = { ok: false, message: `Could not reach ${baseUrl}. Start it locally with: python3 server.py` };
    showToast('Backend not reachable — run python3 server.py locally.');
  } finally {
    appState.backendBusy = false;
    renderWorkspace();
  }
}

async function loadLatestCommitTime() {
  const el = document.getElementById('build-commit-meta');
  if (!el) return;
  try {
    const resp = await fetch('https://api.github.com/repos/DarshanBharat/usdm-json-generator/commits/main');
    if (!resp.ok) return;
    const data = await resp.json();
    const sha = (data.sha || '').slice(0, 7);
    const iso = data.commit?.committer?.date || data.commit?.author?.date;
    if (iso) {
      const dt = new Date(iso);
      const formatted = dt.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      el.textContent = `${sha} · ${formatted} IST`;
      el.title = `Latest GitHub commit ${sha} (${formatted} IST)`;
    }
  } catch {
    // Keep fallback IST timestamp
  }
}

// --- Global Controls ---
function init() {
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.activeTab = btn.dataset.tab;
      window.scrollTo({ top: 0, behavior: 'instant' });
      renderWorkspace();
    });
  });

  document.getElementById('btn-open-json').addEventListener('click', () => setDrawerOpen(!appState.drawerOpen));
  document.getElementById('btn-ctx-inspect').addEventListener('click', () => setDrawerOpen(true));
  document.getElementById('btn-close-json').addEventListener('click', () => setDrawerOpen(false));
  document.getElementById('drawer-backdrop').addEventListener('click', () => setDrawerOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && appState.drawerOpen) setDrawerOpen(false);
  });

  document.getElementById('btn-random-full').addEventListener('click', () => {
    const randomSeed = Math.floor(Math.random() * 1000000000);
    const rnd = generateRandomFullStudy(randomSeed);
    appState.activeReferenceJson = rnd.json;
    appState.activeReferenceFilename = rnd.filename;
    appState.study = structuredClone(rnd.state);
    appState.activeTemplateId = '';
    refreshJsonPane(false);
    renderWorkspace();
    showToast(`Generated ${rnd.studyId} (${currentValidation.stats.classesUsedCount} classes)`);
  });

  document.getElementById('btn-format-toggle').addEventListener('click', () => {
    appState.minified = !appState.minified;
    refreshJsonPane();
  });

  document.getElementById('btn-copy-json').addEventListener('click', async () => {
    const raw = appState.minified ? JSON.stringify(currentJson) : JSON.stringify(currentJson, null, 2);
    try {
      await navigator.clipboard.writeText(raw);
      showToast('Copied USDM v4.0.0 JSON!');
    } catch {
      showToast('Copy failed — use Download JSON instead.');
    }
  });

  const doDownload = () => {
    const raw = appState.minified ? JSON.stringify(currentJson) : JSON.stringify(currentJson, null, 2);
    downloadFile(activeFilename(), raw);
    showToast(`Downloaded ${activeFilename()}`);
  };
  document.getElementById('btn-top-download').addEventListener('click', doDownload);
  document.getElementById('btn-pane-download').addEventListener('click', doDownload);
  document.getElementById('btn-drawer-pyscript').addEventListener('click', () => {
    setDrawerOpen(false);
    appState.activeTab = 'import';
    appState.validateSegment = 'pyscript';
    window.scrollTo({ top: 0, behavior: 'instant' });
    renderWorkspace();
    runInBrowserPyScript();
  });

  document.getElementById('btn-toggle-issues').addEventListener('click', () => {
    appState.showIssues = !appState.showIssues;
    refreshJsonPane();
  });

  loadLatestCommitTime();
  refreshJsonPane();
  renderWorkspace();
}

init();
