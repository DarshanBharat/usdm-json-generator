// USDM 4.0 Studio — Interactive Application Controller

import { CT } from './usdm-ct.js';
import { buildUsdmJson, parseUsdmToState } from './usdm-builder.js';
import { validateUsdm } from './usdm-validator.js';
import { TEMPLATES, generateSyntheticBatch } from './usdm-templates.js';
import { REFERENCE_SCENARIOS, generateRandomFullStudy, enrichToFullFeature } from './usdm-reference-scenarios.js';
import { createZipBlob } from './zip-writer.js';

const appState = {
  activeTab: 'templates',
  builderSection: 'overview',
  activeTemplateId: TEMPLATES[0].id,
  activeReferenceJson: null,
  activeReferenceFilename: '',
  study: TEMPLATES[0].createState(),
  minified: false,
  jsonCollapsed: false,
  showIssues: false,
  batchConfig: { count: 5, designMix: 'mixed', complexity: 'full', seed: 2026 },
  batchResults: [],
  importedJson: null,
  importedValidation: null,
  importedFilename: '',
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

// --- Live JSON & Validation Refresh ---
function refreshJsonPane(clearRef = false) {
  if (clearRef) {
    appState.activeReferenceJson = null;
    appState.activeReferenceFilename = '';
  }
  currentJson = appState.activeReferenceJson || buildUsdmJson(appState.study);
  currentValidation = validateUsdm(currentJson);

  const raw = appState.minified ? JSON.stringify(currentJson) : JSON.stringify(currentJson, null, 2);
  const kb = (new Blob([raw]).size / 1024).toFixed(1);

  document.getElementById('json-size-badge').textContent = `${kb} KB`;
  document.getElementById('active-study-filename').textContent = activeFilename();
  document.getElementById('btn-format-toggle').textContent = appState.minified ? 'Formatted' : 'Minified';

  // Highlight preview (cap syntax highlighting at 220KB for instant 60fps typing)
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

  const v = currentValidation;
  strip.classList.toggle('is-valid', v.valid);
  strip.classList.toggle('is-invalid', !v.valid);

  if (v.valid) {
    summary.textContent = `✓ Valid USDM v4.0.0 · CDISC CORE (${v.warnings.length} warnings)`;
  } else {
    summary.textContent = `✕ ${v.errors.length} CDISC CORE / Schema Error(s)`;
  }

  stats.textContent = `${v.stats.totalObjects} objects · ${v.stats.classesUsedCount} classes · ${v.stats.coreRulesEvaluated} CORE checks · ${v.stats.refChecks} refs`;

  const allIssues = [
    ...v.errors.map(e => ({ sev: 'ERROR', ...e })),
    ...v.warnings.map(w => ({ sev: 'WARN', ...w }))
  ];

  if (allIssues.length > 0) {
    toggleBtn.style.display = 'inline-flex';
    toggleBtn.textContent = appState.showIssues ? 'Hide Details' : `Details (${allIssues.length})`;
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
  if (appState.activeTab === 'templates') ws.innerHTML = renderTemplatesView();
  else if (appState.activeTab === 'builder') ws.innerHTML = renderBuilderView();
  else if (appState.activeTab === 'soa') ws.innerHTML = renderSoaView();
  else if (appState.activeTab === 'batch') ws.innerHTML = renderBatchView();
  else if (appState.activeTab === 'import') ws.innerHTML = renderImportView();

  bindWorkspaceEvents();
}

// 1. TEMPLATES VIEW
function renderTemplatesView() {
  const refCards = REFERENCE_SCENARIOS.map(ref => {
    const isActive = appState.activeReferenceFilename === ref.filename;
    return `
      <article class="template-card ${isActive ? 'active-template' : ''}">
        <div class="template-top">
          <span class="badge badge-valid">${esc(ref.badge)}</span>
          <span class="badge">Reference Test</span>
        </div>
        <h3>${esc(ref.title)}</h3>
        <p>${esc(ref.summary)}</p>
        <div class="tag-row">
          ${ref.highlights.map(h => `<span class="tag">${esc(h)}</span>`).join('')}
        </div>
        <div class="template-actions">
          <button class="btn btn-primary btn-sm" data-action="inspect-ref" data-id="${esc(ref.id)}">Inspect Live JSON</button>
          <button class="btn btn-sm" data-action="download-ref" data-id="${esc(ref.id)}">Download JSON</button>
        </div>
      </article>
    `;
  }).join('');

  const cards = TEMPLATES.map(tpl => {
    const isActive = !appState.activeReferenceJson && tpl.id === appState.activeTemplateId;
    return `
      <article class="template-card ${isActive ? 'active-template' : ''}">
        <div class="template-top">
          <span class="badge badge-accent">${esc(tpl.badge)}</span>
          <span class="badge">${esc(tpl.category)}</span>
        </div>
        <h3>${esc(tpl.title)}</h3>
        <p>${esc(tpl.summary)}</p>
        <div class="tag-row">
          ${tpl.highlights.map(h => `<span class="tag">${esc(h)}</span>`).join('')}
        </div>
        <div class="template-actions">
          <button class="btn btn-primary btn-sm" data-action="load-template" data-id="${esc(tpl.id)}">Load &amp; Customize</button>
          <button class="btn btn-sm" data-action="download-template" data-id="${esc(tpl.id)}">Download JSON</button>
        </div>
      </article>
    `;
  }).join('');

  return `
    <div class="view-header">
      <div>
        <h2>Full-Feature USDM v4.0.0 Reference Scenarios</h2>
        <p>Every major USDM v4.0.0 class &amp; optional field populated (up to 76 classes: Estimands, BiomedicalConcepts, IMP Ingredients, MedicalDevices, Roles/Masking, Sites, Abbreviations, Biospecimens, Amendments, Decision Branching) — verified against CDISC CORE rules &amp; official <code>usdm_model</code>.</p>
      </div>
      <button id="btn-download-ref-pack" class="btn btn-primary" data-action="download-ref-pack">Download Full Reference Pack (ZIP)</button>
    </div>

    <section class="template-grid" style="margin-bottom:28px;">${refCards}</section>

    <div class="view-header">
      <div>
        <h2>Customizable Study Templates</h2>
        <p>Start with an approachable clinical trial preset and customize every field interactively in <strong>Study Builder</strong> and <strong>SoA Matrix</strong>.</p>
      </div>
      <button class="btn" data-action="go-builder">Open Study Builder →</button>
    </div>

    <div class="info-banner">
      <div>
        <strong>CDISC CORE + Schema Validation:</strong> Every JSON generated or imported here is validated live against all 81 official CDISC DDF-RA v4.0.0 OpenAPI schemas, CDISC CORE conformance rules (<code>DDF00xxx</code>), cross-reference ID integrity, and CDISC Controlled Terminology (<code>2025-09-26</code>).
      </div>
    </div>

    <section class="template-grid">${cards}</section>
  `;
}

// 2. STUDY BUILDER VIEW
function renderBuilderView() {
  const sections = [
    { id: 'overview', label: '1. Overview & IDs' },
    { id: 'design', label: '2. Design & Population' },
    { id: 'structure', label: '3. Arms, Epochs & Cells' },
    { id: 'objectives', label: '4. Objectives & Eligibility' },
    { id: 'interventions', label: '5. Interventions' }
  ];

  const subnav = sections.map(s => `
    <button class="subnav-btn ${appState.builderSection === s.id ? 'active' : ''}" data-builder-sec="${s.id}">${s.label}</button>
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
        <h2>Interactive Study Builder</h2>
        <p>Edit any field below — the official USDM v4.0.0 JSON and schema validator on the right update in real time.</p>
      </div>
      <button class="btn" data-action="go-soa">Edit Schedule of Activities →</button>
    </div>
    <div class="subnav">${subnav}</div>
    ${body}
  `;
}

function renderBuilderOverview() {
  const s = appState.study;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Study Identification &amp; Titles</h3>
          <p class="card-subtitle">Maps to Study, StudyVersion, StudyIdentifier, Organization, and StudyTitle classes.</p>
        </div>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="f-studyId">Sponsor Study ID <span class="field-hint">Required</span></label>
          <input id="f-studyId" type="text" data-bind="studyId" value="${esc(s.studyId)}" />
        </div>
        <div class="field">
          <label for="f-nctId">ClinicalTrials.gov ID (NCT) <span class="field-hint">Optional</span></label>
          <input id="f-nctId" type="text" data-bind="nctId" placeholder="NCT06812401" value="${esc(s.nctId)}" />
        </div>
        <div class="field">
          <label for="f-studyName">Study Short Name <span class="field-hint">Study.name</span></label>
          <input id="f-studyName" type="text" data-bind="studyName" value="${esc(s.studyName)}" />
        </div>
        <div class="field">
          <label for="f-acronym">Study Acronym <span class="field-hint">C94108</span></label>
          <input id="f-acronym" type="text" data-bind="acronym" value="${esc(s.acronym)}" />
        </div>
        <div class="field full">
          <label for="f-officialTitle">Official Study Title <span class="field-hint">C207616</span></label>
          <textarea id="f-officialTitle" data-bind="officialTitle">${esc(s.officialTitle)}</textarea>
        </div>
        <div class="field full">
          <label for="f-briefTitle">Brief Study Title <span class="field-hint">C207615</span></label>
          <input id="f-briefTitle" type="text" data-bind="briefTitle" value="${esc(s.briefTitle)}" />
        </div>
        <div class="field full">
          <label for="f-rationale">Version Rationale <span class="field-hint">StudyVersion.rationale</span></label>
          <textarea id="f-rationale" data-bind="rationale">${esc(s.rationale)}</textarea>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Sponsor, Governance &amp; Protocol Document</h3>
          <p class="card-subtitle">Maps to Organization, GovernanceDate, StudyDefinitionDocument (ICH M11), and StudyAmendment.</p>
        </div>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="f-sponsorName">Sponsor Organization Name</label>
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
          <label for="f-approvalDate">Approval Date (ISO 8601)</label>
          <input id="f-approvalDate" type="date" data-bind="approvalDate" value="${esc(s.approvalDate)}" />
        </div>
        <div class="field">
          <label for="f-documentStatus">Protocol Document Status</label>
          <select id="f-documentStatus" data-bind="documentStatus">${selectOptions('documentStatus', s.documentStatus)}</select>
        </div>
        <div class="field">
          <label>Optional USDM v4.0 Modules</label>
          <div class="checkbox-row">
            <label class="chip-check"><input type="checkbox" data-bind-bool="includeDocument" ${s.includeDocument ? 'checked' : ''} /> Include ICH M11 Document</label>
            <label class="chip-check"><input type="checkbox" data-bind-bool="includeAmendment" ${s.includeAmendment ? 'checked' : ''} /> Include Amendment 1</label>
          </div>
        </div>
        ${s.includeAmendment ? `
          <div class="field">
            <label for="f-amendReason">Amendment Primary Reason</label>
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
          <p class="card-subtitle">USDM v4.0 uses distinct classes for InterventionalStudyDesign and ObservationalStudyDesign.</p>
        </div>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="f-designKind">USDM v4.0 Design Class</label>
          <select id="f-designKind" data-bind-rerender="designKind">
            <option value="InterventionalStudyDesign" ${!isObs ? 'selected' : ''}>InterventionalStudyDesign (C98388)</option>
            <option value="ObservationalStudyDesign" ${isObs ? 'selected' : ''}>ObservationalStudyDesign (C16084)</option>
          </select>
        </div>
        ${!isObs ? `
          <div class="field">
            <label for="f-studyPhase">Trial Phase <span class="field-hint">AliasCode</span></label>
            <select id="f-studyPhase" data-bind="studyPhase">${selectOptions('studyPhase', s.studyPhase)}</select>
          </div>
          <div class="field">
            <label for="f-intModel">Interventional Model</label>
            <select id="f-intModel" data-bind="interventionalModel">${selectOptions('interventionalModel', s.interventionalModel)}</select>
          </div>
          <div class="field">
            <label for="f-blinding">Blinding Schema <span class="field-hint">AliasCode</span></label>
            <select id="f-blinding" data-bind="blindingSchema">${selectOptions('blindingSchema', s.blindingSchema)}</select>
          </div>
        ` : `
          <div class="field">
            <label for="f-obsModel">Observational Model</label>
            <select id="f-obsModel" data-bind="observationalModel">${selectOptions('observationalModel', s.observationalModel)}</select>
          </div>
          <div class="field">
            <label for="f-timePersp">Time Perspective <span class="field-hint">Required</span></label>
            <select id="f-timePersp" data-bind="timePerspective">${selectOptions('timePerspective', s.timePerspective)}</select>
          </div>
          <div class="field">
            <label for="f-sampling">Sampling Method</label>
            <select id="f-sampling" data-bind="samplingMethod">${selectOptions('samplingMethod', s.samplingMethod)}</select>
          </div>
        `}
        <div class="field full">
          <label>Design Characteristics (CDISC CT)</label>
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
          <p class="card-subtitle">Maps to Indication and StudyDesignPopulation (plannedEnrollmentNumber, plannedAge, plannedSex).</p>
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
          <label for="f-enroll">Planned Enrollment (Participants)</label>
          <input id="f-enroll" type="number" min="1" data-bind-num="plannedEnrollment" value="${esc(s.plannedEnrollment)}" />
        </div>
        <div class="field">
          <label for="f-sex">Planned Sex</label>
          <select id="f-sex" data-bind="plannedSex">${selectOptions('plannedSex', s.plannedSex)}</select>
        </div>
        <div class="field">
          <label for="f-minAge">Minimum Age (Years)</label>
          <input id="f-minAge" type="number" min="0" max="120" data-bind-num="minAge" value="${esc(s.minAge)}" />
        </div>
        <div class="field">
          <label for="f-maxAge">Maximum Age (Years)</label>
          <input id="f-maxAge" type="number" min="0" max="120" data-bind-num="maxAge" value="${esc(s.maxAge)}" />
        </div>
        <div class="field full">
          <div class="checkbox-row">
            <label class="chip-check"><input type="checkbox" data-bind-bool="includesHealthySubjects" ${s.includesHealthySubjects ? 'checked' : ''} /> Includes Healthy Volunteers</label>
            <label class="chip-check"><input type="checkbox" data-bind-bool="isRareDisease" ${s.isRareDisease ? 'checked' : ''} /> Rare Disease Indication</label>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderBuilderStructure() {
  const s = appState.study;
  return `
    <div class="info-banner">
      <div><strong>How USDM models study structure:</strong> <strong>Arms</strong> are participant groups, <strong>Epochs</strong> are sequential time periods (e.g., Screening → Treatment → Follow-Up), <strong>Elements</strong> are building blocks, and the <strong>StudyCell Matrix</strong> assigns an Element to every Arm × Epoch intersection.</div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Study Arms (${s.arms.length})</h3>
          <p class="card-subtitle">Each arm requires dataOriginType &amp; dataOriginDescription in USDM v4.0.</p>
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
              <div class="field"><label>Arm Type</label><select data-list="arms" data-idx="${idx}" data-field="type">${selectOptions('armType', arm.type)}</select></div>
              <div class="field"><label>Data Origin Type</label><select data-list="arms" data-idx="${idx}" data-field="dataOriginType">${selectOptions('dataOriginType', arm.dataOriginType)}</select></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Study Epochs (${s.epochs.length})</h3>
          <p class="card-subtitle">Automatically chained via previousId / nextId linked-list pointers.</p>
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
              <div class="field"><label>Epoch Label</label><input type="text" data-list="epochs" data-idx="${idx}" data-field="label" value="${esc(ep.label)}" /></div>
              <div class="field"><label>Epoch Type</label><select data-list="epochs" data-idx="${idx}" data-field="type">${selectOptions('epochType', ep.type)}</select></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">StudyCell Matrix (Arm × Epoch → Element)</h3>
          <p class="card-subtitle">Assign which StudyElement applies to each Arm during each Epoch (supports Parallel &amp; Crossover designs).</p>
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
          <p class="card-subtitle">Each Objective carries an official CDISC level code and one or more linked Endpoints.</p>
        </div>
        <button class="btn btn-sm btn-primary" data-action="add-objective">+ Add Objective</button>
      </div>
      <div class="item-list">
        ${s.objectives.length === 0 ? '<p class="card-subtitle">No objectives defined yet. Click "+ Add Objective" to add one.</p>' : ''}
        ${s.objectives.map((obj, idx) => `
          <div class="item-row">
            <div class="item-row-head">
              <span class="item-index">OBJECTIVE #${idx + 1}</span>
              <button class="btn btn-sm btn-danger" data-action="remove-objective" data-idx="${idx}">Remove</button>
            </div>
            <div class="form-grid">
              <div class="field"><label>Level</label><select data-obj-idx="${idx}" data-obj-field="level">${selectOptions('objectiveLevel', obj.level)}</select></div>
              <div class="field"><label>Short Label</label><input type="text" data-obj-idx="${idx}" data-obj-field="label" value="${esc(obj.label)}" /></div>
              <div class="field full"><label>Objective Statement</label><textarea data-obj-idx="${idx}" data-obj-field="text">${esc(obj.text)}</textarea></div>
              ${(obj.endpoints || []).map((ep, epIdx) => `
                <div class="field"><label>Primary Endpoint Level</label><select data-obj-idx="${idx}" data-ep-idx="${epIdx}" data-ep-field="level">${selectOptions('endpointLevel', ep.level)}</select></div>
                <div class="field"><label>Endpoint Label</label><input type="text" data-obj-idx="${idx}" data-ep-idx="${epIdx}" data-ep-field="label" value="${esc(ep.label)}" /></div>
                <div class="field full"><label>Endpoint Measurement Text</label><input type="text" data-obj-idx="${idx}" data-ep-idx="${epIdx}" data-ep-field="text" value="${esc(ep.text)}" /></div>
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
          <p class="card-subtitle">Automatically generates StudyVersion.eligibilityCriterionItems + linked EligibilityCriterion references per USDM v4.0.</p>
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
              <div class="field"><label>Identifier</label><input type="text" data-list="eligibilityCriteria" data-idx="${idx}" data-field="identifier" value="${esc(c.identifier)}" /></div>
              <div class="field"><label>Category</label><select data-list="eligibilityCriteria" data-idx="${idx}" data-field="category">${selectOptions('eligibilityCategory', c.category)}</select></div>
              <div class="field"><label>Criterion Text</label><input type="text" data-list="eligibilityCriteria" data-idx="${idx}" data-field="text" value="${esc(c.text)}" /></div>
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
          <h3 class="card-title">Study Interventions &amp; Administrations (${s.interventions.length})</h3>
          <p class="card-subtitle">Stored at StudyVersion.studyInterventions and referenced by StudyDesign &amp; StudyElements.</p>
        </div>
        <button class="btn btn-sm btn-primary" data-action="add-intervention">+ Add Intervention</button>
      </div>
      <div class="item-list">
        ${s.interventions.length === 0 ? '<p class="card-subtitle">No interventions defined (typical for non-interventional / observational studies). Click "+ Add Intervention" to add one.</p>' : ''}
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

// 3. SCHEDULE OF ACTIVITIES (SoA) MATRIX VIEW
function renderSoaView() {
  const s = appState.study;
  const epochByKey = new Map(s.epochs.map(e => [e.key, e.label]));

  return `
    <div class="view-header">
      <div>
        <h2>Interactive Schedule of Activities (SoA) Matrix</h2>
        <p>Click any cell to toggle whether an Activity occurs at a Visit. Automatically compiles USDM v4.0 <code>ScheduleTimeline</code>, <code>ScheduledActivityInstance</code>, and ISO-8601 <code>Timing</code> objects (aligned with CDISC USDM Handbook 2).</p>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-sm btn-primary" data-action="add-visit">+ Add Visit</button>
        <button class="btn btn-sm btn-primary" data-action="add-activity">+ Add Activity</button>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Visit × Activity Schedule Grid</h3>
          <p class="card-subtitle">${s.encounters.length} Visits · ${s.activities.length} Activities</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table soa-table">
          <thead>
            <tr>
              <th style="min-width:210px;">Activity</th>
              ${s.encounters.map(enc => `
                <th class="visit-col">
                  <span class="visit-epoch-pill">${esc(epochByKey.get(enc.epochKey) || 'Epoch')}</span>
                  <div>${esc(enc.label)}</div>
                  <span class="visit-timing-sub">Day ${enc.day}${enc.windowUpper ? ` (±${enc.windowUpper}d)` : ''}</span>
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
            ${s.activities.map(act => `
              <tr>
                <td>
                  <strong>${esc(act.label)}</strong>
                  <div class="brand-meta">${esc(act.name)}</div>
                </td>
                ${s.encounters.map(enc => {
                  const checked = (s.soaMatrix[enc.key] || []).includes(act.key);
                  return `
                    <td class="soa-cell" data-soa-enc="${esc(enc.key)}" data-soa-act="${esc(act.key)}" role="button" aria-pressed="${checked}" title="Toggle ${esc(act.label)} at ${esc(enc.label)}">
                      <span class="soa-mark ${checked ? 'checked' : ''}">${checked ? '✓' : ''}</span>
                    </td>
                  `;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Configure Visits (Encounters &amp; Timings)</h3>
          <p class="card-subtitle">Edit visit labels, study day offsets, windows, and assigned epochs.</p>
        </div>
      </div>
      <div class="item-list">
        ${s.encounters.map((enc, idx) => `
          <div class="item-row">
            <div class="item-row-head">
              <span class="item-index">VISIT #${idx + 1} (${esc(enc.name)})</span>
              ${s.encounters.length > 1 ? `<button class="btn btn-sm btn-danger" data-action="remove-visit" data-idx="${idx}">Remove</button>` : ''}
            </div>
            <div class="form-grid-3">
              <div class="field"><label>Visit Label</label><input type="text" data-list="encounters" data-idx="${idx}" data-field="label" value="${esc(enc.label)}" /></div>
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
    </div>
  `;
}

// 4. BATCH GENERATOR VIEW
function renderBatchView() {
  const cfg = appState.batchConfig;
  const rows = appState.batchResults.map((item, idx) => `
    <tr>
      <td><code style="font-family:var(--font-mono);font-size:12px;">${esc(item.filename)}</code></td>
      <td><strong>${esc(item.title)}</strong><div class="brand-meta">${esc(item.therapeuticArea)} · ${esc(item.designKind)}</div></td>
      <td>${item.armsCount} / ${item.visitsCount} / ${item.activitiesCount}</td>
      <td><span class="badge ${item.validation.valid ? 'badge-valid' : 'badge-error'}">${item.validation.valid ? '✓ Valid v4.0.0' : '✕ Invalid'}</span></td>
      <td style="white-space:nowrap;">
        <button class="btn btn-sm" data-action="batch-preview" data-idx="${idx}">Inspect</button>
        <button class="btn btn-sm" data-action="batch-download-one" data-idx="${idx}">JSON</button>
      </td>
    </tr>
  `).join('');

  return `
    <div class="view-header">
      <div>
        <h2>Synthetic USDM v4.0.0 Batch Generator</h2>
        <p>Generate multiple distinct, schema-validated CDISC USDM v4.0.0 JSON files in one click and download them all as a ZIP archive with a manifest.</p>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Batch Generation Parameters</h3>
          <p class="card-subtitle">Use the same seed to reproduce an identical test suite anytime.</p>
        </div>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="b-count">Number of USDM JSON Files (1–25)</label>
          <input id="b-count" type="number" min="1" max="25" value="${cfg.count}" />
        </div>
        <div class="field">
          <label for="b-mix">Study Design Mix</label>
          <select id="b-mix">
            <option value="mixed" ${cfg.designMix === 'mixed' ? 'selected' : ''}>Mixed (Interventional + Observational)</option>
            <option value="interventional" ${cfg.designMix === 'interventional' ? 'selected' : ''}>Interventional Only (Parallel, Crossover, Sequential)</option>
            <option value="observational" ${cfg.designMix === 'observational' ? 'selected' : ''}>Observational Only (Cohort, Case-Control)</option>
          </select>
        </div>
        <div class="field">
          <label for="b-comp">Payload Complexity</label>
          <select id="b-comp">
            <option value="full" ${cfg.complexity === 'full' ? 'selected' : ''}>Full-Feature (All 65–76 USDM v4.0.0 Classes Populated)</option>
            <option value="comprehensive" ${cfg.complexity === 'comprehensive' ? 'selected' : ''}>Comprehensive (Multi-arm, 6 Visits, Amendments)</option>
            <option value="standard" ${cfg.complexity === 'standard' ? 'selected' : ''}>Standard (Full Arms, Epochs, SoA, Objectives, ICH M11)</option>
            <option value="minimal" ${cfg.complexity === 'minimal' ? 'selected' : ''}>Minimal (Compact core structure)</option>
          </select>
        </div>
        <div class="field">
          <label for="b-seed">Random Seed</label>
          <input id="b-seed" type="number" value="${cfg.seed}" />
        </div>
      </div>
      <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
        <button id="btn-run-batch" class="btn btn-primary" data-action="run-batch">Generate ${cfg.count} USDM v4.0.0 Files</button>
        ${appState.batchResults.length > 0 ? `<button id="btn-download-zip" class="btn" data-action="download-zip">Download All (${appState.batchResults.length}) as ZIP</button>` : ''}
      </div>
    </div>

    ${appState.batchResults.length > 0 ? `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Generated Dataset (${appState.batchResults.length} files · 100% Validated)</h3>
            <p class="card-subtitle">Click "Inspect" on any row to load it into the Studio and live JSON viewer.</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Filename</th>
                <th>Study &amp; Design</th>
                <th>Arms / Visits / Acts</th>
                <th>USDM v4.0.0</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    ` : ''}
  `;
}

// 5. IMPORT & INSPECTOR VIEW
function renderImportView() {
  const imp = appState.importedJson;
  const val = appState.importedValidation;
  let inspectorHtml = '';

  if (imp && val) {
    const ver = imp.study?.versions?.[0];
    const des = ver?.studyDesigns?.[0];
    inspectorHtml = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Inspection Report: ${esc(appState.importedFilename || 'Pasted USDM JSON')}</h3>
            <p class="card-subtitle">USDM Version: <strong>${esc(imp.usdmVersion || 'Unknown')}</strong> · Design: <strong>${esc(des?.instanceType || 'None')}</strong></p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <span class="badge ${val.valid ? 'badge-valid' : 'badge-error'}">${val.valid ? '✓ Valid USDM v4.0.0' : `✕ ${val.errors.length} Error(s)`}</span>
            <button class="btn btn-primary btn-sm" data-action="load-imported">Load into Builder</button>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-box"><div class="stat-box-label">Total Objects</div><div class="stat-box-val">${val.stats.totalObjects}</div></div>
          <div class="stat-box"><div class="stat-box-label">USDM Classes</div><div class="stat-box-val">${val.stats.classesUsedCount}</div></div>
          <div class="stat-box"><div class="stat-box-label">Arms / Epochs</div><div class="stat-box-val">${des?.arms?.length || 0} / ${des?.epochs?.length || 0}</div></div>
          <div class="stat-box"><div class="stat-box-label">Visits / Acts</div><div class="stat-box-val">${des?.encounters?.length || 0} / ${des?.activities?.length || 0}</div></div>
          <div class="stat-box"><div class="stat-box-label">Ref Checks</div><div class="stat-box-val">${val.stats.refChecks}</div></div>
          <div class="stat-box"><div class="stat-box-label">CT Codes</div><div class="stat-box-val">${val.stats.ctChecks}</div></div>
        </div>

        ${val.errors.length > 0 || val.warnings.length > 0 ? `
          <div class="validation-issues" style="max-height:240px;">
            ${val.errors.map(e => `<div class="issue-item" style="border-left:3px solid var(--error);"><strong>[ERROR · ${esc(e.category)}]</strong> ${esc(e.path)}: ${esc(e.message)}</div>`).join('')}
            ${val.warnings.map(w => `<div class="issue-item" style="border-left:3px solid var(--warn);"><strong>[WARN · ${esc(w.category)}]</strong> ${esc(w.path)}: ${esc(w.message)}</div>`).join('')}
          </div>
        ` : `<p style="color:var(--valid);font-weight:600;margin:0;">All schema rules, cross-reference IDs, and CDISC Controlled Terminology checks passed with zero issues.</p>`}
      </div>
    `;
  }

  const bh = appState.backendHealth;
  const br = appState.backendResult;
  const backendCard = `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Official Python CDISC CORE &amp; usdm4 Backend</h3>
          <p class="card-subtitle">GitHub Pages is static (no online Python server). Download a <code>.py</code> script or full ZIP to run official <code>usdm4</code> + CDISC CORE CLI locally on your computer, then optionally connect this page to <code>http://127.0.0.1:8000</code>.</p>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button id="btn-download-server-py" class="btn btn-sm" data-action="download-backend-file" data-file="server.py">Download server.py</button>
          <button id="btn-download-cli-py" class="btn btn-sm" data-action="download-backend-file" data-file="cli_validate.py">Download cli_validate.py</button>
          <button id="btn-download-backend" class="btn btn-primary btn-sm" data-action="download-backend">Download ZIP</button>
        </div>
      </div>

      <div class="form-grid" style="align-items:end;">
        <div class="field">
          <label for="backend-url-input">Local Python Backend URL</label>
          <input id="backend-url-input" type="text" value="${esc(appState.backendUrl)}" placeholder="http://127.0.0.1:8000" />
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm" data-action="test-backend" ${appState.backendBusy ? 'disabled' : ''}>Test Connection</button>
          <button class="btn btn-primary btn-sm" data-action="run-backend-check" ${appState.backendBusy ? 'disabled' : ''}>${appState.backendBusy ? 'Running...' : 'Run Python CORE Check'}</button>
        </div>
      </div>

      ${bh ? `
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span class="badge ${bh.ok ? 'badge-valid' : 'badge-error'}">${bh.ok ? '✓ Connected' : '✕ Not Reachable'}</span>
          ${bh.ok ? `
            <span class="badge ${bh.engines?.usdm4?.available ? 'badge-valid' : 'badge-warn'}">usdm4: ${bh.engines?.usdm4?.available ? 'Ready' : 'Not Installed'}</span>
            <span class="badge ${bh.engines?.cdisc_core_cli?.available ? 'badge-valid' : 'badge-warn'}">CDISC CORE CLI: ${bh.engines?.cdisc_core_cli?.available ? 'Ready' : 'Not on PATH'}</span>
          ` : `<span class="field-hint">${esc(bh.message)}</span>`}
        </div>
      ` : ''}

      ${br ? `
        <div style="margin-top:14px;border-top:1px solid var(--border);padding-top:12px;">
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">
            <strong>Python Backend Result (${esc(br.targetName)}):</strong>
            <span class="badge ${br.usdm4?.valid ? 'badge-valid' : (br.usdm4?.valid === false ? 'badge-error' : 'badge-warn')}">usdm4: ${br.usdm4?.valid ? 'PASS' : (br.usdm4?.valid === false ? 'FAIL' : 'SKIPPED')}</span>
            <span class="badge ${br.cdisc_core?.valid ? 'badge-valid' : (br.cdisc_core?.valid === false ? 'badge-error' : 'badge-warn')}">CDISC CORE CLI: ${br.cdisc_core?.valid ? 'PASS' : (br.cdisc_core?.valid === false ? 'FAIL' : 'SKIPPED')}</span>
          </div>
          <div class="issue-item" style="margin-bottom:6px;"><strong>usdm4:</strong> ${esc(br.usdm4?.message || '')}</div>
          <div class="issue-item"><strong>CDISC CORE CLI:</strong> ${esc(br.cdisc_core?.message || '')}</div>
          ${(br.usdm4?.errors || []).map(e => `<div class="issue-item" style="border-left:3px solid var(--error);margin-top:4px;"><strong>[usdm4]</strong> ${esc(e.loc)}: ${esc(e.msg)}</div>`).join('')}
          ${(br.cdisc_core?.issues || []).slice(0, 25).map(i => `<div class="issue-item" style="border-left:3px solid var(--warn);margin-top:4px;"><strong>[CORE ${esc(i.core_id || '')}]</strong> ${esc(i.message || JSON.stringify(i))}</div>`).join('')}
        </div>
      ` : ''}
    </div>
  `;

  return `
    <div class="view-header">
      <div>
        <h2>Import &amp; Validate Existing USDM JSON</h2>
        <p>Upload or paste any USDM JSON file to validate it against all 81 official CDISC USDM v4.0.0 OpenAPI schemas, CDISC CORE rules, and Controlled Terminology — or connect the downloadable Python backend for official <code>usdm4</code> &amp; CORE CLI verification.</p>
      </div>
    </div>

    ${backendCard}

    <div id="import-dropzone" class="dropzone">
      <h3>Drop a USDM .json file here, or click to browse</h3>
      <p>100% client-side — your study data never leaves your browser unless you click "Run Python CORE Check".</p>
      <input id="import-file-input" type="file" accept=".json,application/json" style="display:none;" />
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Or Paste USDM JSON Directly</h3>
        </div>
        <button class="btn btn-primary btn-sm" data-action="parse-pasted">Validate Pasted JSON</button>
      </div>
      <textarea id="import-paste-area" rows="6" placeholder='{ "study": { ... }, "usdmVersion": "4.0.0" }'></textarea>
    </div>

    ${inspectorHtml}
  `;
}

// --- Event Binding ---
function bindWorkspaceEvents() {
  const ws = document.getElementById('workspace');

  // Sub-navigation in builder
  ws.querySelectorAll('[data-builder-sec]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.builderSection = btn.dataset.builderSec;
      renderWorkspace();
    });
  });

  // Simple scalar bindings
  ws.querySelectorAll('[data-bind]').forEach(el => {
    const handler = () => {
      appState.study[el.dataset.bind] = el.value;
      refreshJsonPane();
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  ws.querySelectorAll('[data-bind-rerender]').forEach(el => {
    el.addEventListener('change', () => {
      appState.study[el.dataset.bindRerender] = el.value;
      refreshJsonPane();
      renderWorkspace();
    });
  });

  ws.querySelectorAll('[data-bind-num]').forEach(el => {
    el.addEventListener('input', () => {
      appState.study[el.dataset.bindNum] = el.value === '' ? '' : Number(el.value);
      refreshJsonPane();
    });
  });

  ws.querySelectorAll('[data-bind-bool]').forEach(el => {
    el.addEventListener('change', () => {
      appState.study[el.dataset.bindBool] = el.checked;
      refreshJsonPane();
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
      refreshJsonPane();
    });
  });

  // Repeatable list bindings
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
        refreshJsonPane();
        if (el.dataset.list === 'encounters' && (field === 'day' || field === 'epochKey')) {
          renderWorkspace();
        }
      }
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  // StudyCell selectors
  ws.querySelectorAll('[data-cell-key]').forEach(sel => {
    sel.addEventListener('change', () => {
      appState.study.studyCells[sel.dataset.cellKey] = [sel.value];
      refreshJsonPane();
    });
  });

  // Objectives & Endpoints bindings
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
      refreshJsonPane();
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  // SoA Matrix cell toggles
  ws.querySelectorAll('[data-soa-enc]').forEach(cell => {
    cell.addEventListener('click', () => {
      const encKey = cell.dataset.soaEnc;
      const actKey = cell.dataset.soaAct;
      const set = new Set(appState.study.soaMatrix[encKey] || []);
      if (set.has(actKey)) set.delete(actKey);
      else set.add(actKey);
      appState.study.soaMatrix[encKey] = [...set];
      refreshJsonPane();
      renderWorkspace();
    });
  });

  // Batch inputs
  const bCount = document.getElementById('b-count');
  if (bCount) {
    const syncBatch = () => {
      appState.batchConfig = {
        count: Math.max(1, Math.min(25, Number(document.getElementById('b-count').value) || 5)),
        designMix: document.getElementById('b-mix').value,
        complexity: document.getElementById('b-comp').value,
        seed: Number(document.getElementById('b-seed').value) || 2026
      };
      const btn = document.getElementById('btn-run-batch');
      if (btn) btn.textContent = `Generate ${appState.batchConfig.count} USDM v4.0.0 Files`;
    };
    ['b-count', 'b-mix', 'b-comp', 'b-seed'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener('input', syncBatch); el.addEventListener('change', syncBatch); }
    });
  }

  // Import file dropzone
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

  // Action buttons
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

  if (action === 'inspect-ref') {
    const ref = REFERENCE_SCENARIOS.find(r => r.id === data.id);
    if (!ref) return;
    appState.activeReferenceJson = ref.buildJson();
    appState.activeReferenceFilename = ref.filename;
    appState.study = parseUsdmToState(appState.activeReferenceJson);
    refreshJsonPane(false);
    renderWorkspace();
    showToast(`Inspecting full-feature "${ref.title}"`);
  } else if (action === 'download-ref') {
    const ref = REFERENCE_SCENARIOS.find(r => r.id === data.id);
    if (!ref) return;
    downloadFile(ref.filename, JSON.stringify(ref.buildJson(), null, 2));
    showToast(`Downloaded ${ref.filename}`);
  } else if (action === 'download-ref-pack') {
    const files = REFERENCE_SCENARIOS.map(ref => {
      const json = ref.buildJson();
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
          classesUsed: f.meta.validation.stats.classesUsedCount,
          coreChecks: f.meta.validation.stats.coreRulesEvaluated
        }))
      }, null, 2)
    });
    downloadFile('usdm_v4_full_reference_pack.zip', createZipBlob(zipEntries), 'application/zip');
    showToast(`Downloaded ZIP with ${REFERENCE_SCENARIOS.length} full-feature reference studies!`);
  } else if (action === 'load-template') {
    const tpl = TEMPLATES.find(t => t.id === data.id);
    if (!tpl) return;
    appState.activeTemplateId = tpl.id;
    appState.study = tpl.createState();
    refreshJsonPane(true);
    renderWorkspace();
    showToast(`Loaded "${tpl.title}"`);
  } else if (action === 'download-template') {
    const tpl = TEMPLATES.find(t => t.id === data.id);
    if (!tpl) return;
    const json = buildUsdmJson(tpl.createState());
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
    const n = s.arms.length + 1;
    s.arms.push({ key: `arm_${Date.now()}`, name: `ARM_${n}`, label: `Study Arm ${n}`, description: '', type: 'C174266', dataOriginType: 'C188866', dataOriginDescription: 'Prospective study data' });
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'remove-arm') {
    s.arms.splice(Number(data.idx), 1);
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'add-epoch') {
    const n = s.epochs.length + 1;
    s.epochs.push({ key: `ep_${Date.now()}`, name: `EPOCH_${n}`, label: `Epoch ${n}`, description: '', type: 'C101526' });
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'remove-epoch') {
    s.epochs.splice(Number(data.idx), 1);
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'add-element') {
    const n = s.elements.length + 1;
    s.elements.push({ key: `el_${Date.now()}`, name: `ELEM_${n}`, label: `Element ${n}`, description: '', interventionKeys: [], startRule: '', endRule: '' });
    refreshJsonPane(); renderWorkspace();
    showToast(`Added Element ${n}`);
  } else if (action === 'add-objective') {
    const n = s.objectives.length + 1;
    s.objectives.push({
      level: n === 1 ? 'C85826' : 'C85827',
      label: `Objective ${n}`,
      text: 'Describe the clinical objective...',
      endpoints: [{ level: n === 1 ? 'C94496' : 'C139173', label: `Endpoint ${n}`, text: 'Describe the endpoint measurement...', purpose: 'Evaluate clinical outcome' }]
    });
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'remove-objective') {
    s.objectives.splice(Number(data.idx), 1);
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'add-criterion') {
    const n = s.eligibilityCriteria.length + 1;
    s.eligibilityCriteria.push({ identifier: `I${String(n).padStart(2, '0')}`, category: 'C25532', text: 'New eligibility criterion...' });
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'remove-criterion') {
    s.eligibilityCriteria.splice(Number(data.idx), 1);
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'add-intervention') {
    const n = s.interventions.length + 1;
    s.interventions.push({ key: `iv_${Date.now()}`, name: `INTERVENTION_${n}`, label: `Study Drug ${n}`, description: '', role: 'C41161', type: 'C1909', doseValue: 50, doseUnit: 'C28253', route: 'C38288', frequency: 'C25473' });
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'remove-intervention') {
    s.interventions.splice(Number(data.idx), 1);
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'add-visit') {
    const n = s.encounters.length + 1;
    const lastDay = s.encounters.length ? Number(s.encounters[s.encounters.length - 1].day) : -7;
    const key = `v_${Date.now()}`;
    s.encounters.push({
      key,
      name: `V${n}`,
      label: `Visit ${n}`,
      epochKey: s.epochs[s.epochs.length - 1]?.key || '',
      day: lastDay + 14,
      timingLabel: `Day ${lastDay + 14}`,
      windowLower: 2,
      windowUpper: 2,
      setting: 'C211570',
      contactMode: 'C175574'
    });
    s.soaMatrix[key] = s.activities[0] ? [s.activities[0].key] : [];
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'remove-visit') {
    const removed = s.encounters.splice(Number(data.idx), 1)[0];
    if (removed) delete s.soaMatrix[removed.key];
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'add-activity') {
    const n = s.activities.length + 1;
    s.activities.push({ key: `act_${Date.now()}`, name: `ACTIVITY_${n}`, label: `Clinical Activity ${n}`, description: '' });
    refreshJsonPane(); renderWorkspace();
  } else if (action === 'run-batch') {
    const isFull = appState.batchConfig.complexity === 'full';
    const rawBatch = generateSyntheticBatch({
      ...appState.batchConfig,
      complexity: isFull ? 'comprehensive' : appState.batchConfig.complexity
    });
    appState.batchResults = isFull
      ? rawBatch.map((item, idx) => {
          const fullJson = enrichToFullFeature(item.json, {
            seed: (Number(appState.batchConfig.seed) || 2026) + idx * 31 + 17,
            randomized: true,
            isBlinded: item.state.blindingSchema === 'C15228',
            includeDecisionBranch: idx % 2 === 0,
            businessUnit: `${item.therapeuticArea} Clinical Development`
          });
          return {
            ...item,
            filename: item.filename.replace('_usdm_v4.json', '_full_usdm_v4.json'),
            json: fullJson,
            validation: validateUsdm(fullJson),
            isFullFeature: true
          };
        })
      : rawBatch;
    renderWorkspace();
    showToast(`Generated & validated ${appState.batchResults.length} ${isFull ? 'full-feature ' : ''}USDM v4.0.0 files!`);
  } else if (action === 'batch-preview') {
    const item = appState.batchResults[Number(data.idx)];
    if (!item) return;
    appState.study = structuredClone(item.state);
    appState.activeTemplateId = '';
    if (item.isFullFeature) {
      appState.activeReferenceJson = item.json;
      appState.activeReferenceFilename = item.filename;
      refreshJsonPane(false);
    } else {
      refreshJsonPane(true);
    }
    showToast(`Inspecting ${item.filename}`);
  } else if (action === 'batch-download-one') {
    const item = appState.batchResults[Number(data.idx)];
    if (!item) return;
    downloadFile(item.filename, JSON.stringify(item.json, null, 2));
  } else if (action === 'download-zip') {
    if (!appState.batchResults.length) return;
    const files = appState.batchResults.map(item => ({
      name: item.filename,
      content: JSON.stringify(item.json, null, 2)
    }));
    files.push({
      name: 'manifest.json',
      content: JSON.stringify({
        generator: 'USDM 4.0 Studio',
        usdmVersion: '4.0.0',
        generatedAt: new Date().toISOString(),
        seed: appState.batchConfig.seed,
        fileCount: appState.batchResults.length,
        files: appState.batchResults.map(r => ({ filename: r.filename, studyId: r.studyId, designKind: r.designKind, valid: r.validation.valid }))
      }, null, 2)
    });
    const zipBlob = createZipBlob(files);
    downloadFile(`usdm_v4_batch_${appState.batchResults.length}_files.zip`, zipBlob, 'application/zip');
    showToast(`Downloaded ZIP with ${appState.batchResults.length} USDM files!`);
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
    showToast('Loaded imported study into Study Builder!');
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

async function downloadSingleBackendFile(filename) {
  if (!filename) return;
  try {
    const resp = await fetch(`backend/${filename}`);
    if (!resp.ok) throw new Error(`Could not fetch backend/${filename} (HTTP ${resp.status})`);
    const text = await resp.text();
    downloadFile(filename, text, 'text/x-python');
    showToast(`Downloaded ${filename}!`);
  } catch (err) {
    showToast(`Download failed: ${err.message}`);
  }
}

async function downloadPythonBackendZip() {
  const fileNames = ['server.py', 'cli_validate.py', 'requirements.txt', 'Dockerfile', 'README.md'];
  try {
    const entries = await Promise.all(
      fileNames.map(async (name) => {
        const resp = await fetch(`backend/${name}`);
        if (!resp.ok) throw new Error(`Could not fetch backend/${name} (HTTP ${resp.status})`);
        return { name: `usdm-core-backend/${name}`, content: await resp.text() };
      })
    );
    const zipBlob = createZipBlob(entries);
    downloadFile('usdm_core_python_backend.zip', zipBlob, 'application/zip');
    showToast('Downloaded usdm_core_python_backend.zip!');
  } catch (err) {
    showToast(`Download failed: ${err.message}`);
  }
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
  } catch (err) {
    appState.backendHealth = { ok: false, message: `Could not reach ${baseUrl}. Start it with: python3 server.py` };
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
  } catch (err) {
    appState.backendHealth = { ok: false, message: `Could not reach ${baseUrl}. Start it with: python3 server.py` };
    showToast('Backend not reachable — run python3 server.py locally.');
  } finally {
    appState.backendBusy = false;
    renderWorkspace();
  }
}

// --- Global Topbar & JSON Pane Controls ---
function init() {
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.activeTab = btn.dataset.tab;
      window.scrollTo({ top: 0, behavior: 'instant' });
      renderWorkspace();
    });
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
    showToast(`Generated random full study: ${rnd.studyId} (${currentValidation.stats.classesUsedCount} classes)`);
  });

  document.getElementById('btn-toggle-json').addEventListener('click', (e) => {
    appState.jsonCollapsed = !appState.jsonCollapsed;
    document.getElementById('workbench').classList.toggle('json-collapsed', appState.jsonCollapsed);
    e.target.textContent = appState.jsonCollapsed ? 'Show JSON' : 'Hide JSON';
  });

  document.getElementById('btn-format-toggle').addEventListener('click', () => {
    appState.minified = !appState.minified;
    refreshJsonPane();
  });

  document.getElementById('btn-copy-json').addEventListener('click', async () => {
    const raw = appState.minified ? JSON.stringify(currentJson) : JSON.stringify(currentJson, null, 2);
    try {
      await navigator.clipboard.writeText(raw);
      showToast('Copied USDM v4.0.0 JSON to clipboard!');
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
  document.getElementById('btn-pane-download-py').addEventListener('click', () => downloadSingleBackendFile('server.py'));

  document.getElementById('btn-toggle-issues').addEventListener('click', () => {
    appState.showIssues = !appState.showIssues;
    refreshJsonPane();
  });

  loadLatestCommitTime();
  refreshJsonPane();
  renderWorkspace();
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
      const formatted = dt.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
      el.textContent = `Commit ${sha} · ${formatted}`;
      el.title = `Latest GitHub commit ${sha} at ${dt.toISOString()}`;
    }
  } catch {
    // Keep baked-in fallback timestamp if offline or rate-limited
  }
}

init();
