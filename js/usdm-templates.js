// Curated CDISC USDM v4.0.0 Clinical Trial Templates & Synthetic Batch Generator

import { buildUsdmJson } from './usdm-builder.js';
import { validateUsdm } from './usdm-validator.js';

export const TEMPLATES = [
  {
    id: 'phase3_parallel',
    title: 'Phase III Parallel RCT',
    badge: 'Interventional · Phase III',
    category: 'Cardiology',
    summary: 'Double-blind, randomized, placebo-controlled 2-arm parallel trial with 3 epochs, 5 scheduled visits, full Schedule of Activities, objectives, endpoints, and ICH M11 protocol synopsis.',
    highlights: ['2 Arms', '3 Epochs', '5 Visits', '7 Activities', 'Double-Blind'],
    createState: () => ({
      studyName: 'CARDIO_P3_001',
      studyLabel: 'Phase III Hypertension Parallel RCT',
      studyDescription: 'A Phase 3, multicenter, randomized, double-blind, placebo-controlled study evaluating efficacy and safety of Cardiovex 50 mg in adults with essential hypertension.',
      studyId: 'CRV-301-2026',
      nctId: 'NCT06812401',
      versionIdentifier: '1.0',
      rationale: 'Evaluate systolic blood pressure reduction after 12 weeks of once-daily oral Cardiovex compared with matching placebo.',
      officialTitle: 'A Phase 3, Multicenter, Randomized, Double-Blind, Placebo-Controlled, Parallel-Group Study to Evaluate the Efficacy and Safety of Cardiovex 50 mg Once Daily in Adult Participants with Essential Hypertension',
      briefTitle: 'Efficacy and Safety of Cardiovex in Essential Hypertension',
      acronym: 'CARDIO-VEX 3',
      sponsorName: 'Meridian Biopharma Inc.',
      sponsorType: 'C54149',
      sponsorDuns: '084912345',
      approvalDate: '2026-03-15',
      designKind: 'InterventionalStudyDesign',
      designName: 'PARALLEL_2ARM',
      designLabel: 'Randomized 2-Arm Parallel Design',
      designRationale: 'Parallel-group placebo-controlled design provides unbiased estimation of treatment effect on seated systolic blood pressure.',
      studyPhase: 'C15602',
      interventionalModel: 'C82639',
      observationalModel: 'C15208',
      timePerspective: 'C142646',
      samplingMethod: 'C142643',
      blindingSchema: 'C15228',
      characteristics: ['C46079', 'C217005', 'C217007'],
      intentTypes: ['C49656'],
      subTypes: ['C49666', 'C49667'],
      therapeuticArea: 'Cardiovascular',
      indicationName: 'Essential Hypertension',
      indicationDescription: 'Adults with uncontrolled Stage 1-2 essential hypertension',
      isRareDisease: false,
      populationLabel: 'Adults with Essential Hypertension',
      populationDescription: 'Male and female adults aged 18 to 75 years with seated SBP 140-179 mmHg',
      includesHealthySubjects: false,
      plannedEnrollment: 360,
      minAge: 18,
      maxAge: 75,
      plannedSex: 'C49636',
      interventions: [
        { key: 'iv_drug', name: 'CARDIOVEX_50', label: 'Cardiovex 50 mg Tablet', description: 'Investigational oral antihypertensive', role: 'C41161', type: 'C1909', doseValue: 50, doseUnit: 'C28253', route: 'C38288', frequency: 'C25473' },
        { key: 'iv_pbo', name: 'PLACEBO', label: 'Matching Placebo Tablet', description: 'Oral matching placebo', role: 'C753', type: 'C1909', doseValue: 0, doseUnit: 'C28253', route: 'C38288', frequency: 'C25473' }
      ],
      arms: [
        { key: 'arm_exp', name: 'ARM_CARDIOVEX', label: 'Cardiovex 50 mg QD', description: 'Participants randomized 1:1 to Cardiovex 50 mg daily', type: 'C174266', dataOriginType: 'C188866', dataOriginDescription: 'Prospective clinical trial data' },
        { key: 'arm_pbo', name: 'ARM_PLACEBO', label: 'Placebo QD', description: 'Participants randomized 1:1 to matching placebo daily', type: 'C174268', dataOriginType: 'C188866', dataOriginDescription: 'Prospective clinical trial data' }
      ],
      epochs: [
        { key: 'ep_scr', name: 'SCREENING', label: 'Screening', description: 'Up to 14-day screening period', type: 'C202487' },
        { key: 'ep_trt', name: 'TREATMENT', label: 'Double-Blind Treatment', description: '12-week double-blind treatment period', type: 'C101526' },
        { key: 'ep_fu', name: 'FOLLOW_UP', label: 'Safety Follow-Up', description: '2-week post-treatment safety follow-up', type: 'C202578' }
      ],
      elements: [
        { key: 'el_scr', name: 'ELEM_SCREEN', label: 'Screening Period', description: 'Eligibility and baseline assessments', interventionKeys: [], startRule: 'Informed consent signed', endRule: 'Randomization confirmed', defaultEpochKey: 'ep_scr' },
        { key: 'el_exp', name: 'ELEM_CARDIOVEX', label: 'Cardiovex 50 mg Regimen', description: '12 weeks of daily oral Cardiovex 50 mg', interventionKeys: ['iv_drug'], startRule: 'First dose of Cardiovex', endRule: 'Week 12 completion', defaultEpochKey: 'ep_trt' },
        { key: 'el_pbo', name: 'ELEM_PLACEBO', label: 'Placebo Regimen', description: '12 weeks of daily oral matching placebo', interventionKeys: ['iv_pbo'], startRule: 'First dose of Placebo', endRule: 'Week 12 completion', defaultEpochKey: 'ep_trt' },
        { key: 'el_fu', name: 'ELEM_FOLLOWUP', label: 'Safety Follow-Up', description: 'Post-treatment safety monitoring', interventionKeys: [], startRule: 'End of treatment', endRule: 'Week 14 final contact', defaultEpochKey: 'ep_fu' }
      ],
      studyCells: {
        'arm_exp::ep_scr': ['el_scr'],
        'arm_exp::ep_trt': ['el_exp'],
        'arm_exp::ep_fu': ['el_fu'],
        'arm_pbo::ep_scr': ['el_scr'],
        'arm_pbo::ep_trt': ['el_pbo'],
        'arm_pbo::ep_fu': ['el_fu']
      },
      encounters: [
        { key: 'v_scr', name: 'V1_SCR', label: 'Screening', epochKey: 'ep_scr', day: -14, timingLabel: 'Day -14', windowLower: 0, windowUpper: 7, setting: 'C211570', contactMode: 'C175574' },
        { key: 'v_d1', name: 'V2_BL', label: 'Baseline / Day 1', epochKey: 'ep_trt', day: 0, timingLabel: 'Day 1', windowLower: 0, windowUpper: 0, setting: 'C211570', contactMode: 'C175574' },
        { key: 'v_w4', name: 'V3_W4', label: 'Week 4', epochKey: 'ep_trt', day: 28, timingLabel: 'Week 4 (Day 28)', windowLower: 3, windowUpper: 3, setting: 'C211570', contactMode: 'C175574' },
        { key: 'v_w12', name: 'V4_W12', label: 'Week 12 (EoT)', epochKey: 'ep_trt', day: 84, timingLabel: 'Week 12 (Day 84)', windowLower: 3, windowUpper: 3, setting: 'C211570', contactMode: 'C175574' },
        { key: 'v_fu', name: 'V5_FU', label: 'Follow-Up', epochKey: 'ep_fu', day: 98, timingLabel: 'Week 14 (Day 98)', windowLower: 3, windowUpper: 5, setting: 'C18002', contactMode: 'C171537' }
      ],
      activities: [
        { key: 'act_ic', name: 'INFORMED_CONSENT', label: 'Informed Consent', description: 'Obtain written informed consent' },
        { key: 'act_vs', name: 'VITAL_SIGNS', label: 'Seated Blood Pressure & Vitals', description: 'Triplicate seated SBP/DBP and heart rate' },
        { key: 'act_ecg', name: 'ECG_12LEAD', label: '12-Lead ECG', description: 'Standard resting 12-lead electrocardiogram' },
        { key: 'act_lab', name: 'CLINICAL_LABS', label: 'Hematology & Chemistry Labs', description: 'Fasting safety laboratory panel' },
        { key: 'act_rand', name: 'RANDOMIZATION', label: 'IRT Randomization', description: 'Interactive response technology 1:1 allocation' },
        { key: 'act_disp', name: 'STUDY_DRUG_DISPENSE', label: 'Study Drug Dispensation', description: 'Dispense blinded study medication' },
        { key: 'act_ae', name: 'AE_CONMED', label: 'Adverse Events & Concomitant Meds', description: 'Review AEs, SAEs, and concomitant medications' }
      ],
      soaMatrix: {
        v_scr: ['act_ic', 'act_vs', 'act_ecg', 'act_lab'],
        v_d1: ['act_vs', 'act_rand', 'act_disp', 'act_ae'],
        v_w4: ['act_vs', 'act_lab', 'act_disp', 'act_ae'],
        v_w12: ['act_vs', 'act_ecg', 'act_lab', 'act_ae'],
        v_fu: ['act_ae']
      },
      objectives: [
        {
          level: 'C85826',
          label: 'Primary Efficacy Objective',
          text: 'To demonstrate superiority of Cardiovex 50 mg once daily over placebo in reducing mean seated systolic blood pressure (SBP) from baseline to Week 12.',
          endpoints: [
            { level: 'C94496', label: 'Change in Seated SBP at Week 12', text: 'Change from baseline to Week 12 in trough mean seated systolic blood pressure (mmHg).', purpose: 'Primary efficacy assessment' }
          ]
        },
        {
          level: 'C85827',
          label: 'Secondary Safety Objective',
          text: 'To evaluate the safety and tolerability of Cardiovex 50 mg once daily compared with placebo over 12 weeks.',
          endpoints: [
            { level: 'C139173', label: 'Treatment-Emergent Adverse Events', text: 'Incidence and severity of treatment-emergent adverse events (TEAEs) and serious adverse events (SAEs) through Week 14.', purpose: 'Safety evaluation' }
          ]
        }
      ],
      eligibilityCriteria: [
        { identifier: 'I01', category: 'C25532', text: 'Adult male or female aged 18 to 75 years inclusive at Screening.' },
        { identifier: 'I02', category: 'C25532', text: 'Confirmed diagnosis of essential hypertension with mean seated SBP >= 140 mmHg and < 180 mmHg at Screening and Baseline.' },
        { identifier: 'E01', category: 'C25370', text: 'History of secondary hypertension, stroke, or myocardial infarction within 6 months prior to Screening.' },
        { identifier: 'E02', category: 'C25370', text: 'Estimated glomerular filtration rate (eGFR) < 45 mL/min/1.73m2 at Screening.' }
      ],
      includeDocument: true,
      documentStatus: 'C25508',
      includeAmendment: false,
      amendmentSummary: '',
      amendmentReason: 'C207605'
    })
  },
  {
    id: 'phase2_oncology',
    title: 'Phase II Oncology Open-Label',
    badge: 'Interventional · Phase II',
    category: 'Oncology',
    summary: 'Open-label, multicenter, active-comparator immunotherapy trial in NSCLC with tumor imaging (RECIST 1.1), biomarker biopsies, and an approved protocol amendment.',
    highlights: ['2 Arms', '3 Epochs', '5 Visits', 'Biomarkers', 'Amendment 1'],
    createState: () => ({
      studyName: 'ONCO_NSCLC_204',
      studyLabel: 'Phase II NSCLC Immunotherapy Trial',
      studyDescription: 'Open-label Phase 2 randomized study of OncoMab-IV vs standard-of-care chemotherapy in advanced non-small cell lung cancer.',
      studyId: 'ONC-204-2026',
      nctId: 'NCT06844912',
      versionIdentifier: '2.0',
      rationale: 'Assess objective response rate (ORR) by RECIST 1.1 for OncoMab-IV in PD-L1 positive advanced NSCLC.',
      officialTitle: 'A Phase 2, Multicenter, Open-Label, Randomized Study of OncoMab-IV Compared with Standard Chemotherapy in Participants with Locally Advanced or Metastatic Non-Small Cell Lung Cancer',
      briefTitle: 'OncoMab-IV vs Standard Chemotherapy in Advanced NSCLC',
      acronym: 'LUNG-IMMUNE-2',
      sponsorName: 'Helios Oncology Therapeutics',
      sponsorType: 'C54149',
      sponsorDuns: '091122334',
      approvalDate: '2026-05-20',
      designKind: 'InterventionalStudyDesign',
      designName: 'ONCO_PARALLEL',
      designLabel: 'Open-Label Randomized 2-Arm Oncology Design',
      designRationale: 'Open-label randomized design with blinded independent central review (BICR) for tumor response.',
      studyPhase: 'C15601',
      interventionalModel: 'C82639',
      observationalModel: 'C15208',
      timePerspective: 'C142646',
      samplingMethod: 'C142643',
      blindingSchema: 'C49659',
      characteristics: ['C46079', 'C217005', 'C98704'],
      intentTypes: ['C49656'],
      subTypes: ['C49666', 'C49667', 'C49663'],
      therapeuticArea: 'Oncology',
      indicationName: 'Non-Small Cell Lung Cancer',
      indicationDescription: 'Stage IIIB/IV PD-L1 positive non-small cell lung cancer',
      isRareDisease: false,
      populationLabel: 'Advanced NSCLC Patients',
      populationDescription: 'Adults with histologically confirmed Stage IIIB/IV NSCLC and ECOG 0-1',
      includesHealthySubjects: false,
      plannedEnrollment: 180,
      minAge: 18,
      maxAge: 85,
      plannedSex: 'C49636',
      interventions: [
        { key: 'iv_mab', name: 'ONCOMAB_IV', label: 'OncoMab 200 mg IV', description: 'Anti-PD-1 monoclonal antibody IV infusion Q3W', role: 'C41161', type: 'C307', doseValue: 200, doseUnit: 'C28253', route: 'C38276', frequency: 'C67069' },
        { key: 'iv_soc', name: 'CHEMO_SOC', label: 'Platinum Doublet SoC', description: 'Investigator-choice platinum doublet chemotherapy', role: 'C68609', type: 'C1909', doseValue: 75, doseUnit: 'C28253', route: 'C38276', frequency: 'C67069' }
      ],
      arms: [
        { key: 'arm_mab', name: 'ARM_ONCOMAB', label: 'OncoMab-IV Arm', description: 'OncoMab 200 mg IV every 3 weeks', type: 'C174266', dataOriginType: 'C188866', dataOriginDescription: 'Prospective oncology trial data' },
        { key: 'arm_soc', name: 'ARM_CHEMO', label: 'Standard Chemotherapy Arm', description: 'Standard-of-care platinum doublet', type: 'C174267', dataOriginType: 'C188866', dataOriginDescription: 'Prospective oncology trial data' }
      ],
      epochs: [
        { key: 'ep_scr', name: 'SCREENING', label: 'Screening', description: '28-day screening and molecular confirmation', type: 'C202487' },
        { key: 'ep_trt', name: 'TREATMENT', label: 'Active Treatment', description: 'Cycles Q3W until progression or toxicity', type: 'C101526' },
        { key: 'ep_surv', name: 'SURVIVAL_FU', label: 'Survival Follow-Up', description: 'Long-term overall survival follow-up', type: 'C202578' }
      ],
      elements: [
        { key: 'el_scr', name: 'ELEM_SCR', label: 'Screening & Staging', description: 'Baseline CT/MRI and PD-L1 testing', interventionKeys: [], startRule: 'Consent signed', endRule: 'Randomization', defaultEpochKey: 'ep_scr' },
        { key: 'el_mab', name: 'ELEM_MAB', label: 'OncoMab Cycles', description: 'Q3W IV immunotherapy', interventionKeys: ['iv_mab'], startRule: 'Cycle 1 Day 1', endRule: 'Disease progression', defaultEpochKey: 'ep_trt' },
        { key: 'el_soc', name: 'ELEM_SOC', label: 'Chemotherapy Cycles', description: 'Q3W platinum doublet', interventionKeys: ['iv_soc'], startRule: 'Cycle 1 Day 1', endRule: 'Disease progression', defaultEpochKey: 'ep_trt' },
        { key: 'el_surv', name: 'ELEM_SURV', label: 'Survival Follow-Up', description: 'Quarterly survival status checks', interventionKeys: [], startRule: 'Treatment discontinuation', endRule: 'End of study', defaultEpochKey: 'ep_surv' }
      ],
      studyCells: {
        'arm_mab::ep_scr': ['el_scr'],
        'arm_mab::ep_trt': ['el_mab'],
        'arm_mab::ep_surv': ['el_surv'],
        'arm_soc::ep_scr': ['el_scr'],
        'arm_soc::ep_trt': ['el_soc'],
        'arm_soc::ep_surv': ['el_surv']
      },
      encounters: [
        { key: 'v_scr', name: 'SCR', label: 'Screening', epochKey: 'ep_scr', day: -21, timingLabel: 'Day -21', windowLower: 7, windowUpper: 0, setting: 'C19326', contactMode: 'C175574' },
        { key: 'v_c1d1', name: 'C1D1', label: 'Cycle 1 Day 1', epochKey: 'ep_trt', day: 0, timingLabel: 'Cycle 1 Day 1', windowLower: 0, windowUpper: 0, setting: 'C19326', contactMode: 'C175574' },
        { key: 'v_c2d1', name: 'C2D1', label: 'Cycle 2 Day 1', epochKey: 'ep_trt', day: 21, timingLabel: 'Day 21', windowLower: 2, windowUpper: 2, setting: 'C19326', contactMode: 'C175574' },
        { key: 'v_c4d1', name: 'C4D1', label: 'Cycle 4 (Tumor Eval)', epochKey: 'ep_trt', day: 63, timingLabel: 'Day 63', windowLower: 3, windowUpper: 3, setting: 'C19326', contactMode: 'C175574' },
        { key: 'v_fu', name: 'SURV_FU', label: 'Survival Follow-Up', epochKey: 'ep_surv', day: 120, timingLabel: 'Day 120', windowLower: 7, windowUpper: 7, setting: 'C18002', contactMode: 'C171537' }
      ],
      activities: [
        { key: 'act_ic', name: 'INFORMED_CONSENT', label: 'Informed Consent', description: 'Protocol and biomarker consent' },
        { key: 'act_biopsy', name: 'TUMOR_BIOPSY', label: 'PD-L1 Tumor Biomarker', description: 'Archival or fresh tumor tissue testing' },
        { key: 'act_ct', name: 'RECIST_IMAGING', label: 'CT/MRI Tumor Assessment', description: 'RECIST v1.1 imaging assessment' },
        { key: 'act_ecog', name: 'ECOG_PS', label: 'ECOG Performance Status', description: 'Baseline and on-treatment ECOG evaluation' },
        { key: 'act_inf', name: 'IV_INFUSION', label: 'IV Study Drug Infusion', description: 'Supervised intravenous administration' },
        { key: 'act_pk', name: 'PK_SAMPLING', label: 'Pharmacokinetic Blood Draw', description: 'Pre- and post-infusion serum PK' },
        { key: 'act_ae', name: 'CTCAE_SAFETY', label: 'CTCAE v5.0 Safety & irAE Check', description: 'Immune-related and general AE monitoring' }
      ],
      soaMatrix: {
        v_scr: ['act_ic', 'act_biopsy', 'act_ct', 'act_ecog'],
        v_c1d1: ['act_ecog', 'act_inf', 'act_pk', 'act_ae'],
        v_c2d1: ['act_ecog', 'act_inf', 'act_pk', 'act_ae'],
        v_c4d1: ['act_ct', 'act_ecog', 'act_inf', 'act_ae'],
        v_fu: ['act_ae']
      },
      objectives: [
        {
          level: 'C85826',
          label: 'Primary Tumor Response Objective',
          text: 'To evaluate Objective Response Rate (ORR) per RECIST v1.1 by Blinded Independent Central Review (BICR).',
          endpoints: [
            { level: 'C94496', label: 'Objective Response Rate (ORR)', text: 'Proportion of participants achieving confirmed complete response (CR) or partial response (PR) per RECIST v1.1.', purpose: 'Primary antitumor efficacy' }
          ]
        },
        {
          level: 'C85827',
          label: 'Secondary Survival Objective',
          text: 'To evaluate Progression-Free Survival (PFS) and Overall Survival (OS).',
          endpoints: [
            { level: 'C139173', label: 'Progression-Free Survival', text: 'Time from randomization to first documented disease progression or death from any cause.', purpose: 'Secondary efficacy' }
          ]
        }
      ],
      eligibilityCriteria: [
        { identifier: 'I01', category: 'C25532', text: 'Histologically confirmed Stage IIIB or IV NSCLC with measurable disease per RECIST v1.1.' },
        { identifier: 'I02', category: 'C25532', text: 'ECOG performance status of 0 or 1 and adequate organ function.' },
        { identifier: 'E01', category: 'C25370', text: 'Active autoimmune disease requiring systemic immunosuppression within the past 2 years.' }
      ],
      includeDocument: true,
      documentStatus: 'C25425',
      includeAmendment: true,
      amendmentSummary: 'Expanded PD-L1 biomarker eligibility window and clarified CT imaging tolerance.',
      amendmentReason: 'C207605'
    })
  },
  {
    id: 'phase1_crossover',
    title: 'Phase I 2x2 Crossover BE',
    badge: 'Interventional · Crossover',
    category: 'Clinical Pharmacology',
    summary: '2-sequence, 2-period crossover bioequivalence study in healthy volunteers featuring Screening, Period 1, Washout, Period 2, and Follow-Up with crossed StudyCells.',
    highlights: ['2 Sequences', '5 Epochs (Washout)', 'Healthy Volunteers', 'PK SoA'],
    createState: () => ({
      studyName: 'BE_CROSSOVER_102',
      studyLabel: 'Phase I 2x2 Crossover Bioequivalence',
      studyDescription: 'Open-label, randomized, 2-period, 2-sequence single-dose crossover bioequivalence study of Test vs Reference tablet in healthy adult volunteers.',
      studyId: 'PK-BE-102',
      nctId: 'NCT06899012',
      versionIdentifier: '1.0',
      rationale: 'Demonstrate pharmacokinetic bioequivalence (Cmax and AUC0-inf) between Test and Reference oral formulations.',
      officialTitle: 'A Phase 1, Randomized, Open-Label, Two-Period, Two-Sequence, Single-Dose Crossover Study to Evaluate the Bioequivalence of Formulation B versus Reference Formulation A in Healthy Adult Participants',
      briefTitle: '2x2 Crossover Bioequivalence of Formulation B vs Reference A',
      acronym: 'BIOEQ-X2',
      sponsorName: 'Apex Clinical Pharmacology Ltd.',
      sponsorType: 'C54149',
      sponsorDuns: '055221199',
      approvalDate: '2026-04-01',
      designKind: 'InterventionalStudyDesign',
      designName: 'CROSSOVER_2X2',
      designLabel: '2x2 Crossover Bioequivalence Design',
      designRationale: 'Crossover design eliminates inter-subject pharmacokinetic variability.',
      studyPhase: 'C15600',
      interventionalModel: 'C82637',
      observationalModel: 'C15208',
      timePerspective: 'C142646',
      samplingMethod: 'C142643',
      blindingSchema: 'C49659',
      characteristics: ['C46079', 'C217004', 'C217006'],
      intentTypes: ['C15714'],
      subTypes: ['C49665', 'C49663'],
      therapeuticArea: 'Clinical Pharmacology',
      indicationName: 'Healthy Volunteers',
      indicationDescription: 'Healthy adult participants for bioequivalence assessment',
      isRareDisease: false,
      populationLabel: 'Healthy Adult Volunteers',
      populationDescription: 'Healthy male and female subjects aged 18-55 with BMI 18.5-30.0 kg/m2',
      includesHealthySubjects: true,
      plannedEnrollment: 36,
      minAge: 18,
      maxAge: 55,
      plannedSex: 'C49636',
      interventions: [
        { key: 'iv_test', name: 'TEST_FORM_B', label: 'Test Formulation B 25 mg', description: 'Single oral dose of Test tablet', role: 'C41161', type: 'C1909', doseValue: 25, doseUnit: 'C28253', route: 'C38288', frequency: 'C64576' },
        { key: 'iv_ref', name: 'REF_FORM_A', label: 'Reference Formulation A 25 mg', description: 'Single oral dose of Reference tablet', role: 'C68609', type: 'C1909', doseValue: 25, doseUnit: 'C28253', route: 'C38288', frequency: 'C64576' }
      ],
      arms: [
        { key: 'arm_tr', name: 'SEQ_TR', label: 'Sequence T-R', description: 'Period 1 Test -> Washout -> Period 2 Reference', type: 'C174266', dataOriginType: 'C188866', dataOriginDescription: 'Clinical pharmacology unit PK data' },
        { key: 'arm_rt', name: 'SEQ_RT', label: 'Sequence R-T', description: 'Period 1 Reference -> Washout -> Period 2 Test', type: 'C174267', dataOriginType: 'C188866', dataOriginDescription: 'Clinical pharmacology unit PK data' }
      ],
      epochs: [
        { key: 'ep_scr', name: 'SCREENING', label: 'Screening', description: 'Up to 21 days pre-dose', type: 'C202487' },
        { key: 'ep_p1', name: 'PERIOD_1', label: 'Period 1', description: 'Single dose and 72h PK sampling', type: 'C101526' },
        { key: 'ep_wo', name: 'WASHOUT', label: 'Washout', description: '7-day washout period (>= 5 half-lives)', type: 'C42872' },
        { key: 'ep_p2', name: 'PERIOD_2', label: 'Period 2', description: 'Crossover single dose and 72h PK sampling', type: 'C101526' },
        { key: 'ep_fu', name: 'FOLLOW_UP', label: 'Follow-Up', description: 'End-of-study safety check', type: 'C202578' }
      ],
      elements: [
        { key: 'el_scr', name: 'ELEM_SCR', label: 'Screening', description: 'Healthy volunteer eligibility', interventionKeys: [], startRule: 'Consent', endRule: 'Check-in', defaultEpochKey: 'ep_scr' },
        { key: 'el_t', name: 'ELEM_TEST', label: 'Test Formulation B', description: 'Single oral dose of Formulation B', interventionKeys: ['iv_test'], startRule: 'Dose administered', endRule: '72h PK complete', defaultEpochKey: 'ep_p1' },
        { key: 'el_r', name: 'ELEM_REF', label: 'Reference Formulation A', description: 'Single oral dose of Formulation A', interventionKeys: ['iv_ref'], startRule: 'Dose administered', endRule: '72h PK complete', defaultEpochKey: 'ep_p2' },
        { key: 'el_wo', name: 'ELEM_WASHOUT', label: '7-Day Washout', description: 'Drug-free washout interval', interventionKeys: [], startRule: 'Period 1 discharge', endRule: 'Period 2 check-in', defaultEpochKey: 'ep_wo' },
        { key: 'el_fu', name: 'ELEM_FU', label: 'Safety Follow-Up', description: 'Final safety review', interventionKeys: [], startRule: 'Period 2 discharge', endRule: 'Final call', defaultEpochKey: 'ep_fu' }
      ],
      studyCells: {
        'arm_tr::ep_scr': ['el_scr'],
        'arm_tr::ep_p1': ['el_t'],
        'arm_tr::ep_wo': ['el_wo'],
        'arm_tr::ep_p2': ['el_r'],
        'arm_tr::ep_fu': ['el_fu'],
        'arm_rt::ep_scr': ['el_scr'],
        'arm_rt::ep_p1': ['el_r'],
        'arm_rt::ep_wo': ['el_wo'],
        'arm_rt::ep_p2': ['el_t'],
        'arm_rt::ep_fu': ['el_fu']
      },
      encounters: [
        { key: 'v_scr', name: 'SCR', label: 'Screening', epochKey: 'ep_scr', day: -14, timingLabel: 'Day -14', windowLower: 7, windowUpper: 0, setting: 'C211570', contactMode: 'C175574' },
        { key: 'v_p1d1', name: 'P1_D1', label: 'Period 1 Day 1', epochKey: 'ep_p1', day: 0, timingLabel: 'Day 1', windowLower: 0, windowUpper: 0, setting: 'C19326', contactMode: 'C175574' },
        { key: 'v_p2d1', name: 'P2_D1', label: 'Period 2 Day 1', epochKey: 'ep_p2', day: 10, timingLabel: 'Day 11', windowLower: 1, windowUpper: 1, setting: 'C19326', contactMode: 'C175574' },
        { key: 'v_fu', name: 'EOS', label: 'End of Study', epochKey: 'ep_fu', day: 17, timingLabel: 'Day 18', windowLower: 2, windowUpper: 2, setting: 'C211570', contactMode: 'C175574' }
      ],
      activities: [
        { key: 'act_ic', name: 'INFORMED_CONSENT', label: 'Informed Consent', description: 'Healthy volunteer informed consent' },
        { key: 'act_dose', name: 'SINGLE_DOSE', label: 'Fasting Single Oral Dose', description: 'Supervised dosing after 10h fast' },
        { key: 'act_pk', name: 'SERIAL_PK', label: 'Serial PK Blood Sampling (0-72h)', description: '16-point plasma concentration profile' },
        { key: 'act_vs', name: 'VITAL_SIGNS', label: 'Vital Signs & Telemetry', description: 'Orthostatic vitals and safety monitoring' },
        { key: 'act_ae', name: 'AE_MONITORING', label: 'Adverse Event Review', description: 'Continuous safety surveillance' }
      ],
      soaMatrix: {
        v_scr: ['act_ic', 'act_vs'],
        v_p1d1: ['act_dose', 'act_pk', 'act_vs', 'act_ae'],
        v_p2d1: ['act_dose', 'act_pk', 'act_vs', 'act_ae'],
        v_fu: ['act_vs', 'act_ae']
      },
      objectives: [
        {
          level: 'C85826',
          label: 'Primary Bioequivalence Objective',
          text: 'To establish bioequivalence between Test Formulation B and Reference Formulation A under fasting conditions.',
          endpoints: [
            { level: 'C94496', label: 'PK Bioequivalence (Cmax, AUC0-inf)', text: '90% confidence intervals for geometric mean ratios of Cmax and AUC0-inf within 80.00% to 125.00%.', purpose: 'Regulatory bioequivalence' }
          ]
        }
      ],
      eligibilityCriteria: [
        { identifier: 'I01', category: 'C25532', text: 'Healthy male or female adults aged 18 to 55 years with BMI 18.5 to 30.0 kg/m2.' },
        { identifier: 'E01', category: 'C25370', text: 'Use of any prescription medication or tobacco products within 14 days prior to Period 1 dosing.' }
      ],
      includeDocument: true,
      documentStatus: 'C25508',
      includeAmendment: false,
      amendmentSummary: '',
      amendmentReason: 'C207605'
    })
  },
  {
    id: 'observational_cohort',
    title: 'Observational RWD Cohort',
    badge: 'Observational · Prospective',
    category: 'Real-World Evidence',
    summary: 'Uses USDM v4.0 ObservationalStudyDesign with timePerspective, samplingMethod, Real-World Data dataOriginType, and longitudinal registry follow-up.',
    highlights: ['ObservationalStudyDesign', 'Prospective', 'Real-World Data', 'Registry SoA'],
    createState: () => ({
      studyName: 'RWD_DIABETES_REG',
      studyLabel: 'Prospective Type 2 Diabetes Registry',
      studyDescription: 'Multicenter prospective observational cohort study evaluating real-world glycemic outcomes and healthcare utilization in Type 2 Diabetes.',
      studyId: 'RWE-T2D-2026',
      nctId: 'NCT06905540',
      versionIdentifier: '1.0',
      rationale: 'Characterize long-term HbA1c control and real-world safety in routine clinical practice.',
      officialTitle: 'A Prospective, Multicenter, Observational Cohort Study Evaluating Real-World Glycemic Outcomes and Treatment Patterns in Adults with Type 2 Diabetes Mellitus',
      briefTitle: 'Real-World Outcomes Registry in Type 2 Diabetes',
      acronym: 'GLYCEMIA-RWE',
      sponsorName: 'Nordic Clinical Outcomes Institute',
      sponsorType: 'C18240',
      sponsorDuns: '033445566',
      approvalDate: '2026-06-10',
      designKind: 'ObservationalStudyDesign',
      designName: 'OBS_COHORT_1',
      designLabel: 'Prospective Observational Cohort Design',
      designRationale: 'Non-interventional prospective cohort captures real-world effectiveness without altering clinical care.',
      studyPhase: 'C48660',
      interventionalModel: 'C82639',
      observationalModel: 'C15208',
      timePerspective: 'C142646',
      samplingMethod: 'C142615',
      blindingSchema: 'C49659',
      characteristics: ['C217005', 'C217007'],
      intentTypes: [],
      subTypes: ['C215656', 'C49667'],
      therapeuticArea: 'Endocrinology',
      indicationName: 'Type 2 Diabetes Mellitus',
      indicationDescription: 'Adults initiating second-line antidiabetic therapy in routine care',
      isRareDisease: false,
      populationLabel: 'Routine-Care T2DM Cohort',
      populationDescription: 'Adults aged >= 18 years with Type 2 Diabetes managed in outpatient clinics',
      includesHealthySubjects: false,
      plannedEnrollment: 1200,
      minAge: 18,
      maxAge: 90,
      plannedSex: 'C49636',
      interventions: [],
      arms: [
        { key: 'arm_obs', name: 'COHORT_T2DM', label: 'Observational T2DM Cohort', description: 'Non-interventional routine clinical care cohort', type: 'C174270', dataOriginType: 'C165830', dataOriginDescription: 'Electronic health records and registry case report forms' }
      ],
      epochs: [
        { key: 'ep_enr', name: 'ENROLLMENT', label: 'Baseline Enrollment', description: 'Registry enrollment and baseline chart abstraction', type: 'C125938' },
        { key: 'ep_obs', name: 'OBSERVATION', label: '24-Month Observation', description: 'Longitudinal real-world follow-up', type: 'C202578' }
      ],
      elements: [
        { key: 'el_enr', name: 'ELEM_ENROLL', label: 'Baseline Registry Capture', description: 'Baseline demographics and labs', interventionKeys: [], startRule: 'Registry consent', endRule: 'Baseline complete', defaultEpochKey: 'ep_enr' },
        { key: 'el_obs', name: 'ELEM_OBS', label: 'Routine Care Follow-Up', description: 'Semi-annual EHR and PRO capture', interventionKeys: [], startRule: 'Post-baseline', endRule: 'Month 24 visit', defaultEpochKey: 'ep_obs' }
      ],
      studyCells: {
        'arm_obs::ep_enr': ['el_enr'],
        'arm_obs::ep_obs': ['el_obs']
      },
      encounters: [
        { key: 'v_bl', name: 'M0_BL', label: 'Baseline (Month 0)', epochKey: 'ep_enr', day: 0, timingLabel: 'Month 0', windowLower: 0, windowUpper: 0, setting: 'C16281', contactMode: 'C175574' },
        { key: 'v_m6', name: 'M6', label: 'Month 6', epochKey: 'ep_obs', day: 180, timingLabel: 'Month 6', windowLower: 14, windowUpper: 14, setting: 'C18002', contactMode: 'C175575' },
        { key: 'v_m12', name: 'M12', label: 'Month 12', epochKey: 'ep_obs', day: 365, timingLabel: 'Month 12', windowLower: 14, windowUpper: 14, setting: 'C16281', contactMode: 'C175574' },
        { key: 'v_m24', name: 'M24', label: 'Month 24 (Final)', epochKey: 'ep_obs', day: 730, timingLabel: 'Month 24', windowLower: 21, windowUpper: 21, setting: 'C16281', contactMode: 'C175574' }
      ],
      activities: [
        { key: 'act_ic', name: 'REGISTRY_CONSENT', label: 'Registry Informed Consent', description: 'Patient authorization for EHR and PRO collection' },
        { key: 'act_ehr', name: 'EHR_ABSTRACTION', label: 'EHR Clinical & Lab Abstraction', description: 'HbA1c, eGFR, BMI, and medication history' },
        { key: 'act_pro', name: 'PRO_SURVEY', label: 'Quality of Life ePRO Survey', description: 'Remote patient-reported outcome questionnaire' },
        { key: 'act_hcu', name: 'HEALTHCARE_UTIL', label: 'Hospitalization & Safety Events', description: 'Real-world safety and healthcare utilization capture' }
      ],
      soaMatrix: {
        v_bl: ['act_ic', 'act_ehr', 'act_pro'],
        v_m6: ['act_ehr', 'act_pro', 'act_hcu'],
        v_m12: ['act_ehr', 'act_pro', 'act_hcu'],
        v_m24: ['act_ehr', 'act_pro', 'act_hcu']
      },
      objectives: [
        {
          level: 'C85826',
          label: 'Primary Real-World Objective',
          text: 'To evaluate change in HbA1c from baseline to Month 12 under routine clinical practice.',
          endpoints: [
            { level: 'C94496', label: 'Real-World HbA1c Change', text: 'Mean change in HbA1c (%) from baseline to Month 12.', purpose: 'Real-world effectiveness' }
          ]
        }
      ],
      eligibilityCriteria: [
        { identifier: 'I01', category: 'C25532', text: 'Documented diagnosis of Type 2 Diabetes Mellitus aged >= 18 years.' },
        { identifier: 'E01', category: 'C25370', text: 'Concurrent participation in an interventional clinical trial.' }
      ],
      includeDocument: true,
      documentStatus: 'C25508',
      includeAmendment: false,
      amendmentSummary: '',
      amendmentReason: 'C207605'
    })
  },
  {
    id: 'dose_escalation',
    title: 'Phase I Dose Escalation (3+3)',
    badge: 'Interventional · Phase I',
    category: 'First-in-Human',
    summary: 'Sequential 3-cohort ascending dose study (10 mg, 30 mg, 100 mg) to determine Maximum Tolerated Dose (MTD) with intensive DLT and PK monitoring.',
    highlights: ['3 Dose Cohorts', 'Sequential Model', 'DLT Assessment', 'First-in-Human'],
    createState: () => ({
      studyName: 'FIH_DOSE_ESC_01',
      studyLabel: 'Phase I Ascending Dose Study',
      studyDescription: 'First-in-human, open-label, sequential 3+3 dose-escalation study to determine safety, tolerability, MTD, and PK of Compound X-900.',
      studyId: 'FIH-X900-01',
      nctId: 'NCT06877101',
      versionIdentifier: '1.0',
      rationale: 'Determine Maximum Tolerated Dose (MTD) and Recommended Phase 2 Dose (RP2D) of X-900.',
      officialTitle: 'A Phase 1, First-in-Human, Open-Label, Sequential Dose-Escalation Study to Evaluate the Safety, Tolerability, and Pharmacokinetics of Oral X-900 in Adult Participants with Advanced Solid Tumors',
      briefTitle: 'First-in-Human Dose Escalation of X-900',
      acronym: 'X900-FIH',
      sponsorName: 'Vanguard Discovery Bio',
      sponsorType: 'C54149',
      sponsorDuns: '077889900',
      approvalDate: '2026-02-10',
      designKind: 'InterventionalStudyDesign',
      designName: 'DOSE_ESC_3PLUS3',
      designLabel: 'Sequential 3+3 Dose-Escalation Design',
      designRationale: 'Sequential cohort escalation safeguards participants while identifying DLT and MTD.',
      studyPhase: 'C15600',
      interventionalModel: 'C142568',
      observationalModel: 'C15208',
      timePerspective: 'C142646',
      samplingMethod: 'C142643',
      blindingSchema: 'C49659',
      characteristics: ['C217005'],
      intentTypes: ['C49656'],
      subTypes: ['C49667', 'C49663', 'C49662'],
      therapeuticArea: 'Oncology',
      indicationName: 'Advanced Solid Tumors',
      indicationDescription: 'Refractory advanced or metastatic solid tumors',
      isRareDisease: false,
      populationLabel: 'Refractory Solid Tumor Cohort',
      populationDescription: 'Adults with refractory solid tumors and adequate hematologic reserve',
      includesHealthySubjects: false,
      plannedEnrollment: 24,
      minAge: 18,
      maxAge: 80,
      plannedSex: 'C49636',
      interventions: [
        { key: 'iv_10', name: 'X900_10MG', label: 'X-900 10 mg QD', description: 'Cohort 1 starting dose', role: 'C41161', type: 'C1909', doseValue: 10, doseUnit: 'C28253', route: 'C38288', frequency: 'C25473' },
        { key: 'iv_30', name: 'X900_30MG', label: 'X-900 30 mg QD', description: 'Cohort 2 intermediate dose', role: 'C41161', type: 'C1909', doseValue: 30, doseUnit: 'C28253', route: 'C38288', frequency: 'C25473' },
        { key: 'iv_100', name: 'X900_100MG', label: 'X-900 100 mg QD', description: 'Cohort 3 target dose', role: 'C41161', type: 'C1909', doseValue: 100, doseUnit: 'C28253', route: 'C38288', frequency: 'C25473' }
      ],
      arms: [
        { key: 'arm_c1', name: 'COHORT_1_10MG', label: 'Cohort 1 (10 mg)', description: '3-6 subjects at 10 mg QD', type: 'C174266', dataOriginType: 'C188866', dataOriginDescription: 'Phase I safety and PK data' },
        { key: 'arm_c2', name: 'COHORT_2_30MG', label: 'Cohort 2 (30 mg)', description: '3-6 subjects at 30 mg QD', type: 'C174266', dataOriginType: 'C188866', dataOriginDescription: 'Phase I safety and PK data' },
        { key: 'arm_c3', name: 'COHORT_3_100MG', label: 'Cohort 3 (100 mg)', description: '3-6 subjects at 100 mg QD', type: 'C174266', dataOriginType: 'C188866', dataOriginDescription: 'Phase I safety and PK data' }
      ],
      epochs: [
        { key: 'ep_scr', name: 'SCREENING', label: 'Screening', description: '14-day screening', type: 'C202487' },
        { key: 'ep_dlt', name: 'DLT_PERIOD', label: 'Cycle 1 (DLT Period)', description: '28-day DLT observation window', type: 'C101526' },
        { key: 'ep_fu', name: 'FOLLOW_UP', label: 'Safety Follow-Up', description: '30-day post-treatment follow-up', type: 'C202578' }
      ],
      elements: [
        { key: 'el_scr', name: 'ELEM_SCR', label: 'Screening', description: 'Baseline staging and labs', interventionKeys: [], startRule: 'Consent', endRule: 'Cohort slot assigned', defaultEpochKey: 'ep_scr' },
        { key: 'el_10', name: 'ELEM_10MG', label: 'X-900 10 mg DLT Cycle', description: '28-day 10 mg QD', interventionKeys: ['iv_10'], startRule: 'C1D1', endRule: 'C1D28', defaultEpochKey: 'ep_dlt' },
        { key: 'el_30', name: 'ELEM_30MG', label: 'X-900 30 mg DLT Cycle', description: '28-day 30 mg QD', interventionKeys: ['iv_30'], startRule: 'C1D1', endRule: 'C1D28', defaultEpochKey: 'ep_dlt' },
        { key: 'el_100', name: 'ELEM_100MG', label: 'X-900 100 mg DLT Cycle', description: '28-day 100 mg QD', interventionKeys: ['iv_100'], startRule: 'C1D1', endRule: 'C1D28', defaultEpochKey: 'ep_dlt' },
        { key: 'el_fu', name: 'ELEM_FU', label: 'Safety Follow-Up', description: '30-day post-dose safety check', interventionKeys: [], startRule: 'Last dose', endRule: 'Day 30 post-dose', defaultEpochKey: 'ep_fu' }
      ],
      studyCells: {
        'arm_c1::ep_scr': ['el_scr'], 'arm_c1::ep_dlt': ['el_10'], 'arm_c1::ep_fu': ['el_fu'],
        'arm_c2::ep_scr': ['el_scr'], 'arm_c2::ep_dlt': ['el_30'], 'arm_c2::ep_fu': ['el_fu'],
        'arm_c3::ep_scr': ['el_scr'], 'arm_c3::ep_dlt': ['el_100'], 'arm_c3::ep_fu': ['el_fu']
      },
      encounters: [
        { key: 'v_scr', name: 'SCR', label: 'Screening', epochKey: 'ep_scr', day: -14, timingLabel: 'Day -14', windowLower: 0, windowUpper: 7, setting: 'C19326', contactMode: 'C175574' },
        { key: 'v_d1', name: 'C1D1', label: 'Cycle 1 Day 1', epochKey: 'ep_dlt', day: 0, timingLabel: 'Day 1', windowLower: 0, windowUpper: 0, setting: 'C19326', contactMode: 'C175574' },
        { key: 'v_d8', name: 'C1D8', label: 'Cycle 1 Day 8', epochKey: 'ep_dlt', day: 7, timingLabel: 'Day 8', windowLower: 1, windowUpper: 1, setting: 'C211570', contactMode: 'C175574' },
        { key: 'v_d28', name: 'C1D28', label: 'Cycle 1 Day 28 (DLT Eval)', epochKey: 'ep_dlt', day: 28, timingLabel: 'Day 28', windowLower: 2, windowUpper: 2, setting: 'C211570', contactMode: 'C175574' },
        { key: 'v_fu', name: 'SFU', label: '30-Day Follow-Up', epochKey: 'ep_fu', day: 58, timingLabel: 'Day 58', windowLower: 3, windowUpper: 5, setting: 'C211570', contactMode: 'C175574' }
      ],
      activities: [
        { key: 'act_ic', name: 'CONSENT', label: 'Informed Consent', description: 'Phase I FIH consent' },
        { key: 'act_dlt', name: 'DLT_EVAL', label: 'DLT & Safety Evaluation', description: 'Dose-limiting toxicity grading' },
        { key: 'act_pk', name: 'INTENSIVE_PK', label: 'Intensive PK Sampling', description: '0-24h plasma PK profile' },
        { key: 'act_lab', name: 'SAFETY_LABS', label: 'Safety Labs & ECG', description: 'CBC, CMP, coagulation, and triplicate ECG' }
      ],
      soaMatrix: {
        v_scr: ['act_ic', 'act_lab'],
        v_d1: ['act_dlt', 'act_pk', 'act_lab'],
        v_d8: ['act_dlt', 'act_lab'],
        v_d28: ['act_dlt', 'act_pk', 'act_lab'],
        v_fu: ['act_dlt', 'act_lab']
      },
      objectives: [
        {
          level: 'C85826',
          label: 'Primary Safety & MTD Objective',
          text: 'To determine the safety profile, Dose-Limiting Toxicities (DLTs), and Maximum Tolerated Dose (MTD) of X-900.',
          endpoints: [
            { level: 'C94496', label: 'Incidence of DLTs in Cycle 1', text: 'Proportion of participants experiencing a protocol-defined DLT during Cycle 1 (Days 1-28).', purpose: 'Dose escalation decision' }
          ]
        }
      ],
      eligibilityCriteria: [
        { identifier: 'I01', category: 'C25532', text: 'Adults >= 18 years with advanced solid tumors refractory to standard therapy.' },
        { identifier: 'E01', category: 'C25370', text: 'QTcF > 470 msec on Screening triplicate ECG.' }
      ],
      includeDocument: true,
      documentStatus: 'C85255',
      includeAmendment: false,
      amendmentSummary: '',
      amendmentReason: 'C207605'
    })
  },
  {
    id: 'minimal_valid',
    title: 'Minimal Valid USDM v4.0',
    badge: 'Minimal · Learning',
    category: 'Starter / Reference',
    summary: 'The smallest possible 100% conformant CDISC USDM v4.0.0 JSON structure — ideal for learning the core required classes or testing downstream USDM parsers.',
    highlights: ['1 Arm', '1 Epoch', '1 Cell', '100% Valid v4.0.0'],
    createState: () => ({
      studyName: 'MIN_USDM_40',
      studyLabel: 'Minimal USDM v4.0.0 Study',
      studyDescription: 'Smallest valid CDISC USDM v4.0.0 study definition.',
      studyId: 'MIN-001',
      nctId: '',
      versionIdentifier: '1.0',
      rationale: 'Minimal valid USDM v4.0.0 reference payload.',
      officialTitle: 'Minimal Valid CDISC USDM v4.0.0 Example Study',
      briefTitle: 'Minimal USDM 4.0 Study',
      acronym: 'MIN40',
      sponsorName: 'Example Sponsor',
      sponsorType: 'C54149',
      sponsorDuns: '000000001',
      approvalDate: '2026-01-01',
      designKind: 'InterventionalStudyDesign',
      designName: 'MIN_DESIGN',
      designLabel: 'Minimal Study Design',
      designRationale: 'Single-group minimal valid design.',
      studyPhase: 'C15600',
      interventionalModel: 'C82640',
      observationalModel: 'C15208',
      timePerspective: 'C142646',
      samplingMethod: 'C142643',
      blindingSchema: 'C49659',
      characteristics: [],
      intentTypes: ['C49656'],
      subTypes: [],
      therapeuticArea: '',
      indicationName: '',
      indicationDescription: '',
      isRareDisease: false,
      populationLabel: 'Study Population',
      populationDescription: 'Eligible adult subjects',
      includesHealthySubjects: true,
      plannedEnrollment: 20,
      minAge: 18,
      maxAge: 65,
      plannedSex: 'C49636',
      interventions: [],
      arms: [
        { key: 'arm_1', name: 'ARM_1', label: 'Single Arm', description: 'Single study arm', type: 'C174266', dataOriginType: 'C188866', dataOriginDescription: 'Collected within study' }
      ],
      epochs: [
        { key: 'ep_1', name: 'EPOCH_1', label: 'Treatment', description: 'Single treatment epoch', type: 'C101526' }
      ],
      elements: [
        { key: 'el_1', name: 'ELEM_1', label: 'Treatment Element', description: 'Primary study element', interventionKeys: [], startRule: '', endRule: '', defaultEpochKey: 'ep_1' }
      ],
      studyCells: { 'arm_1::ep_1': ['el_1'] },
      encounters: [
        { key: 'v_1', name: 'V1', label: 'Visit 1', epochKey: 'ep_1', day: 0, timingLabel: 'Day 1', windowLower: 0, windowUpper: 0, setting: 'C211570', contactMode: 'C175574' }
      ],
      activities: [
        { key: 'act_1', name: 'ACT_1', label: 'Informed Consent', description: 'Obtain consent' }
      ],
      soaMatrix: { v_1: ['act_1'] },
      objectives: [],
      eligibilityCriteria: [
        { identifier: 'I01', category: 'C25532', text: 'Adult aged 18 to 65 years.' }
      ],
      includeDocument: false,
      documentStatus: 'C85255',
      includeAmendment: false,
      amendmentSummary: '',
      amendmentReason: 'C207605'
    })
  }
];

