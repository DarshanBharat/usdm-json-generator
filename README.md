# USDM 4.0 Studio

An interactive, client-side web studio for generating, customizing, batch-exporting, inspecting, and validating **official CDISC Unified Study Definitions Model (USDM) v4.0.0** JSON files.

**Live App (GitHub Pages):** https://darshanbharat.github.io/usdm-json-generator/

## Official Standards Alignment

All generated payloads and built-in validation rules are derived directly from official CDISC Digital Data Flow (DDF) artifacts:

- **USDM Model & OpenAPI Specification:** [cdisc-org/DDF-RA `v4.0.0`](https://github.com/cdisc-org/DDF-RA/tree/v4.0.0) (`Deliverables/API/USDM_API.json` — all 81 concrete input schemas embedded for live browser validation)
- **CDISC Controlled Terminology:** `http://www.cdisc.org` (`2025-09-26` NCI Thesaurus C-codes from `Deliverables/CT/USDM_CT.xlsx`)
- **USDM Implementation Guide & Handbooks:** Aligned with `USDM-IG`, `USDM-HB1` (SDTM Trial Design readiness), and `USDM-HB2` (Digital Schedule of Activities with `ScheduleTimeline`, `ScheduledActivityInstance`, and ISO-8601 `Timing` linked via `Encounter.scheduledAtId`)
- **Verified with Official Reference Models:** All templates and synthetic batch outputs are validated against CDISC's official Python `usdm_model.wrapper.Wrapper` (`cdisc-org/usdm`).

## Features

1. **Curated USDM v4.0.0 Templates**
   - Phase III Parallel RCT (Cardiology, Double-Blind Placebo-Controlled)
   - Phase II Oncology Open-Label Trial (NSCLC Immunotherapy + Protocol Amendment)
   - Phase I 2x2 Crossover Bioequivalence Study (Healthy Volunteers + Washout Period)
   - Observational RWD Cohort (`ObservationalStudyDesign` + Real-World Data)
   - Phase I 3+3 Dose Escalation (3 Sequential Dose Cohorts)
   - Minimal Valid USDM v4.0.0 Starter
2. **Interactive Study Builder**
   - Step-by-step authoring for Overview & IDs, Design & Population (`InterventionalStudyDesign` / `ObservationalStudyDesign`), Arms / Epochs / Elements / `StudyCell` matrix, Objectives & Endpoints, Eligibility Criteria (auto-synced `EligibilityCriterionItem` + linked `EligibilityCriterion`), and Interventions / Administrations.
3. **Interactive Schedule of Activities (SoA) Matrix**
   - Visual Visit × Activity grid that dynamically updates `ScheduleTimeline`, `ScheduledActivityInstance`, and ISO-8601 `Timing` objects.
4. **Synthetic Batch Generator & ZIP Export**
   - Generate 1–25 distinct, schema-validated USDM v4.0.0 JSON files with configurable design mix, complexity, and deterministic seed, and download all files + `manifest.json` in a single ZIP archive.
5. **Import & Schema Inspector**
   - Drag-and-drop or paste any existing USDM JSON file to run 81-class OpenAPI schema validation, cross-reference ID integrity checks, and Controlled Terminology verification, or load it directly into the Studio for editing.

## Local Development

No build step or dependencies required — serve the repository root with any static HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.
