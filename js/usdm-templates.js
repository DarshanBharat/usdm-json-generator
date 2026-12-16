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
        { key: 'arm_1', name: 'ARM_TREATMENT', label: 'Primary Treatment Arm', description: 'Single-group investigational treatment arm', type: 'C174266', dataOriginType: 'C188866', dataOriginDescription: 'Data collected prospectively within study' }
      ],
      epochs: [
        { key: 'ep_1', name: 'EPOCH_TREATMENT', label: 'Treatment Period', description: 'Single active treatment epoch', type: 'C101526' }
      ],
      elements: [
        { key: 'el_1', name: 'ELEM_TREATMENT', label: 'Active Study Regimen', description: 'Primary study treatment element', interventionKeys: [], startRule: 'Informed consent and baseline verification', endRule: 'End of treatment visit', defaultEpochKey: 'ep_1' }
      ],
      studyCells: { 'arm_1::ep_1': ['el_1'] },
      encounters: [
        { key: 'v_1', name: 'BASELINE_VISIT', label: 'Baseline / Day 1 Visit', epochKey: 'ep_1', day: 0, timingLabel: 'Day 1', windowLower: 0, windowUpper: 0, setting: 'C211570', contactMode: 'C175574' }
      ],
      activities: [
        { key: 'act_1', name: 'INFORMED_CONSENT', label: 'Written Informed Consent', description: 'Obtain signed and dated informed consent prior to study procedures' },
        { key: 'act_2', name: 'VITAL_SIGNS', label: 'Vital Signs & Physical Exam', description: 'Measure seated blood pressure, heart rate, temperature, and body weight' }
      ],
      soaMatrix: { v_1: ['act_1', 'act_2'] },
      objectives: [],
      eligibilityCriteria: [
        { identifier: 'I01', category: 'C25532', label: 'Adult Age 18–65 Years', text: 'Healthy adult male or female aged 18 to 65 years inclusive at Screening.' },
        { identifier: 'E01', category: 'C25370', label: 'No Uncontrolled Comorbidity', text: 'Presence of any acute or unstable medical condition that could compromise participant safety.' }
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
  {
    ta: 'Cardiology',
    ind: 'Heart Failure with Preserved Ejection Fraction',
    drug: 'Cardiozen',
    unit: 'mg',
    dose: 40,
    primaryObj: 'To evaluate improvement in functional exercise capacity and NT-proBNP reduction after 12 weeks of treatment.',
    primaryEpLabel: 'Change in 6-Minute Walk Distance (6MWD)',
    primaryEpText: 'Mean change from baseline to Week 12 in 6-Minute Walk Distance (meters) and log-transformed NT-proBNP.',
    specialActivities: [
      { key: 'act_echo', name: 'ECHOCARDIOGRAM', label: 'Transthoracic Echocardiogram (ECHO)', description: 'Left ventricular ejection fraction (LVEF) and diastolic function assessment' },
      { key: 'act_kccq', name: 'KCCQ_PRO', label: 'Kansas City Cardiomyopathy Questionnaire (KCCQ)', description: 'Validated heart failure symptom and quality-of-life questionnaire' }
    ],
    criteria: [
      { identifier: 'I01', category: 'C25532', label: 'Adult Age >= 40 Years with HFpEF', text: 'Adult aged >= 40 years with symptomatic chronic heart failure (NYHA Class II–III) and LVEF >= 50% on Screening echocardiogram.' },
      { identifier: 'I02', category: 'C25532', label: 'Elevated NT-proBNP at Screening', text: 'Elevated plasma NT-proBNP >= 300 pg/mL (or >= 900 pg/mL in participants with atrial fibrillation) at Screening.' },
      { identifier: 'I03', category: 'C25532', label: 'Stable Background Guideline Therapy', text: 'Receiving stable doses of guideline-directed diuretic and antihypertensive therapy for at least 30 days prior to Baseline.' },
      { identifier: 'E01', category: 'C25370', label: 'Recent Acute Coronary Syndrome or Stroke', text: 'Acute myocardial infarction, coronary revascularization, or stroke within 90 days prior to Screening.' },
      { identifier: 'E02', category: 'C25370', label: 'Severe Renal Impairment (eGFR < 30)', text: 'Estimated glomerular filtration rate (eGFR) < 30 mL/min/1.73m2 or requirement for dialysis at Screening.' },
      { identifier: 'E03', category: 'C25370', label: 'Hypotension or Severe Bradycardia', text: 'Symptomatic hypotension with seated systolic blood pressure < 95 mmHg or resting heart rate < 50 bpm.' }
    ]
  },
  {
    ta: 'Oncology',
    ind: 'Metastatic Colorectal Cancer',
    drug: 'OncoVex',
    unit: 'mg',
    dose: 150,
    primaryObj: 'To determine Objective Response Rate (ORR) per RECIST v1.1 by Blinded Independent Central Review.',
    primaryEpLabel: 'Objective Response Rate (RECIST v1.1)',
    primaryEpText: 'Proportion of participants achieving confirmed complete response (CR) or partial response (PR) per RECIST v1.1.',
    specialActivities: [
      { key: 'act_recist', name: 'RECIST_CT_MRI', label: 'Contrast CT/MRI Tumor Assessment (RECIST 1.1)', description: 'Chest, abdomen, and pelvis contrast imaging for target lesion measurement' },
      { key: 'act_ecog', name: 'ECOG_PERFORMANCE', label: 'ECOG Performance Status & Biomarkers', description: 'ECOG functional status grading and circulating tumor DNA (ctDNA) draw' }
    ],
    criteria: [
      { identifier: 'I01', category: 'C25532', label: 'Confirmed Metastatic Colorectal Adenocarcinoma', text: 'Histologically confirmed unresectable or metastatic colorectal adenocarcinoma with at least one measurable lesion per RECIST v1.1.' },
      { identifier: 'I02', category: 'C25532', label: 'ECOG Performance Status 0 or 1', text: 'Adult aged >= 18 years with Eastern Cooperative Oncology Group (ECOG) performance status of 0 or 1 and life expectancy >= 12 weeks.' },
      { identifier: 'I03', category: 'C25532', label: 'Adequate Bone Marrow and Organ Reserve', text: 'ANC >= 1.5 x 10^9/L, platelets >= 100 x 10^9/L, hemoglobin >= 9.0 g/dL, and total bilirubin <= 1.5x ULN.' },
      { identifier: 'E01', category: 'C25370', label: 'Untreated CNS or Leptomeningeal Metastases', text: 'Active or untreated central nervous system (CNS) metastases or leptomeningeal disease.' },
      { identifier: 'E02', category: 'C25370', label: 'Recent Major Surgery or Unresolved Toxicity', text: 'Major surgical procedure within 28 days prior to Cycle 1 Day 1 or unresolved Grade >= 2 toxicity from prior anticancer therapy.' },
      { identifier: 'E03', category: 'C25370', label: 'QTcF Prolongation (> 470 msec)', text: 'Mean resting corrected QT interval (QTcF) > 470 msec on Screening triplicate 12-lead ECG.' }
    ]
  },
  {
    ta: 'Neurology',
    ind: 'Relapsing-Remitting Multiple Sclerosis',
    drug: 'NeuroCalm',
    unit: 'mg',
    dose: 20,
    primaryObj: 'To evaluate reduction in annualized relapse rate (ARR) and new gadolinium-enhancing T1 MRI lesions.',
    primaryEpLabel: 'Annualized Relapse Rate (ARR)',
    primaryEpText: 'Confirmed protocol-defined clinical relapse rate per participant-year through End of Treatment.',
    specialActivities: [
      { key: 'act_mri', name: 'BRAIN_MRI_GAD', label: 'Brain MRI with Gadolinium Contrast', description: 'Quantitative T1 Gd+ and new/enlarging T2 lesion count' },
      { key: 'act_edss', name: 'EDSS_NEURO_EXAM', label: 'Expanded Disability Status Scale (EDSS)', description: 'Blinded neurostatus rater EDSS disability assessment' }
    ],
    criteria: [
      { identifier: 'I01', category: 'C25532', label: 'Confirmed RRMS (2017 McDonald Criteria)', text: 'Adult aged 18 to 55 years with confirmed diagnosis of Relapsing-Remitting Multiple Sclerosis per revised McDonald criteria.' },
      { identifier: 'I02', category: 'C25532', label: 'EDSS Score 0.0 to 5.5 at Screening', text: 'Expanded Disability Status Scale (EDSS) score between 0.0 and 5.5 inclusive at Screening and Baseline.' },
      { identifier: 'I03', category: 'C25532', label: 'Documented Recent Relapse or MRI Activity', text: 'At least 1 documented clinical relapse in the past 12 months or >= 1 Gd-enhancing MRI lesion within 6 months.' },
      { identifier: 'E01', category: 'C25370', label: 'Primary Progressive MS Diagnosis', text: 'Diagnosis of Primary Progressive Multiple Sclerosis (PPMS) or non-active secondary progressive MS.' },
      { identifier: 'E02', category: 'C25370', label: 'Active Opportunistic Infection or Lymphopenia', text: 'Absolute lymphocyte count < 0.8 x 10^9/L, active tuberculosis, or positive HIV/Hepatitis B/C serology.' },
      { identifier: 'E03', category: 'C25370', label: 'Contraindication to Brain MRI', text: 'Metallic implants, pacemaker, or severe claustrophobia precluding contrast-enhanced brain MRI.' }
    ]
  },
  {
    ta: 'Immunology',
    ind: 'Moderate-to-Severe Atopic Dermatitis',
    drug: 'ImmunoClear',
    unit: 'mg',
    dose: 300,
    primaryObj: 'To evaluate skin clearance (EASI-75) and Investigator Global Assessment (IGA 0/1) response at Week 12.',
    primaryEpLabel: 'EASI-75 Response at Week 12',
    primaryEpText: 'Proportion of participants achieving >= 75% reduction in Eczema Area and Severity Index (EASI) from baseline to Week 12.',
    specialActivities: [
      { key: 'act_easi', name: 'EASI_IGA_SCORING', label: 'EASI & Investigator Global Assessment (IGA)', description: 'Standardized dermatologic body surface area and severity scoring' },
      { key: 'act_itch', name: 'PRURITUS_NRS_DIARY', label: 'Peak Pruritus NRS & DLQI Questionnaire', description: 'Daily itch numerical rating scale and Dermatology Life Quality Index' }
    ],
    criteria: [
      { identifier: 'I01', category: 'C25532', label: 'Chronic Atopic Dermatitis (>= 1 Year)', text: 'Adult aged 18 to 75 years with chronic Atopic Dermatitis present for at least 1 year prior to Screening.' },
      { identifier: 'I02', category: 'C25532', label: 'EASI >= 16, IGA >= 3, and BSA >= 10%', text: 'Moderate-to-severe disease at Baseline defined by EASI >= 16, IGA >= 3, and affected body surface area >= 10%.' },
      { identifier: 'I03', category: 'C25532', label: 'Inadequate Response to Topical Corticosteroids', text: 'Documented inadequate response or intolerance to medium-to-high potency topical corticosteroids within 6 months.' },
      { identifier: 'E01', category: 'C25370', label: 'Recent Systemic Immunosuppressants or Biologics', text: 'Use of systemic JAK inhibitors, cyclosporine, or dupilumab within 4–12 weeks prior to Baseline.' },
      { identifier: 'E02', category: 'C25370', label: 'Active Cutaneous Infection', text: 'Active skin infection (bacterial, viral, or fungal) requiring systemic antimicrobial therapy within 14 days.' },
      { identifier: 'E03', category: 'C25370', label: 'Pregnancy or Breastfeeding', text: 'Pregnant or lactating females, or participants unwilling to use effective contraception during the study.' }
    ]
  },
  {
    ta: 'Endocrinology',
    ind: 'Type 2 Diabetes Mellitus',
    drug: 'GlycoNorm',
    unit: 'mg',
    dose: 10,
    primaryObj: 'To demonstrate superiority in reducing HbA1c (%) from baseline to Week 12 compared with control.',
    primaryEpLabel: 'Change from Baseline in HbA1c (%)',
    primaryEpText: 'Mean change from baseline to Week 12 in central-laboratory glycated hemoglobin (HbA1c %).',
    specialActivities: [
      { key: 'act_hba1c', name: 'HBA1C_FASTING_GLUCOSE', label: 'Fasting HbA1c & Plasma Glucose Panel', description: 'Central laboratory HbA1c, fasting plasma glucose, and C-peptide' },
      { key: 'act_cgm', name: 'GLUCOSE_HYPO_DIARY', label: 'Self-Monitored Blood Glucose & Hypoglycemia Log', description: 'Review 7-point glucose profiles and documented hypoglycemic episodes' }
    ],
    criteria: [
      { identifier: 'I01', category: 'C25532', label: 'Confirmed Type 2 Diabetes (HbA1c 7.0–10.5%)', text: 'Adult aged 18 to 75 years with Type 2 Diabetes Mellitus and central lab HbA1c >= 7.0% and <= 10.5% at Screening.' },
      { identifier: 'I02', category: 'C25532', label: 'Stable Metformin Background Therapy', text: 'Receiving stable metformin >= 1500 mg/day (or maximum tolerated dose) for at least 8 weeks prior to Screening.' },
      { identifier: 'I03', category: 'C25532', label: 'BMI 23.0 to 45.0 kg/m2', text: 'Body mass index (BMI) between 23.0 and 45.0 kg/m2 inclusive with stable body weight (+/- 5%) over past 3 months.' },
      { identifier: 'E01', category: 'C25370', label: 'Type 1 Diabetes or Diabetic Ketoacidosis', text: 'Diagnosis of Type 1 Diabetes Mellitus or history of diabetic ketoacidosis (DKA) within 12 months.' },
      { identifier: 'E02', category: 'C25370', label: 'History of Acute or Chronic Pancreatitis', text: 'History of acute or chronic pancreatitis or Screening serum amylase/lipase > 3x ULN.' },
      { identifier: 'E03', category: 'C25370', label: 'Severe Hypoglycemia in Past 6 Months', text: 'History of >= 1 episode of Level 3 severe hypoglycemia requiring third-party assistance within 6 months.' }
    ]
  },
  {
    ta: 'Pulmonology',
    ind: 'Idiopathic Pulmonary Fibrosis',
    drug: 'PulmoGuard',
    unit: 'mg',
    dose: 250,
    primaryObj: 'To evaluate reduction in the rate of Forced Vital Capacity (FVC) decline over 12 weeks.',
    primaryEpLabel: 'Change from Baseline in FVC (mL)',
    primaryEpText: 'Absolute change from baseline to Week 12 in centrally over-read Forced Vital Capacity (FVC, mL).',
    specialActivities: [
      { key: 'act_spiro', name: 'SPIROMETRY_FVC_DLCO', label: 'Spirometry (FVC) & Diffusing Capacity (DLCO)', description: 'ATS/ERS-standardized triplicate spirometry and gas transfer assessment' },
      { key: 'act_hrct', name: 'CHEST_HRCT_SCAN', label: 'High-Resolution Chest CT (HRCT)', description: 'Quantitative interstitial lung fibrosis scoring by central radiology' }
    ],
    criteria: [
      { identifier: 'I01', category: 'C25532', label: 'Confirmed IPF on Chest HRCT', text: 'Adult aged >= 40 years with confirmed diagnosis of Idiopathic Pulmonary Fibrosis (UIP pattern on central HRCT).' },
      { identifier: 'I02', category: 'C25532', label: 'FVC 45% to 85% Predicted at Screening', text: 'Forced Vital Capacity (FVC) >= 45% and <= 85% of predicted normal and DLCO >= 30% predicted at Screening.' },
      { identifier: 'I03', category: 'C25532', label: 'FEV1/FVC Ratio >= 0.70', text: 'Pre-bronchodilator FEV1/FVC ratio >= 0.70 confirming absence of primary obstructive airway disease.' },
      { identifier: 'E01', category: 'C25370', label: 'Acute IPF Exacerbation Within 3 Months', text: 'Clinically significant acute exacerbation of IPF or lower respiratory tract infection within 12 weeks.' },
      { identifier: 'E02', category: 'C25370', label: 'Hepatic Transaminases > 2x ULN', text: 'AST or ALT > 2.0x ULN or total bilirubin > 1.5x ULN at Screening.' },
      { identifier: 'E03', category: 'C25370', label: 'Active Smoking or Severe Pulmonary Hypertension', text: 'Current cigarette smoking within 3 months or severe pulmonary arterial hypertension requiring vasodilators.' }
    ]
  },
  {
    ta: 'Infectious Disease',
    ind: 'Chronic Hepatitis B',
    drug: 'ViroBlock',
    unit: 'mg',
    dose: 100,
    primaryObj: 'To evaluate reduction in serum HBsAg and HBV DNA suppression at End of Treatment.',
    primaryEpLabel: 'Change in Quantitative HBsAg (log10 IU/mL)',
    primaryEpText: 'Mean change from baseline to Week 12 in serum quantitative Hepatitis B surface antigen (HBsAg, log10 IU/mL).',
    specialActivities: [
      { key: 'act_hbv', name: 'HBV_VIROLOGY_PANEL', label: 'Quantitative HBV DNA & HBsAg Virology Panel', description: 'PCR viral load quantification, HBsAg, HBeAg, and anti-HBs serology' },
      { key: 'act_fibro', name: 'LIVER_ELASTOGRAPHY', label: 'Transient Liver Elastography (FibroScan)', description: 'Non-invasive liver stiffness measurement (kPa) and hepatic safety review' }
    ],
    criteria: [
      { identifier: 'I01', category: 'C25532', label: 'Chronic HBV Infection (>= 6 Months)', text: 'Adult aged 18 to 65 years with documented HBsAg positivity for at least 6 months prior to Screening.' },
      { identifier: 'I02', category: 'C25532', label: 'Quantitative HBsAg >= 100 IU/mL', text: 'Screening serum quantitative HBsAg >= 100 IU/mL and HBV DNA >= 2,000 IU/mL (or virally suppressed on NUC therapy).' },
      { identifier: 'I03', category: 'C25532', label: 'Compensated Liver Function (Child-Pugh A)', text: 'Absence of cirrhosis or compensated Child-Pugh Class A liver disease with FibroScan < 12.5 kPa.' },
      { identifier: 'E01', category: 'C25370', label: 'HIV, HCV, or HDV Co-Infection', text: 'Positive serology for HIV-1/2, Hepatitis C virus (HCV RNA positive), or Hepatitis D virus (anti-HDV positive).' },
      { identifier: 'E02', category: 'C25370', label: 'Decompensated Cirrhosis or HCC', text: 'History of hepatic decompensation (ascites, variceal bleeding, encephalopathy) or hepatocellular carcinoma.' },
      { identifier: 'E03', category: 'C25370', label: 'ALT Flare > 5x ULN at Screening', text: 'Screening serum ALT > 5x ULN or INR > 1.3.' }
    ]
  },
  {
    ta: 'Hematology',
    ind: 'Sickle Cell Disease',
    drug: 'HemoFlex',
    unit: 'mg',
    dose: 500,
    primaryObj: 'To evaluate hemoglobin elevation (>= 1.0 g/dL) and reduction in vaso-occlusive crises (VOCs).',
    primaryEpLabel: 'Hemoglobin Response (>= 1.0 g/dL Increase)',
    primaryEpText: 'Proportion of participants achieving a >= 1.0 g/dL increase in hemoglobin from baseline to Week 12.',
    specialActivities: [
      { key: 'act_hgb', name: 'HEMOLYSIS_HGB_PANEL', label: 'Hemoglobin, Reticulocyte & Hemolysis Panel', description: 'Complete blood count, HbF/HbS electrophoresis, LDH, and indirect bilirubin' },
      { key: 'act_voc', name: 'VOC_PAIN_DIARY', label: 'Vaso-Occlusive Crisis (VOC) & Pain Diary', description: 'Electronic daily pain crisis log and opioid analgesia utilization review' }
    ],
    criteria: [
      { identifier: 'I01', category: 'C25532', label: 'Confirmed Sickle Cell Disease (HbSS or HbS/Beta0)', text: 'Adult aged 18 to 65 years with documented Sickle Cell Disease (HbSS or HbS/beta0-thalassemia genotype).' },
      { identifier: 'I02', category: 'C25532', label: 'Baseline Hemoglobin 5.5 to 10.5 g/dL', text: 'Baseline hemoglobin >= 5.5 g/dL and <= 10.5 g/dL with >= 2 vaso-occlusive crises in the prior 12 months.' },
      { identifier: 'I03', category: 'C25532', label: 'Stable Hydroxyurea Regimen (If Used)', text: 'If receiving hydroxyurea, on a stable weight-adjusted dose for at least 90 days prior to Screening.' },
      { identifier: 'E01', category: 'C25370', label: 'Recent Red Blood Cell Transfusion (< 60 Days)', text: 'Receipt of red blood cell transfusion within 60 days prior to Day 1 or enrolled in a chronic transfusion program.' },
      { identifier: 'E02', category: 'C25370', label: 'Hospitalization for VOC Within 14 Days', text: 'Hospitalization for acute vaso-occlusive crisis or acute chest syndrome within 14 days prior to Baseline.' },
      { identifier: 'E03', category: 'C25370', label: 'Severe Hepatic or Renal Dysfunction', text: 'ALT > 3x ULN or eGFR < 45 mL/min/1.73m2 at Screening.' }
    ]
  }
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
      interventions.push({ key: 'iv_2', name: 'MATCHING_PLACEBO', label: 'Matching Placebo', description: 'Matching placebo comparator', role: 'C753', type: 'C1909', doseValue: 0, doseUnit: 'C28253', route: 'C38288', frequency: 'C25473' });
    }

    const arms = [];
    for (let a = 0; a < armCount; a++) {
      arms.push({
        key: `arm_${a + 1}`,
        name: a === 0 ? (isObs ? 'OBS_COHORT' : `ARM_${dom.drug.toUpperCase()}`) : (a === 1 ? 'ARM_PLACEBO' : `ARM_${dom.drug.toUpperCase()}_HIGH`),
        label: a === 0 ? (isObs ? `${dom.ind} Observational Cohort` : `${dom.drug} ${dom.dose} mg Arm`) : (a === 1 ? 'Placebo Control Arm' : `${dom.drug} ${dom.dose * 2} mg High-Dose Arm`),
        description: a === 0 ? `Primary ${isObs ? 'observational cohort' : 'investigational treatment arm'} for ${dom.ind}` : (a === 1 ? 'Matching placebo control arm' : `High-dose ${dom.drug} exploratory arm`),
        type: isObs ? 'C174270' : (a === 1 ? 'C174268' : 'C174266'),
        dataOriginType: isObs ? 'C165830' : 'C188866',
        dataOriginDescription: isObs ? 'Real-world registry and EHR data' : 'Prospective clinical trial data'
      });
    }

    const epochs = complexity === 'minimal'
      ? [{ key: 'ep_trt', name: 'TREATMENT_PERIOD', label: isObs ? 'Observation Period' : 'Treatment Period', description: 'Primary study epoch', type: 'C101526' }]
      : [
          { key: 'ep_scr', name: 'SCREENING_PERIOD', label: 'Screening', description: '14-day screening and eligibility confirmation', type: 'C202487' },
          { key: 'ep_trt', name: 'TREATMENT_PERIOD', label: isObs ? 'Observation' : 'Active Treatment', description: '12-week active study period', type: 'C101526' },
          { key: 'ep_fu', name: 'SAFETY_FOLLOWUP', label: 'Safety Follow-Up', description: '4-week post-treatment safety follow-up', type: 'C202578' }
        ];

    const elements = [];
    const studyCells = {};
    if (complexity !== 'minimal') {
      elements.push({ key: 'el_scr', name: 'ELEM_SCREENING', label: 'Screening & Eligibility', description: 'Informed consent, screening labs, and baseline verification', interventionKeys: [], startRule: 'Informed consent signed', endRule: 'Eligibility confirmed', defaultEpochKey: 'ep_scr' });
    }
    arms.forEach((arm, idx) => {
      elements.push({
        key: `el_trt_${idx}`,
        name: `ELEM_${arm.name}`,
        label: `${arm.label} Regimen`,
        description: `Active study period for ${arm.label}`,
        interventionKeys: interventions[idx] ? [interventions[idx].key] : [],
        startRule: 'Day 1 dosing / enrollment',
        endRule: 'Week 12 End of Treatment',
        defaultEpochKey: 'ep_trt'
      });
    });
    if (complexity !== 'minimal') {
      elements.push({ key: 'el_fu', name: 'ELEM_FOLLOWUP', label: 'Safety Follow-Up', description: 'Post-treatment adverse event and clinical follow-up', interventionKeys: [], startRule: 'End of Treatment', endRule: 'Final Safety Follow-Up complete', defaultEpochKey: 'ep_fu' });
    }

    arms.forEach((arm, idx) => {
      epochs.forEach(ep => {
        if (ep.key === 'ep_scr') studyCells[`${arm.key}::${ep.key}`] = ['el_scr'];
        else if (ep.key === 'ep_fu') studyCells[`${arm.key}::${ep.key}`] = ['el_fu'];
        else studyCells[`${arm.key}::${ep.key}`] = [`el_trt_${idx}`];
      });
    });

    const visitTemplates = complexity === 'minimal'
      ? [
          { key: 'v_bl', name: 'BASELINE_VISIT', label: 'Baseline / Day 1', epochKey: 'ep_trt', day: 0, timingLabel: 'Day 1', windowLower: 0, windowUpper: 0, setting: 'C211570', contactMode: 'C175574' },
          { key: 'v_eot', name: 'EOT_WEEK4', label: 'Week 4 (End of Study)', epochKey: 'ep_trt', day: 28, timingLabel: 'Week 4 (Day 28)', windowLower: 3, windowUpper: 3, setting: 'C211570', contactMode: 'C175574' }
        ]
      : (complexity === 'comprehensive'
          ? [
              { key: 'v_scr', name: 'SCREENING_VISIT', label: 'Screening Visit', epochKey: 'ep_scr', day: -14, timingLabel: 'Day -14', windowLower: 0, windowUpper: 7, setting: 'C211570', contactMode: 'C175574' },
              { key: 'v_bl', name: 'BASELINE_DAY1', label: 'Baseline / Day 1', epochKey: 'ep_trt', day: 0, timingLabel: 'Day 1', windowLower: 0, windowUpper: 0, setting: 'C211570', contactMode: 'C175574' },
              { key: 'v_w4', name: 'WEEK_4_VISIT', label: 'Week 4 Visit', epochKey: 'ep_trt', day: 28, timingLabel: 'Week 4 (Day 28)', windowLower: 3, windowUpper: 3, setting: 'C211570', contactMode: 'C175574' },
              { key: 'v_w8', name: 'WEEK_8_VISIT', label: 'Week 8 Visit', epochKey: 'ep_trt', day: 56, timingLabel: 'Week 8 (Day 56)', windowLower: 3, windowUpper: 3, setting: 'C211570', contactMode: 'C175574' },
              { key: 'v_w12', name: 'WEEK_12_EOT', label: 'Week 12 (End of Treatment)', epochKey: 'ep_trt', day: 84, timingLabel: 'Week 12 (Day 84)', windowLower: 3, windowUpper: 3, setting: 'C211570', contactMode: 'C175574' },
              { key: 'v_fu', name: 'SAFETY_FOLLOWUP', label: 'Week 16 Safety Follow-Up', epochKey: 'ep_fu', day: 112, timingLabel: 'Week 16 (Day 112)', windowLower: 5, windowUpper: 5, setting: 'C18002', contactMode: 'C171537' }
            ]
          : [
              { key: 'v_scr', name: 'SCREENING_VISIT', label: 'Screening Visit', epochKey: 'ep_scr', day: -14, timingLabel: 'Day -14', windowLower: 0, windowUpper: 7, setting: 'C211570', contactMode: 'C175574' },
              { key: 'v_bl', name: 'BASELINE_DAY1', label: 'Baseline / Day 1', epochKey: 'ep_trt', day: 0, timingLabel: 'Day 1', windowLower: 0, windowUpper: 0, setting: 'C211570', contactMode: 'C175574' },
              { key: 'v_w12', name: 'WEEK_12_EOT', label: 'Week 12 (End of Treatment)', epochKey: 'ep_trt', day: 84, timingLabel: 'Week 12 (Day 84)', windowLower: 3, windowUpper: 3, setting: 'C211570', contactMode: 'C175574' },
              { key: 'v_fu', name: 'SAFETY_FOLLOWUP', label: 'Week 16 Safety Follow-Up', epochKey: 'ep_fu', day: 112, timingLabel: 'Week 16 (Day 112)', windowLower: 5, windowUpper: 5, setting: 'C18002', contactMode: 'C171537' }
            ]);
    const encounters = visitTemplates;

    const coreActivities = [
      { key: 'act_ic', name: 'INFORMED_CONSENT', label: 'Written Informed Consent', description: 'Obtain signed and dated informed consent prior to study assessments' },
      { key: 'act_vs', name: 'VITAL_SIGNS_EXAM', label: 'Physical Exam & Vital Signs', description: 'Seated blood pressure, heart rate, temperature, respiratory rate, and weight' },
      { key: 'act_lab', name: 'SAFETY_LAB_PANEL', label: 'Fasting Hematology & Chemistry Labs', description: 'CBC with differential, comprehensive metabolic panel, hepatic & renal function' },
      { key: 'act_ecg', name: 'ECG_12LEAD', label: '12-Lead Electrocardiogram (ECG)', description: 'Resting 12-lead ECG with QTcF interval verification' },
      ...dom.specialActivities,
      ...(isObs ? [] : [{ key: 'act_disp', name: 'DRUG_DISPENSATION', label: `${dom.drug} Dispensation & Accountability`, description: 'Dispense study drug kits and review dosing compliance' }]),
      { key: 'act_ae', name: 'AE_CONMED_REVIEW', label: 'Adverse Events & Concomitant Meds', description: 'Capture TEAEs, SAEs, and changes in concomitant medications' }
    ];
    const activities = complexity === 'minimal' ? coreActivities.slice(0, 3) : (complexity === 'standard' ? coreActivities.slice(0, 6) : coreActivities);

    const soaMatrix = {};
    encounters.forEach((enc, idx) => {
      const acts = [];
      if (idx === 0) acts.push('act_ic');
      activities.forEach(a => {
        if (a.key === 'act_ic') return;
        if (a.key === 'act_ae' || idx === 0 || idx === encounters.length - 2 || rand() > 0.35) {
          acts.push(a.key);
        }
      });
      soaMatrix[enc.key] = [...new Set(acts)];
    });

    const state = {
      studyName: studyId.replace(/-/g, '_'),
      studyLabel: `${dom.ta}: ${dom.drug} in ${dom.ind}`,
      studyDescription: `Clinical ${isObs ? 'observational cohort' : 'interventional'} study evaluating ${dom.drug} in adult participants with ${dom.ind}.`,
      studyId,
      nctId,
      versionIdentifier: complexity === 'comprehensive' ? '2.0' : '1.0',
      rationale: `Evaluate clinical efficacy and safety of ${dom.drug} in adult participants with ${dom.ind}.`,
      officialTitle: `A ${isObs ? 'Prospective, Multicenter, Observational Cohort' : 'Multicenter, Randomized, Controlled'} Study to Evaluate the Efficacy and Safety of ${dom.drug} in Adult Participants with ${dom.ind}`,
      briefTitle: `${dom.drug} in ${dom.ind}`,
      acronym: `${dom.drug.toUpperCase()}-${numId}`,
      sponsorName: sponsor,
      sponsorType: 'C54149',
      sponsorDuns: String(randInt(100000000, 999999999)),
      approvalDate: `2026-${String(randInt(1, 11)).padStart(2, '0')}-${String(randInt(1, 28)).padStart(2, '0')}`,
      designKind: isObs ? 'ObservationalStudyDesign' : 'InterventionalStudyDesign',
      designName: isObs ? 'OBS_COHORT_DESIGN' : 'INTERVENTIONAL_DESIGN',
      designLabel: isObs ? 'Observational Cohort Study Design' : 'Randomized Controlled Study Design',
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
      populationLabel: `Adults with ${dom.ind}`,
      populationDescription: `Eligible adult participants diagnosed with ${dom.ind}`,
      includesHealthySubjects: false,
      plannedEnrollment: randInt(60, 480),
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
          label: 'Primary Efficacy Objective',
          text: dom.primaryObj,
          endpoints: [
            { level: 'C94496', label: dom.primaryEpLabel, text: dom.primaryEpText, purpose: 'Primary efficacy assessment' }
          ]
        },
        {
          level: 'C85827',
          label: 'Secondary Safety Objective',
          text: `To evaluate the safety and tolerability of ${dom.drug} in participants with ${dom.ind}.`,
          endpoints: [
            { level: 'C139173', label: 'Treatment-Emergent Adverse Events (TEAEs)', text: 'Incidence, severity, and seriousness of TEAEs, SAEs, and clinically significant laboratory abnormalities through Safety Follow-Up.', purpose: 'Safety evaluation' }
          ]
        }
      ],
      eligibilityCriteria: complexity === 'minimal' ? dom.criteria.slice(0, 2) : dom.criteria.map(c => ({ ...c })),
      includeDocument: complexity !== 'minimal',
      documentStatus: 'C25508',
      includeAmendment: complexity === 'comprehensive',
      amendmentSummary: 'Clarified eligibility laboratory thresholds and visit assessment windows.',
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