// Deterministic PRNG (Mulberry32) for reproducible synthetic USDM datasets
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SYNTH_DOMAINS = [
  { ta: 'Cardiology', ind: 'Heart Failure with Preserved Ejection Fraction', drug: 'Cardiozen', unit: 'mg', dose: 40 },
  { ta: 'Oncology', ind: 'Metastatic Colorectal Cancer', drug: 'OncoVex', unit: 'mg', dose: 150 },
  { ta: 'Neurology', ind: 'Relapsing-Remitting Multiple Sclerosis', drug: 'NeuroCalm', unit: 'mg', dose: 20 },
  { ta: 'Immunology', ind: 'Moderate-to-Severe Atopic Dermatitis', drug: 'ImmunoClear', unit: 'mg', dose: 300 },
  { ta: 'Endocrinology', ind: 'Type 2 Diabetes Mellitus', drug: 'GlycoNorm', unit: 'mg', dose: 10 },
  { ta: 'Pulmonology', ind: 'Idiopathic Pulmonary Fibrosis', drug: 'PulmoGuard', unit: 'mg', dose: 250 },
  { ta: 'Infectious Disease', ind: 'Chronic Hepatitis B', drug: 'ViroBlock', unit: 'mg', dose: 100 },
  { ta: 'Hematology', ind: 'Sickle Cell Disease', drug: 'HemoFlex', unit: 'mg', dose: 500 }
];

const SYNTH_SPONSORS = [
  'Aurora BioSciences Corp.',
  'Solstice Therapeutics Inc.',
  'Verdant Pharma AG',
  'Catalyst Clinical Research',
  'Pacific Medical Innovations',
  'Summit Life Sciences'
];

export function generateSyntheticBatch({ count = 5, designMix = 'mixed', complexity = 'standard', seed = 2026 }) {
  const rand = mulberry32(Number(seed) || 2026);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min;

  const results = [];
  for (let i = 0; i < count; i++) {
    const dom = SYNTH_DOMAINS[(i + randInt(0, SYNTH_DOMAINS.length - 1)) % SYNTH_DOMAINS.length];
    const sponsor = pick(SYNTH_SPONSORS);
    const numId = String(100 + i * 7 + randInt(1, 6));
    const studyId = `${dom.ta.slice(0, 3).toUpperCase()}-${numId}-2026`;
    const nctId = `NCT06${randInt(100000, 999999)}`;

    let isObs = false;
    let model = 'C82639';
    if (designMix === 'observational') {
      isObs = true;
      model = pick(['C15208', 'C15197', 'C53310']);
    } else if (designMix === 'interventional') {
      model = pick(['C82639', 'C82637', 'C82640', 'C142568']);
    } else {
      isObs = (i % 4 === 3);
      model = isObs ? pick(['C15208', 'C15197']) : pick(['C82639', 'C82637', 'C82640']);
    }

    const phase = isObs ? 'C48660' : pick(['C15600', 'C15601', 'C15602', 'C15603']);
    const blinding = isObs ? 'C49659' : pick(['C15228', 'C49659', 'C28233']);
    const armCount = isObs ? 1 : (model === 'C82640' ? 1 : (complexity === 'comprehensive' ? randInt(2, 3) : 2));

    const interventions = isObs ? [] : [
      { key: 'iv_1', name: `${dom.drug.toUpperCase()}_${dom.dose}`, label: `${dom.drug} ${dom.dose} mg`, description: `Investigational ${dom.ta.toLowerCase()} therapy`, role: 'C41161', type: 'C1909', doseValue: dom.dose, doseUnit: 'C28253', route: pick(['C38288', 'C38276', 'C38299']), frequency: pick(['C25473', 'C67069']) }
    ];
    if (!isObs && armCount >= 2) {
      interventions.push({ key: 'iv_2', name: 'PLACEBO', label: 'Matching Placebo', description: 'Placebo comparator', role: 'C753', type: 'C1909', doseValue: 0, doseUnit: 'C28253', route: 'C38288', frequency: 'C25473' });
    }

    const arms = [];
    for (let a = 0; a < armCount; a++) {
      arms.push({
        key: `arm_${a + 1}`,
        name: a === 0 ? (isObs ? 'OBS_COHORT' : `ARM_${dom.drug.toUpperCase()}`) : (a === 1 ? 'ARM_CONTROL' : `ARM_HIGH_DOSE`),
        label: a === 0 ? (isObs ? `${dom.ind} Observational Cohort` : `${dom.drug} ${dom.dose} mg`) : (a === 1 ? 'Placebo Control' : `${dom.drug} ${dom.dose * 2} mg`),
        description: `Study arm ${a + 1} for ${studyId}`,
        type: isObs ? 'C174270' : (a === 1 ? 'C174268' : 'C174266'),
        dataOriginType: isObs ? 'C165830' : 'C188866',
        dataOriginDescription: isObs ? 'Real-world registry and EHR data' : 'Prospective clinical trial data'
      });
    }

    const epochs = complexity === 'minimal'
      ? [{ key: 'ep_trt', name: 'TREATMENT', label: isObs ? 'Observation' : 'Treatment', description: 'Primary study epoch', type: 'C101526' }]
      : [
          { key: 'ep_scr', name: 'SCREENING', label: 'Screening', description: 'Screening epoch', type: 'C202487' },
          { key: 'ep_trt', name: 'TREATMENT', label: isObs ? 'Observation' : 'Treatment', description: 'Active study period', type: 'C101526' },
          { key: 'ep_fu', name: 'FOLLOW_UP', label: 'Follow-Up', description: 'Safety follow-up epoch', type: 'C202578' }
        ];

    const elements = [];
    const studyCells = {};
    if (complexity !== 'minimal') {
      elements.push({ key: 'el_scr', name: 'ELEM_SCR', label: 'Screening', description: 'Eligibility checks', interventionKeys: [], startRule: 'Consent', endRule: 'Enrollment', defaultEpochKey: 'ep_scr' });
    }
    arms.forEach((arm, idx) => {
      elements.push({
        key: `el_trt_${idx}`,
        name: `ELEM_TRT_${idx + 1}`,
        label: `${arm.label} Period`,
        description: `Treatment element for ${arm.label}`,
        interventionKeys: interventions[idx] ? [interventions[idx].key] : [],
        startRule: 'Day 1',
        endRule: 'End of treatment',
        defaultEpochKey: 'ep_trt'
      });
    });
    if (complexity !== 'minimal') {
      elements.push({ key: 'el_fu', name: 'ELEM_FU', label: 'Follow-Up', description: 'Post-treatment follow-up', interventionKeys: [], startRule: 'EoT', endRule: 'EoS', defaultEpochKey: 'ep_fu' });
    }

    arms.forEach((arm, idx) => {
      epochs.forEach(ep => {
        if (ep.key === 'ep_scr') studyCells[`${arm.key}::${ep.key}`] = ['el_scr'];
        else if (ep.key === 'ep_fu') studyCells[`${arm.key}::${ep.key}`] = ['el_fu'];
        else studyCells[`${arm.key}::${ep.key}`] = [`el_trt_${idx}`];
      });
    });

    const visitCount = complexity === 'minimal' ? 2 : (complexity === 'comprehensive' ? 6 : 4);
    const encounters = [];
    const dayOffsets = complexity === 'minimal' ? [0, 28] : [-14, 0, 28, 56, 84, 112];
    for (let v = 0; v < visitCount; v++) {
      const day = dayOffsets[v] ?? v * 28;
      const epKey = day < 0 ? 'ep_scr' : (v === visitCount - 1 && epochs.some(e => e.key === 'ep_fu') ? 'ep_fu' : 'ep_trt');
      encounters.push({
        key: `v_${v + 1}`,
        name: `V${v + 1}`,
        label: day < 0 ? 'Screening' : (day === 0 ? 'Baseline / Day 1' : (epKey === 'ep_fu' ? 'Follow-Up' : `Day ${day}`)),
        epochKey: epKey,
        day,
        timingLabel: day === 0 ? 'Day 1' : `Day ${day}`,
        windowLower: day <= 0 ? 0 : 3,
        windowUpper: day <= 0 ? 0 : 3,
        setting: epKey === 'ep_fu' ? 'C18002' : 'C211570',
        contactMode: epKey === 'ep_fu' ? 'C171537' : 'C175574'
      });
    }

    const allActivities = [
      { key: 'act_ic', name: 'INFORMED_CONSENT', label: 'Informed Consent', description: 'Written informed consent' },
      { key: 'act_vs', name: 'VITAL_SIGNS', label: 'Vital Signs', description: 'BP, HR, temperature, weight' },
      { key: 'act_lab', name: 'SAFETY_LABS', label: 'Clinical Safety Labs', description: 'Hematology and serum chemistry' },
      { key: 'act_ecg', name: 'ECG_12LEAD', label: '12-Lead ECG', description: 'Resting 12-lead ECG' },
      { key: 'act_ae', name: 'AE_REVIEW', label: 'Adverse Event Monitoring', description: 'TEAEs and concomitant medications' },
      { key: 'act_pro', name: 'EPRO_ASSESSMENT', label: 'Patient-Reported Outcomes', description: 'Validated disease questionnaire' }
    ];
    const actCount = complexity === 'minimal' ? 2 : (complexity === 'comprehensive' ? 6 : 4);
    const activities = allActivities.slice(0, actCount);

    const soaMatrix = {};
    encounters.forEach((enc, idx) => {
      const acts = [];
      if (idx === 0) acts.push('act_ic');
      activities.forEach(a => {
        if (a.key === 'act_ic') return;
        if (a.key === 'act_ae' || idx === 0 || rand() > 0.35) acts.push(a.key);
      });
      soaMatrix[enc.key] = [...new Set(acts)];
    });

    const state = {
      studyName: studyId.replace(/-/g, '_'),
      studyLabel: `${dom.ta}: ${dom.drug} in ${dom.ind}`,
      studyDescription: `Synthetic USDM v4.0.0 ${isObs ? 'observational' : 'interventional'} study for ${dom.ind}.`,
      studyId,
      nctId,
      versionIdentifier: complexity === 'comprehensive' ? '2.0' : '1.0',
      rationale: `Evaluate clinical outcomes of ${dom.drug} in participants with ${dom.ind}.`,
      officialTitle: `A ${isObs ? 'Prospective Observational' : 'Multicenter Randomized'} Study Evaluating ${dom.drug} in Adult Participants with ${dom.ind}`,
      briefTitle: `${dom.drug} in ${dom.ind}`,
      acronym: `${dom.drug.toUpperCase()}-${numId}`,
      sponsorName: sponsor,
      sponsorType: 'C54149',
      sponsorDuns: String(randInt(100000000, 999999999)),
      approvalDate: `2026-${String(randInt(1, 11)).padStart(2, '0')}-${String(randInt(1, 28)).padStart(2, '0')}`,
      designKind: isObs ? 'ObservationalStudyDesign' : 'InterventionalStudyDesign',
      designName: isObs ? 'OBS_DESIGN_1' : 'INT_DESIGN_1',
      designLabel: isObs ? 'Observational Study Design' : 'Interventional Study Design',
      designRationale: 'Scientifically aligned design for primary clinical endpoint evaluation.',
      studyPhase: phase,
      interventionalModel: isObs ? 'C82639' : model,
      observationalModel: isObs ? model : 'C15208',
      timePerspective: 'C142646',
      samplingMethod: 'C142643',
      blindingSchema: blinding,
      characteristics: isObs ? ['C217005'] : ['C46079', 'C217005'],
      intentTypes: isObs ? [] : ['C49656'],
      subTypes: isObs ? ['C49667'] : ['C49666', 'C49667'],
      therapeuticArea: dom.ta,
      indicationName: dom.ind,
      indicationDescription: `Adults diagnosed with ${dom.ind}`,
      isRareDisease: dom.ind === 'Idiopathic Pulmonary Fibrosis' || dom.ind === 'Sickle Cell Disease',
      populationLabel: `${dom.ind} Population`,
      populationDescription: `Adult participants diagnosed with ${dom.ind}`,
      includesHealthySubjects: false,
      plannedEnrollment: randInt(40, 600),
      minAge: 18,
      maxAge: pick([65, 75, 80, 85]),
      plannedSex: 'C49636',
      interventions,
      arms,
      epochs,
      elements,
      studyCells,
      encounters,
      activities,
      soaMatrix,
      objectives: complexity === 'minimal' ? [] : [
        {
          level: 'C85826',
          label: 'Primary Objective',
          text: `To evaluate the clinical effectiveness of ${dom.drug} in participants with ${dom.ind}.`,
          endpoints: [
            { level: 'C94496', label: 'Primary Clinical Endpoint', text: `Change from baseline in primary ${dom.ta.toLowerCase()} clinical score at End of Treatment.`, purpose: 'Primary efficacy assessment' }
          ]
        }
      ],
      eligibilityCriteria: [
        { identifier: 'I01', category: 'C25532', text: `Adult aged >= 18 years with confirmed diagnosis of ${dom.ind}.` },
        { identifier: 'E01', category: 'C25370', text: 'History of severe hypersensitivity to study intervention or related compounds.' }
      ],
      includeDocument: complexity !== 'minimal',
      documentStatus: 'C25508',
      includeAmendment: complexity === 'comprehensive',
      amendmentSummary: 'Updated visit windows and laboratory safety criteria.',
      amendmentReason: 'C207605'
    };

    const json = buildUsdmJson(state);
    const validation = validateUsdm(json);
    results.push({
      filename: `${studyId.toLowerCase()}_usdm_v4.json`,
      studyId,
      title: state.briefTitle,
      designKind: state.designKind,
      therapeuticArea: dom.ta,
      armsCount: arms.length,
      visitsCount: encounters.length,
      activitiesCount: activities.length,
      state,
      json,
      validation
    });
  }
  return results;
}
