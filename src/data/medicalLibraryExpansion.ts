import type { MedicalLibraryEntry } from './medicalInterpretationLibrary';

/**
 * Expanded RT Lab Medical Interpretation Library:
 * - Dedicated Normal Physiological & Reference Patterns (الأنماط الطبيعية المرجعية)
 * - 7 New Medical Specialty Sections & 30+ Clinical Conditions
 */
export const MEDICAL_LIBRARY_EXPANSION: MedicalLibraryEntry[] = [
  // ============================================================================
  // 18. NORMAL PHYSIOLOGICAL & REFERENCE PATTERNS (الأنماط الطبيعية المرجعية)
  // ============================================================================
  {
    id: 'normal-cbc-18-1',
    source: 'normal_patterns',
    sectionNumber: '18.1',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Complete Blood Count (CBC)',
    conditionAr: 'النمط الطبيعي لصورة الدم الكاملة (CBC)',
    profileCodes: ['CBC', 'HB', 'HCT'],
    keywords: ['normal', 'cbc', 'healthy', 'baseline', 'reference', 'hemoglobin', 'wbc', 'platelets', 'طبيعي'],
    typicalPattern: 'Hb, RBC indices (MCV/MCH/MCHC/RDW), total & differential WBC, and platelet count all within age/sex-adjusted reference intervals.',
    suggestedComment:
      'Complete blood count and leukocyte differential parameters are all within expected age- and sex-adjusted reference intervals. No quantitative evidence of anemia, infection, or thrombocytopenia is demonstrated in the current specimen.',
    interpretiveNote: 'Early or latent nutritional deficiency (e.g., depleted iron stores) may precede overt CBC abnormalities.',
    recommendedInvestigations: [
      'Routine periodic follow-up as clinically appropriate.',
      'Serum ferritin or vitamin B12 only if clinical symptoms of fatigue or deficiency are present.'
    ],
    bloodFilmSuggestion: 'Normocytic normochromic RBCs, unremarkable WBC morphology, and adequate platelets with normal distribution.'
  },
  {
    id: 'normal-iron-18-2',
    source: 'normal_patterns',
    sectionNumber: '18.2',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Iron Profile & Excluded IDA',
    conditionAr: 'النمط الطبيعي لمخزون الحديد (استبعاد أنيميا نقص الحديد)',
    profileCodes: ['IRON', 'IRON_PROFILE', 'FERRITIN', 'CBC'],
    keywords: ['normal', 'iron', 'ferritin', 'tibc', 'tsat', 'طبيعي', 'حديد'],
    typicalPattern: 'Normal serum iron, TIBC, transferrin saturation (20–45%), and adequate ferritin stores.',
    suggestedComment:
      'Iron indices including serum iron, TIBC, transferrin saturation, and ferritin are within normal reference limits, arguing against iron deficiency or iron overload in the absence of active systemic inflammation.',
    interpretiveNote: 'Interpret ferritin alongside CRP/ESR if acute or chronic inflammatory disease is suspected.',
    recommendedInvestigations: [
      'No further iron workup indicated unless anemia or clinical suspicion persists.'
    ]
  },
  {
    id: 'normal-thyroid-18-3',
    source: 'normal_patterns',
    sectionNumber: '18.3',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Euthyroid State (Normal Thyroid Pattern)',
    conditionAr: 'النمط الطبيعي لوظائف الغدة الدرقية (Euthyroid)',
    profileCodes: ['THYROID', 'TSH', 'FT4', 'FT3'],
    keywords: ['normal', 'thyroid', 'tsh', 'ft4', 'ft3', 'euthyroid', 'درقية', 'طبيعي'],
    typicalPattern: 'TSH within assay-specific reference interval (typically 0.4–4.0 mIU/L) with normal Free T4 and Free T3.',
    suggestedComment:
      'Thyroid function profile (TSH, Free T4, Free T3) is consistent with a euthyroid state. No biochemical evidence of overt or subclinical thyroid dysfunction is identified.',
    interpretiveNote: 'Biotin supplementation and non-thyroidal illness can occasionally interfere with thyroid immunoassays.',
    recommendedInvestigations: [
      'Routine monitoring only if thyroid symptoms, goiter, pregnancy, or autoimmune history develop.'
    ]
  },
  {
    id: 'normal-glycemic-18-4',
    source: 'normal_patterns',
    sectionNumber: '18.4',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Glycemic Control (Non-Diabetic)',
    conditionAr: 'النمط الطبيعي للسكر والسكر التراكمي (غير مصاب بالسكري)',
    profileCodes: ['HBA1C', 'FBS', 'GLUCOSE', 'OGTT', 'DIABETES'],
    keywords: ['normal', 'glucose', 'hba1c', 'fbs', 'ogtt', 'diabetes', 'سكر', 'طبيعي'],
    typicalPattern: 'Fasting glucose 70–99 mg/dL, HbA1c < 5.7%, and 2-hour post-75g OGTT glucose < 140 mg/dL.',
    suggestedComment:
      'Glycemic parameters fall within normal non-diabetic reference intervals, indicating normal fasting glucose homeostasis and average glycemic exposure over the preceding 2–3 months.',
    interpretiveNote: 'HbA1c may be falsely lowered in hemolytic anemia, recent transfusion, or shortened RBC lifespan.',
    recommendedInvestigations: [
      'Continue balanced diet and routine preventive screening per age and risk guidelines (ADA).'
    ]
  },
  {
    id: 'normal-lipid-18-5',
    source: 'normal_patterns',
    sectionNumber: '18.5',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Optimal Lipid Profile (Low CV Risk)',
    conditionAr: 'النمط الطبيعي والمثالي لدهون الدم',
    profileCodes: ['LIPID', 'CHOL', 'LDL', 'HDL', 'TG'],
    keywords: ['normal', 'lipid', 'cholesterol', 'ldl', 'hdl', 'triglycerides', 'دهون', 'طبيعي'],
    typicalPattern: 'Total Cholesterol < 200 mg/dL, LDL < 100 mg/dL (optimal), HDL ≥ 40 (M) / ≥ 50 (F) mg/dL, Triglycerides < 150 mg/dL.',
    suggestedComment:
      'Fasting lipid profile is within desirable/optimal ranges, reflecting a favorable atherogenic lipid balance relative to general adult cardiovascular risk benchmarks.',
    interpretiveNote: 'Individual LDL targets are stricter in patients with established ASCVD or diabetes mellitus.',
    recommendedInvestigations: [
      'Maintain lifestyle measures; repeat screening periodically based on overall ASCVD risk profile.'
    ]
  },
  {
    id: 'normal-liver-18-6',
    source: 'normal_patterns',
    sectionNumber: '18.6',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Liver Function Panel (LFT)',
    conditionAr: 'النمط الطبيعي لوظائف الكبد (LFT)',
    profileCodes: ['LIVER', 'LFT', 'ALT', 'AST', 'BILIRUBIN', 'ALP', 'GGT', 'ALBUMIN'],
    keywords: ['normal', 'liver', 'alt', 'ast', 'bilirubin', 'alp', 'ggt', 'albumin', 'كبد', 'طبيعي'],
    typicalPattern: 'Normal transaminases (ALT/AST), cholestatic markers (ALP/GGT), total & direct bilirubin, and preserved albumin/total protein.',
    suggestedComment:
      'Hepatocellular, cholestatic, and synthetic liver function markers are all within reference limits. No acute or chronic biochemical liver injury pattern is identified in this panel.',
    recommendedInvestigations: [
      'No further hepatic testing required in the absence of clinical symptoms or imaging abnormalities.'
    ]
  },
  {
    id: 'normal-kidney-18-7',
    source: 'normal_patterns',
    sectionNumber: '18.7',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Renal Function & eGFR',
    conditionAr: 'النمط الطبيعي لوظائف الكلى ومعدل الترشيح (eGFR)',
    profileCodes: ['KIDNEY', 'RFT', 'CREAT', 'UREA', 'EGFR', 'URIC'],
    keywords: ['normal', 'kidney', 'renal', 'creatinine', 'urea', 'egfr', 'كلى', 'طبيعي'],
    typicalPattern: 'Normal serum creatinine, urea/BUN, and preserved eGFR (≥ 90 mL/min/1.73m² or age-appropriate baseline).',
    suggestedComment:
      'Serum creatinine, urea, and estimated glomerular filtration rate (eGFR) are within normal limits, indicating preserved baseline renal excretory function.',
    interpretiveNote: 'In patients with diabetes or hypertension, albumin-to-creatinine ratio (ACR) is recommended to exclude early microalbuminuria.',
    recommendedInvestigations: [
      'Routine urine ACR screening annually if diabetic or hypertensive.'
    ]
  },
  {
    id: 'normal-cardiac-18-8',
    source: 'normal_patterns',
    sectionNumber: '18.8',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Cardiac Injury Screen',
    conditionAr: 'النمط الطبيعي لدلالات القلب (استبعاد إصابة العضلة القلبية)',
    profileCodes: ['CARDIAC', 'TROPONIN', 'CKMB', 'BNP', 'PROBNP'],
    keywords: ['normal', 'cardiac', 'troponin', 'ck-mb', 'bnp', 'قلب', 'طبيعي'],
    typicalPattern: 'High-sensitivity troponin below the 99th percentile URL, normal CK-MB, and normal BNP/NT-proBNP.',
    suggestedComment:
      'Cardiac biomarkers are within normal reference limits with no current biochemical evidence of acute myocardial necrosis or hemodynamic ventricular strain.',
    interpretiveNote: 'For acute chest pain presenting within 3 hours of onset, serial troponin testing is mandatory to definitively exclude evolving ACS.',
    recommendedInvestigations: [
      'Serial troponin + ECG correlation if acute cardiac symptoms are ongoing.'
    ]
  },
  {
    id: 'normal-coag-18-9',
    source: 'normal_patterns',
    sectionNumber: '18.9',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Coagulation Profile',
    conditionAr: 'النمط الطبيعي لوظائف التجلط والسيولة',
    profileCodes: ['COAG', 'PT', 'INR', 'APTT', 'DDIMER'],
    keywords: ['normal', 'coagulation', 'pt', 'inr', 'aptt', 'd-dimer', 'تجلط', 'سيولة', 'طبيعي'],
    typicalPattern: 'PT, INR (~0.8–1.2), aPTT, and fibrinogen/D-dimer within normal reference intervals.',
    suggestedComment:
      'Baseline extrinsic (PT/INR) and intrinsic (aPTT) coagulation screening parameters are within normal limits, demonstrating intact secondary hemostasis pathways.',
    recommendedInvestigations: [
      'No further coagulation testing needed unless there is a personal or family bleeding history.'
    ]
  },
  {
    id: 'normal-inflammation-18-10',
    source: 'normal_patterns',
    sectionNumber: '18.10',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Inflammatory & Autoimmune Screen',
    conditionAr: 'النمط الطبيعي لمؤشرات الالتهاب والمناعة الذاتية',
    profileCodes: ['CRP_QUANT', 'ESR', 'SEROLOGY', 'AUTOIMMUNE', 'ANA', 'RF'],
    keywords: ['normal', 'crp', 'esr', 'ana', 'rf', 'autoimmune', 'التهاب', 'مناعة', 'طبيعي'],
    typicalPattern: 'Low/normal hs-CRP (< 5 mg/L), age-adjusted normal ESR, negative ANA, RF, and Anti-CCP.',
    suggestedComment:
      'Systemic inflammatory and autoimmune screening markers are within normal/negative limits, showing no active laboratory signature of systemic inflammation or common autoantibody-mediated disease.',
    recommendedInvestigations: [
      'Clinical follow-up; repeat only if new articular, cutaneous, or constitutional symptoms emerge.'
    ]
  },
  {
    id: 'normal-electrolytes-18-11',
    source: 'normal_patterns',
    sectionNumber: '18.11',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Electrolytes & Mineral Balance',
    conditionAr: 'النمط الطبيعي للأملاح والمعادن الأساسية',
    profileCodes: ['ELECTROLYTES', 'NA', 'K', 'CA', 'MG', 'PO4'],
    keywords: ['normal', 'electrolytes', 'sodium', 'potassium', 'calcium', 'magnesium', 'أملاح', 'معادن', 'طبيعي'],
    typicalPattern: 'Na 136–145 mmol/L, K 3.5–5.1 mmol/L, Cl 98–107 mmol/L, Ca 8.6–10.2 mg/dL, Mg 1.7–2.4 mg/dL.',
    suggestedComment:
      'Serum electrolytes and major divalent cations are balanced within normal physiological reference intervals, supporting normal neuromuscular and acid-base homeostasis.',
    recommendedInvestigations: [
      'Routine monitoring only during diuretic therapy, renal disease, or acute fluid loss.'
    ]
  },
  {
    id: 'normal-vitamins-18-12',
    source: 'normal_patterns',
    sectionNumber: '18.12',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Vitamin D, B12 & Folate Status',
    conditionAr: 'النمط الطبيعي لفيتامين د وفيتامين ب12 وحمض الفوليك',
    profileCodes: ['VITD', 'B12', 'FOLATE', 'VITAMINS'],
    keywords: ['normal', 'vitamin d', 'b12', 'folate', 'فيتامين', 'طبيعي'],
    typicalPattern: '25-OH Vitamin D 30–100 ng/mL, Vitamin B12 > 300 pg/mL, Serum Folate > 4.0 ng/mL.',
    suggestedComment:
      'Circulating micronutrient levels (Vitamin D, Vitamin B12, and Folate) are sufficient and within target physiological ranges, with no biochemical evidence of nutritional deficiency.',
    recommendedInvestigations: [
      'Maintain balanced nutrition and sensible sunlight exposure.'
    ]
  },
  {
    id: 'normal-fertility-female-18-13',
    source: 'normal_patterns',
    sectionNumber: '18.13',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Female Reproductive Hormone Pattern',
    conditionAr: 'النمط الطبيعي لهرمونات الخصوبة لدى السيدات (Cycle Day 2–5)',
    profileCodes: ['FERTILITY', 'FSH', 'LH', 'E2', 'PROLACTIN', 'AMH'],
    keywords: ['normal', 'fertility', 'female', 'fsh', 'lh', 'prolactin', 'amh', 'estradiol', 'خصوبة', 'طبيعي'],
    typicalPattern: 'Cycle-day 2–5: FSH 3.5–12.5 mIU/mL, LH 2.4–12.6 mIU/mL (LH:FSH ≈ 1:1), normal Estradiol, Prolactin, and age-appropriate AMH.',
    suggestedComment:
      'Baseline female reproductive hormones are concordant with expected early follicular-phase reference ranges, demonstrating balanced hypothalamic-pituitary-ovarian (HPO) axis function.',
    interpretiveNote: 'Confirm cycle day at blood draw and correlate with mid-luteal progesterone and pelvic ultrasound.',
    recommendedInvestigations: [
      'Day-21 / mid-luteal progesterone if confirming ovulation.'
    ]
  },
  {
    id: 'normal-fertility-male-18-14',
    source: 'normal_patterns',
    sectionNumber: '18.14',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Male Semen & DFI Profile',
    conditionAr: 'النمط الطبيعي لتحليل السائل المنوي وتكسر المادة الوراثية (WHO)',
    profileCodes: ['SEMEN', 'DFI', 'TESTOSTERONE', 'FERTILITY'],
    keywords: ['normal', 'semen', 'dfi', 'sperm', 'who', 'fertility', 'male', 'سائل منوي', 'طبيعي'],
    typicalPattern: 'WHO 6th Edition criteria met: volume ≥ 1.4 mL, concentration ≥ 16 M/mL, total motility ≥ 42%, progressive ≥ 30%, morphology ≥ 4%, DFI < 15%.',
    suggestedComment:
      'Semen parameters and sperm DNA fragmentation index (DFI) meet WHO 6th edition lower reference limits for normozoospermia with intact chromatin integrity.',
    recommendedInvestigations: [
      'Correlate clinically with partner fertility evaluation if conception has not occurred after 12 months.'
    ]
  },
  {
    id: 'normal-tumor-18-15',
    source: 'normal_patterns',
    sectionNumber: '18.15',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Baseline Tumor Marker Panel',
    conditionAr: 'النمط الطبيعي لدلالات الأورام الأساسية',
    profileCodes: ['TUMOR', 'PSA', 'CEA', 'CA125', 'CA153', 'CA199', 'AFP'],
    keywords: ['normal', 'tumor', 'psa', 'cea', 'ca125', 'afp', 'دلالات أورام', 'طبيعي'],
    typicalPattern: 'Serum tumor markers below assay upper reference limits (e.g., PSA age-adjusted, CEA < 5 ng/mL, AFP < 7 ng/mL).',
    suggestedComment:
      'Tested tumor markers are within normal reference limits. Normal tumor marker concentrations do not independently exclude malignancy and must be interpreted alongside clinical examination and imaging.',
    recommendedInvestigations: [
      'Follow age-appropriate guideline screening (imaging/endoscopy) rather than relying solely on tumor markers.'
    ]
  },
  {
    id: 'normal-urine-stool-18-16',
    source: 'normal_patterns',
    sectionNumber: '18.16',
    sectionEn: 'Normal Reference Patterns',
    sectionAr: 'الأنماط الطبيعية المرجعية (Normal Patterns)',
    conditionEn: 'Normal Urinalysis & Stool Examination',
    conditionAr: 'النمط الطبيعي لتحليل البول والبراز',
    profileCodes: ['URINE', 'STOOL'],
    keywords: ['normal', 'urine', 'stool', 'urinalysis', 'بول', 'براز', 'طبيعي'],
    typicalPattern: 'Clear urine, negative protein/glucose/ketones/nitrite/leukocytes, minimal RBC/WBC; negative stool occult blood, parasites, and pus.',
    suggestedComment:
      'Routine urinalysis and/or stool microscopy are unremarkable with no biochemical or microscopic evidence of urinary tract infection, proteinuria, hematuria, parasitic infestation, or occult GI bleeding.',
    recommendedInvestigations: [
      'No follow-up culture or endoscopy indicated unless persistent symptoms warrant evaluation.'
    ]
  },

  // ============================================================================
  // 19. THYROID & PARATHYROID DISEASES (أمراض الغدة الدرقية والجار درقية)
  // ============================================================================
  {
    id: 'thyroid-subclin-hypo-19-1',
    source: 'common_diseases',
    sectionNumber: '19.1',
    sectionEn: 'Thyroid & Parathyroid Diseases',
    sectionAr: 'أمراض الغدة الدرقية والجار درقية',
    conditionEn: 'Subclinical hypothyroidism',
    conditionAr: 'قصور الغدة الدرقية تحت الإكلينيكي (Subclinical Hypothyroidism)',
    profileCodes: ['THYROID', 'TSH', 'FT4', 'FT3'],
    keywords: ['thyroid', 'tsh', 'ft4', 'subclinical', 'hypothyroid', 'درقية'],
    typicalPattern: 'Mildly elevated TSH (4.5–10 mIU/L) with normal Free T4.',
    suggestedComment:
      'Elevated TSH with normal Free T4 is consistent with subclinical hypothyroidism. Transient elevation during recovery from acute illness should be considered before initiating long-term therapy.',
    recommendedInvestigations: [
      'Repeat TSH and Free T4 in 6–12 weeks to confirm persistence.',
      'Anti-TPO antibodies to assess autoimmune thyroiditis risk.',
      'Fasting lipid profile.'
    ]
  },
  {
    id: 'thyroid-hashimoto-19-2',
    source: 'common_diseases',
    sectionNumber: '19.2',
    sectionEn: 'Thyroid & Parathyroid Diseases',
    sectionAr: 'أمراض الغدة الدرقية والجار درقية',
    conditionEn: "Hashimoto's autoimmune thyroiditis",
    conditionAr: 'التهاب الغدة الدرقية المناعي الذاتي (هاشيموتو)',
    profileCodes: ['THYROID', 'TSH', 'FT4', 'ANTI_TPO', 'AUTOIMMUNE'],
    keywords: ['hashimoto', 'tpo', 'thyroiditis', 'autoimmune', 'tsh', 'درقية', 'هاشيموتو'],
    typicalPattern: 'Elevated TSH, low/normal Free T4, and strongly positive Anti-TPO and/or Anti-TG antibodies.',
    suggestedComment:
      "Serologic and hormonal findings strongly support chronic lymphocytic (Hashimoto's) autoimmune thyroiditis as the underlying etiology of hypothyroidism.",
    recommendedInvestigations: [
      'Thyroid ultrasonography to evaluate gland echotexture and nodules.',
      'Screen for coexisting autoimmune conditions (Vitamin B12, celiac) if symptomatic.'
    ]
  },
  {
    id: 'thyroid-graves-19-3',
    source: 'common_diseases',
    sectionNumber: '19.3',
    sectionEn: 'Thyroid & Parathyroid Diseases',
    sectionAr: 'أمراض الغدة الدرقية والجار درقية',
    conditionEn: "Primary hyperthyroidism / Graves' disease",
    conditionAr: 'فرط نشاط الغدة الدرقية الأولي / مرض جريفز',
    profileCodes: ['THYROID', 'TSH', 'FT4', 'FT3', 'TRAb'],
    keywords: ['graves', 'hyperthyroid', 'tsh', 'ft3', 'ft4', 'thyrotoxicosis', 'فرط نشاط'],
    typicalPattern: 'Suppressed TSH (< 0.1 mIU/L) with elevated Free T4 and/or Free T3.',
    suggestedComment:
      "Suppressed TSH accompanied by elevated free thyroid hormones confirms overt primary thyrotoxicosis. Positive TSH-receptor antibodies (TRAb) differentiate Graves' disease from toxic nodular disease.",
    isCriticalEscalation: true,
    recommendedInvestigations: [
      'TSH-receptor antibodies (TRAb / TSI).',
      'Thyroid ultrasound with Doppler or nuclear uptake scan.',
      'Baseline CBC and liver function tests prior to antithyroid therapy.'
    ]
  },
  {
    id: 'parathyroid-primary-19-4',
    source: 'common_diseases',
    sectionNumber: '19.4',
    sectionEn: 'Thyroid & Parathyroid Diseases',
    sectionAr: 'أمراض الغدة الدرقية والجار درقية',
    conditionEn: 'Primary hyperparathyroidism',
    conditionAr: 'فرط نشاط الغدة الجار درقية الأولي (Primary Hyperparathyroidism)',
    profileCodes: ['PTH', 'CA', 'PO4', 'VITD', 'ELECTROLYTES'],
    keywords: ['pth', 'parathyroid', 'hypercalcemia', 'calcium', 'phosphorus'],
    typicalPattern: 'Elevated serum calcium with inappropriately elevated or non-suppressed intact PTH and low-normal phosphorus.',
    suggestedComment:
      'Concomitant hypercalcemia with elevated/inappropriately normal intact PTH is characteristic of primary hyperparathyroidism. Exclude familial hypocalciuric hypercalcemia and vitamin D deficiency.',
    recommendedInvestigations: [
      '24-hour urinary calcium and creatinine clearance ratio.',
      '25-OH Vitamin D, renal function, and bone mineral density (DEXA).',
      'Neck ultrasound / Sestamibi parathyroid imaging.'
    ]
  },
  {
    id: 'parathyroid-secondary-19-5',
    source: 'common_diseases',
    sectionNumber: '19.5',
    sectionEn: 'Thyroid & Parathyroid Diseases',
    sectionAr: 'أمراض الغدة الدرقية والجار درقية',
    conditionEn: 'Secondary hyperparathyroidism',
    conditionAr: 'فرط نشاط الجار درقية الثانوي (نقص فيتامين د / قصور كلى)',
    profileCodes: ['PTH', 'VITD', 'CA', 'KIDNEY', 'RFT'],
    keywords: ['pth', 'secondary', 'vitamin d', 'ckd', 'renal', 'calcium'],
    typicalPattern: 'Elevated PTH with low or low-normal calcium, typically associated with Vitamin D deficiency or CKD.',
    suggestedComment:
      'Elevated intact PTH in the setting of low-normal/low calcium suggests secondary hyperparathyroidism, most commonly driven by Vitamin D deficiency or impaired renal calcitriol synthesis.',
    recommendedInvestigations: [
      'Serum 25-OH Vitamin D and phosphorus.',
      'Creatinine and eGFR assessment.'
    ]
  },

  // ============================================================================
  // 20. CARDIAC & VASCULAR BIOMARKERS (مؤشرات القلب والأوعية الدموية)
  // ============================================================================
  {
    id: 'cardiac-ami-20-1',
    source: 'common_diseases',
    sectionNumber: '20.1',
    sectionEn: 'Cardiac & Vascular Biomarkers',
    sectionAr: 'مؤشرات القلب والأوعية الدموية',
    conditionEn: 'Acute myocardial injury / MI (Elevated Troponin)',
    conditionAr: 'إصابة عضلة القلب الحادة / احتشاء عضلة القلب (ارتفاع التروبونين)',
    profileCodes: ['CARDIAC', 'TROPONIN', 'CKMB'],
    keywords: ['troponin', 'mi', 'infarction', 'acs', 'ckmb', 'cardiac', 'جلطة قلب'],
    typicalPattern: 'High-sensitivity troponin > 99th percentile URL with rising and/or falling dynamic pattern on serial sampling.',
    suggestedComment:
      'CRITICAL VALUE: Elevated cardiac troponin above the 99th percentile indicates acute myocardial injury. Dynamic rise/fall with ischemic symptoms or ECG changes confirms acute myocardial infarction.',
    isCriticalEscalation: true,
    recommendedInvestigations: [
      'Immediate emergency cardiology evaluation and 12-lead ECG.',
      'Serial high-sensitivity troponin (0/1h or 0/3h protocol).',
      'Renal function and echocardiography.'
    ]
  },
  {
    id: 'cardiac-hf-20-2',
    source: 'common_diseases',
    sectionNumber: '20.2',
    sectionEn: 'Cardiac & Vascular Biomarkers',
    sectionAr: 'مؤشرات القلب والأوعية الدموية',
    conditionEn: 'Heart failure / ventricular strain (BNP / NT-proBNP)',
    conditionAr: 'قصور عضلة القلب / إجهاد البطينين (BNP / NT-proBNP)',
    profileCodes: ['CARDIAC', 'BNP', 'PROBNP'],
    keywords: ['bnp', 'nt-probnp', 'heart failure', 'dyspnea', 'cardiac', 'فشل قلبي'],
    typicalPattern: 'Markedly elevated BNP (> 100 pg/mL) or age-adjusted NT-proBNP elevation.',
    suggestedComment:
      'Elevated natriuretic peptide levels support increased myocardial wall stress consistent with acute or chronic heart failure. Renal dysfunction and advanced age may also elevate baseline levels.',
    recommendedInvestigations: [
      'Transthoracic echocardiography (LVEF & diastolic function).',
      'Serum electrolytes, renal profile, TSH, and CBC.'
    ]
  },
  {
    id: 'cardiac-pe-20-3',
    source: 'common_diseases',
    sectionNumber: '20.3',
    sectionEn: 'Cardiac & Vascular Biomarkers',
    sectionAr: 'مؤشرات القلب والأوعية الدموية',
    conditionEn: 'Venous thromboembolism / Elevated D-dimer',
    conditionAr: 'الجلطات الوريدية والانسداد الرئوي (ارتفاع D-dimer)',
    profileCodes: ['DDIMER', 'COAG', 'CARDIAC'],
    keywords: ['d-dimer', 'pe', 'dvt', 'thrombosis', 'embolism', 'جلطة'],
    typicalPattern: 'Elevated D-dimer above age-adjusted cutoff (age × 10 ng/mL FEU if > 50 yrs).',
    suggestedComment:
      'Elevated D-dimer indicates active fibrin formation and degradation. While non-specific, it warrants risk-stratified evaluation for DVT/PE using Wells score and appropriate diagnostic imaging.',
    isCriticalEscalation: true,
    recommendedInvestigations: [
      'Clinical probability scoring (Wells / Geneva).',
      'Venous duplex ultrasound or CT pulmonary angiography as indicated.'
    ]
  },

  // ============================================================================
  // 21. ELECTROLYTES, ACID-BASE & BONE METABOLISM (الأملاح والمعادن وأيض العظام)
  // ============================================================================
  {
    id: 'elec-hyponatremia-21-1',
    source: 'common_diseases',
    sectionNumber: '21.1',
    sectionEn: 'Electrolytes & Bone Metabolism',
    sectionAr: 'الأملاح والمعادن وأيض العظام',
    conditionEn: 'Hyponatremia',
    conditionAr: 'انخفاض الصوديوم بالدم (Hyponatremia)',
    profileCodes: ['ELECTROLYTES', 'NA', 'KIDNEY'],
    keywords: ['sodium', 'na', 'hyponatremia', 'siadh', 'صوديوم'],
    typicalPattern: 'Serum Na < 135 mmol/L (critical < 125 mmol/L).',
    suggestedComment:
      'Decreased serum sodium detected. Evaluation should stratify serum osmolality, volume status, and urinary sodium to differentiate hypovolemic, euvolemic (e.g., SIADH, hypothyroidism), and hypervolemic causes.',
    recommendedInvestigations: [
      'Serum and urine osmolality, urine sodium.',
      'TSH, morning cortisol, and glucose to rule out pseudohyponatremia.'
    ]
  },
  {
    id: 'elec-hyperkalemia-21-2',
    source: 'common_diseases',
    sectionNumber: '21.2',
    sectionEn: 'Electrolytes & Bone Metabolism',
    sectionAr: 'الأملاح والمعادن وأيض العظام',
    conditionEn: 'Hyperkalemia (Exclude Hemolysis / Critical Alert)',
    conditionAr: 'ارتفاع البوتاسيوم بالدم (تنبيه حرج / استبعاد تكسر العينة)',
    profileCodes: ['ELECTROLYTES', 'K', 'KIDNEY'],
    keywords: ['potassium', 'k', 'hyperkalemia', 'critical', 'hemolysis', 'بوتاسيوم'],
    typicalPattern: 'Serum K > 5.2 mmol/L (critical ≥ 6.0 mmol/L).',
    suggestedComment:
      'CRITICAL ALERT: Elevated serum potassium carries significant risk of cardiac arrhythmia. Confirm specimen integrity (exclude hemolysis, prolonged tourniquet, or marked thrombocytosis/leukocytosis) and evaluate urgently.',
    isCriticalEscalation: true,
    recommendedInvestigations: [
      'Immediate 12-lead ECG and repeat non-hemolyzed venous/plasma sample.',
      'Creatinine/eGFR, venous blood gas (bicarbonate), and medication review (ACEi/ARB/K-sparing).'
    ]
  },
  {
    id: 'elec-hypokalemia-21-3',
    source: 'common_diseases',
    sectionNumber: '21.3',
    sectionEn: 'Electrolytes & Bone Metabolism',
    sectionAr: 'الأملاح والمعادن وأيض العظام',
    conditionEn: 'Hypokalemia',
    conditionAr: 'انخفاض البوتاسيوم بالدم (Hypokalemia)',
    profileCodes: ['ELECTROLYTES', 'K', 'KIDNEY'],
    keywords: ['potassium', 'k', 'hypokalemia', 'بوتاسيوم'],
    typicalPattern: 'Serum K < 3.5 mmol/L (critical < 2.8 mmol/L).',
    suggestedComment:
      'Reduced serum potassium observed. Common causes include diuretic use, GI losses, poor intake, or renal potassium wasting. Concurrent hypomagnesemia often impairs potassium repletion.',
    recommendedInvestigations: [
      'Serum magnesium and bicarbonate/ABG.',
      'Spot urine potassium-to-creatinine ratio if unexplained.'
    ]
  },
  {
    id: 'elec-gout-21-4',
    source: 'common_diseases',
    sectionNumber: '21.4',
    sectionEn: 'Electrolytes & Bone Metabolism',
    sectionAr: 'الأملاح والمعادن وأيض العظام',
    conditionEn: 'Hyperuricemia / Gout Risk',
    conditionAr: 'ارتفاع حمض البوليك / النقرس (Hyperuricemia / Gout)',
    profileCodes: ['URIC', 'KIDNEY', 'RFT'],
    keywords: ['uric acid', 'gout', 'hyperuricemia', 'نقرس', 'يوريك'],
    typicalPattern: 'Uric acid > 7.0 mg/dL (M) or > 6.0 mg/dL (F).',
    suggestedComment:
      'Elevated serum uric acid increases risk for monosodium urate crystal deposition (gout) and uric acid nephrolithiasis. Asymptomatic hyperuricemia should be interpreted with metabolic and renal context.',
    recommendedInvestigations: [
      'Renal function (creatinine/eGFR) and fasting lipid/glucose screen.',
      'Synovial fluid crystal analysis if acute monoarthritis is present.'
    ]
  },
  {
    id: 'elec-hypocalcemia-21-5',
    source: 'common_diseases',
    sectionNumber: '21.5',
    sectionEn: 'Electrolytes & Bone Metabolism',
    sectionAr: 'الأملاح والمعادن وأيض العظام',
    conditionEn: 'Hypocalcemia / Osteomalacia Pattern',
    conditionAr: 'نقص الكالسيوم / لين العظام (Osteomalacia)',
    profileCodes: ['CA', 'VITD', 'PTH', 'ELECTROLYTES'],
    keywords: ['calcium', 'hypocalcemia', 'osteomalacia', 'vitamin d', 'كالسيوم'],
    typicalPattern: 'Low total/ionized calcium, low 25-OH Vitamin D, low phosphorus, and elevated ALP/PTH.',
    suggestedComment:
      'Low serum calcium warrants correction for serum albumin (or direct ionized calcium measurement) alongside evaluation of Vitamin D, magnesium, and parathyroid hormone status.',
    recommendedInvestigations: [
      'Ionized calcium, serum albumin, and magnesium.',
      '25-OH Vitamin D, intact PTH, and alkaline phosphatase.'
    ]
  },

  // ============================================================================
  // 22. GASTROENTEROLOGY, PANCREAS & MALABSORPTION (الجهاز الهضمي والبنكرياس)
  // ============================================================================
  {
    id: 'gi-pancreatitis-22-1',
    source: 'common_diseases',
    sectionNumber: '22.1',
    sectionEn: 'Gastroenterology & Pancreas',
    sectionAr: 'أمراض الجهاز الهضمي والبنكرياس',
    conditionEn: 'Acute pancreatitis pattern (Lipase / Amylase)',
    conditionAr: 'التهاب البنكرياس الحاد (ارتفاع الليبيز والأميليز)',
    profileCodes: ['LIPASE', 'AMYLASE', 'PANCREAS', 'LIVER'],
    keywords: ['lipase', 'amylase', 'pancreatitis', 'بنكرياس'],
    typicalPattern: 'Serum lipase and/or amylase ≥ 3× upper limit of normal with typical epigastric pain.',
    suggestedComment:
      'CRITICAL ALERT: Significant elevation of pancreatic lipase/amylase (≥ 3× ULN) is strongly supportive of acute pancreatitis in the appropriate clinical context. Lipase provides superior specificity and duration compared to amylase.',
    isCriticalEscalation: true,
    recommendedInvestigations: [
      'Urgent clinical evaluation and abdominal ultrasound (gallstones).',
      'Liver function tests, calcium, fasting triglycerides, and CRP.'
    ]
  },
  {
    id: 'gi-celiac-22-2',
    source: 'common_diseases',
    sectionNumber: '22.2',
    sectionEn: 'Gastroenterology & Pancreas',
    sectionAr: 'أمراض الجهاز الهضمي والبنكرياس',
    conditionEn: 'Celiac disease serology pattern',
    conditionAr: 'حساسية القمح / الداء البطني (Celiac Disease)',
    profileCodes: ['CELIAC', 'TTG', 'IGA', 'IRON', 'AUTOIMMUNE'],
    keywords: ['celiac', 'ttg', 'gluten', 'malabsorption', 'iga', 'سيلياك', 'جلوتين'],
    typicalPattern: 'Elevated anti-tTG IgA (with normal total IgA) or anti-DGP IgG if selective IgA deficiency exists.',
    suggestedComment:
      'Positive tissue transglutaminase (tTG) antibody supports celiac disease screening positivity. Ensure patient remains on a gluten-containing diet until confirmatory testing is completed.',
    recommendedInvestigations: [
      'Total serum IgA (to exclude selective IgA deficiency).',
      'Anti-endomysial antibody (EMA) or GI referral for duodenal biopsy confirmation.',
      'Iron profile, Vitamin B12, folate, and Vitamin D to assess malabsorption.'
    ]
  },
  {
    id: 'gi-hpylori-22-3',
    source: 'common_diseases',
    sectionNumber: '22.3',
    sectionEn: 'Gastroenterology & Pancreas',
    sectionAr: 'أمراض الجهاز الهضمي والبنكرياس',
    conditionEn: 'Helicobacter pylori active infection',
    conditionAr: 'عدوى جرثومة المعدة النشطة (H. pylori Antigen)',
    profileCodes: ['STOOL', 'HPYLORI'],
    keywords: ['h. pylori', 'pylori', 'ulcer', 'gastritis', 'stool', 'جرثومة المعدة'],
    typicalPattern: 'Positive stool H. pylori antigen or urea breath test.',
    suggestedComment:
      'Positive H. pylori stool antigen confirms active gastric colonization. Note that recent PPI, bismuth, or antibiotic use may cause false-negative test-of-cure results.',
    recommendedInvestigations: [
      'Test of cure (stool antigen or UBT) ≥ 4 weeks after completing eradication therapy and ≥ 2 weeks off PPIs.',
      'CBC and ferritin if occult GI bleeding or persistent dyspepsia is present.'
    ]
  },
  {
    id: 'gi-ibd-22-4',
    source: 'common_diseases',
    sectionNumber: '22.4',
    sectionEn: 'Gastroenterology & Pancreas',
    sectionAr: 'أمراض الجهاز الهضمي والبنكرياس',
    conditionEn: 'Inflammatory bowel disease screen (Fecal Calprotectin)',
    conditionAr: 'التهاب الأمعاء المزمن (ارتفاع الكالبروتكتين بالبراز)',
    profileCodes: ['STOOL', 'CALPROTECTIN', 'CRP_QUANT'],
    keywords: ['calprotectin', 'ibd', 'crohn', 'ulcerative colitis', 'stool', 'قولون'],
    typicalPattern: 'Fecal calprotectin > 150–200 µg/g with elevated CRP/ESR and possible iron deficiency.',
    suggestedComment:
      'Elevated fecal calprotectin reflects neutrophilic intestinal mucosal inflammation and favors organic inflammatory bowel disease (or infectious enterocolitis) over functional IBS.',
    recommendedInvestigations: [
      'Stool culture/parasites and C. difficile testing to exclude infectious colitis.',
      'Gastroenterology referral for colonoscopy with biopsy if persistently elevated.'
    ]
  },

  // ============================================================================
  // 23. PEDIATRICS, PREGNANCY & PRENATAL (الأطفال والحمل وما قبل الولادة)
  // ============================================================================
  {
    id: 'ob-gdm-23-1',
    source: 'common_diseases',
    sectionNumber: '23.1',
    sectionEn: 'Pregnancy & Prenatal Screening',
    sectionAr: 'أمراض الحمل والأطفال وما قبل الولادة',
    conditionEn: 'Gestational diabetes mellitus (GDM)',
    conditionAr: 'سكري الحمل (Gestational Diabetes Mellitus)',
    profileCodes: ['OGTT', 'GLUCOSE', 'HBA1C'],
    keywords: ['gdm', 'pregnancy', 'gestational', 'ogtt', 'glucose', 'سكري الحمل'],
    typicalPattern: '75g OGTT in pregnancy: Fasting ≥ 92 mg/dL, 1h ≥ 180 mg/dL, or 2h ≥ 153 mg/dL (IADPSG/ADA criteria).',
    suggestedComment:
      'One or more plasma glucose values meet or exceed diagnostic thresholds for gestational diabetes mellitus (GDM). Early lifestyle/nutritional intervention and obstetric glycemic monitoring reduce maternal-fetal complications.',
    recommendedInvestigations: [
      'Obstetric and diabetes clinic referral for home blood glucose monitoring.',
      'Postpartum 75g OGTT at 6–12 weeks after delivery.'
    ]
  },
  {
    id: 'ob-preeclampsia-23-2',
    source: 'common_diseases',
    sectionNumber: '23.2',
    sectionEn: 'Pregnancy & Prenatal Screening',
    sectionAr: 'أمراض الحمل والأطفال وما قبل الولادة',
    conditionEn: 'Preeclampsia / HELLP syndrome screening',
    conditionAr: 'متابعة تسمم الحمل ومتلازمة HELLP',
    profileCodes: ['URINE', 'CBC', 'LIVER', 'KIDNEY'],
    keywords: ['preeclampsia', 'hellp', 'pregnancy', 'proteinuria', 'platelets', 'تسمم حمل'],
    typicalPattern: 'Proteinuria (protein/creatinine ratio ≥ 0.3), thrombocytopenia (< 100×10⁹/L), elevated AST/ALT, hemolysis (elevated LDH).',
    suggestedComment:
      'URGENT OBSTETRIC ALERT: Laboratory markers showing proteinuria, hepatic enzyme elevation, hemolysis, or thrombocytopenia in pregnancy ≥ 20 weeks raise concern for preeclampsia with severe features / HELLP syndrome.',
    isCriticalEscalation: true,
    recommendedInvestigations: [
      'Immediate obstetric assessment with blood pressure monitoring.',
      'Serial CBC, LFT, creatinine, LDH, and urine protein/creatinine ratio.'
    ]
  },
  {
    id: 'ob-torch-23-3',
    source: 'common_diseases',
    sectionNumber: '23.3',
    sectionEn: 'Pregnancy & Prenatal Screening',
    sectionAr: 'أمراض الحمل والأطفال وما قبل الولادة',
    conditionEn: 'TORCH IgM / IgG prenatal serology',
    conditionAr: 'تفسير تحاليل التورش للأم والحمل (TORCH Panel)',
    profileCodes: ['TORCH', 'SEROLOGY', 'RUBELLA', 'CMV', 'TOXO'],
    keywords: ['torch', 'toxoplasma', 'cmv', 'rubella', 'igm', 'igg', 'pregnancy'],
    typicalPattern: 'IgG+/IgM- indicates past exposure/immunity; IgM+ requires IgG avidity testing to distinguish acute from persistent IgM.',
    suggestedComment:
      'TORCH serologic interpretation requires paired IgG and IgM evaluation. An isolated positive IgM does NOT confirm acute primary infection without IgG avidity testing or seroconversion.',
    recommendedInvestigations: [
      'IgG avidity assay (e.g., Toxoplasma or CMV avidity) if IgM and IgG are both positive.',
      'Repeat paired serology in 2–3 weeks and maternal-fetal medicine consultation.'
    ]
  },
  {
    id: 'peds-jaundice-23-4',
    source: 'common_diseases',
    sectionNumber: '23.4',
    sectionEn: 'Pregnancy & Prenatal Screening',
    sectionAr: 'أمراض الحمل والأطفال وما قبل الولادة',
    conditionEn: 'Neonatal hyperbilirubinemia (Physiologic vs Pathologic)',
    conditionAr: 'الصفراء في حديثي الولادة (فسيولوجية مقابل مرضية)',
    profileCodes: ['BILIRUBIN', 'LIVER', 'CBC'],
    keywords: ['neonatal', 'jaundice', 'bilirubin', 'newborn', 'coombs', 'صفراء'],
    typicalPattern: 'Indirect hyperbilirubinemia > age-in-hours nomogram threshold, or direct bilirubin > 1.0 mg/dL (cholestatic).',
    suggestedComment:
      'Neonatal bilirubin MUST be plotted against the hour-specific Bhutani/AAP phototherapy nomogram. Direct bilirubin > 1.0 mg/dL or jaundice persisting > 2 weeks requires evaluation for neonatal cholestasis.',
    isCriticalEscalation: true,
    recommendedInvestigations: [
      'Blood group/Rh typing (mother & infant) and Direct Antiglobulin Test (Coombs).',
      'CBC with reticulocytes, blood film, and G6PD screen if severe or rapid rise.'
    ]
  },

  // ============================================================================
  // 24. ALLERGY & CLINICAL IMMUNOLOGY (الحساسية والمناعة السريرية)
  // ============================================================================
  {
    id: 'allergy-ige-24-1',
    source: 'common_diseases',
    sectionNumber: '24.1',
    sectionEn: 'Allergy & Clinical Immunology',
    sectionAr: 'أمراض الحساسية والمناعة السريرية',
    conditionEn: 'Atopic allergy / elevated Total IgE & eosinophilia',
    conditionAr: 'الحساسية التأتبية (ارتفاع IgE الكلي والحمضيات)',
    profileCodes: ['IGE', 'ALLERGY', 'CBC', 'STOOL'],
    keywords: ['ige', 'allergy', 'asthma', 'atopy', 'eosinophils', 'حساسية'],
    typicalPattern: 'Elevated total serum IgE with or without peripheral eosinophilia (> 0.5 ×10⁹/L).',
    suggestedComment:
      'Elevated total IgE supports an atopic/allergic predisposition (allergic rhinitis, asthma, eczema). In regions where helminthic exposure occurs, parasitic infection should also be considered in the differential.',
    recommendedInvestigations: [
      'Allergen-specific IgE panel based on clinical exposure history.',
      'Stool ova & parasites (especially if absolute eosinophil count is markedly elevated).'
    ]
  },
  {
    id: 'auto-sle-24-2',
    source: 'common_diseases',
    sectionNumber: '24.2',
    sectionEn: 'Allergy & Clinical Immunology',
    sectionAr: 'أمراض الحساسية والمناعة السريرية',
    conditionEn: 'Systemic lupus erythematosus (SLE) pattern',
    conditionAr: 'الذئبة الحمراء الجهازية (SLE)',
    profileCodes: ['ANA', 'DSDNA', 'COMPLEMENT', 'AUTOIMMUNE', 'URINE', 'CBC'],
    keywords: ['sle', 'lupus', 'ana', 'dsdna', 'c3', 'c4', 'ذئبة حمراء'],
    typicalPattern: 'Positive ANA (high titer, homogeneous/speckled), positive Anti-dsDNA, low C3/C4 complement, cytopenias, proteinuria.',
    suggestedComment:
      'Positive ANA with anti-dsDNA positivity and hypocomplementemia (low C3/C4) strongly supports Systemic Lupus Erythematosus (SLE) activity. Assess renal involvement carefully.',
    recommendedInvestigations: [
      'Urinalysis with microscopy and urine protein-to-creatinine ratio (lupus nephritis screen).',
      'Anti-Smith, antiphospholipid antibody panel, CBC, and creatinine/eGFR.'
    ]
  },

  // ============================================================================
  // 25. NEUROLOGY, TOXICOLOGY & METABOLIC SCREENING (الأعصاب والسموم والأيض)
  // ============================================================================
  {
    id: 'neuro-b12-25-1',
    source: 'common_diseases',
    sectionNumber: '25.1',
    sectionEn: 'Neurology & Toxicology Screening',
    sectionAr: 'الأعصاب والسموم والفحوصات المتخصصة',
    conditionEn: 'Vitamin B12 deficiency neuropathy risk',
    conditionAr: 'نقص فيتامين ب12 المصحوب باعتلال الأعصاب الطرفية',
    profileCodes: ['B12', 'CBC', 'FOLATE', 'VITAMINS'],
    keywords: ['b12', 'neuropathy', 'numbness', 'megaloblastic', 'mma', 'أعصاب'],
    typicalPattern: 'Low/borderline Vitamin B12 (< 300 pg/mL), elevated MCV, elevated methylmalonic acid (MMA) & homocysteine.',
    suggestedComment:
      'Subnormal Vitamin B12 levels can cause peripheral neuropathy and cognitive symptoms even BEFORE anemia or macrocytosis develops. Borderline levels (200–300 pg/mL) warrant functional confirmation.',
    recommendedInvestigations: [
      'Methylmalonic acid (MMA) and homocysteine if B12 is borderline.',
      'Intrinsic factor and parietal cell antibodies if pernicious anemia is suspected.'
    ]
  },
  {
    id: 'tox-wilson-25-2',
    source: 'common_diseases',
    sectionNumber: '25.2',
    sectionEn: 'Neurology & Toxicology Screening',
    sectionAr: 'الأعصاب والسموم والفحوصات المتخصصة',
    conditionEn: 'Wilson disease screening (Ceruloplasmin / Copper)',
    conditionAr: 'فحص مرض ويلسون (السيرولوبلازمين والنحاس)',
    profileCodes: ['LIVER', 'COPPER', 'CERULOPLASMIN'],
    keywords: ['wilson', 'ceruloplasmin', 'copper', 'liver', 'ويلسون'],
    typicalPattern: 'Low serum ceruloplasmin (< 20 mg/dL), elevated 24-hour urinary copper (> 40–100 µg/24h), unexplained elevated transaminases in young patients.',
    suggestedComment:
      'Low serum ceruloplasmin in a young patient with unexplained liver disease, hemolysis, or neuropsychiatric symptoms warrants evaluation for Wilson disease.',
    recommendedInvestigations: [
      '24-hour urinary copper excretion.',
      'Slit-lamp ophthalmic exam for Kayser-Fleischer rings.'
    ]
  },
  {
    id: 'tox-lead-25-3',
    source: 'common_diseases',
    sectionNumber: '25.3',
    sectionEn: 'Neurology & Toxicology Screening',
    sectionAr: 'الأعصاب والسموم والفحوصات المتخصصة',
    conditionEn: 'Lead toxicity / basophilic stippling screen',
    conditionAr: 'اشتباه التعرض للرصاص (Lead Exposure Screening)',
    profileCodes: ['CBC', 'LEAD', 'TOXICOLOGY'],
    keywords: ['lead', 'stippling', 'toxicity', 'microcytic', 'رصاص'],
    typicalPattern: 'Microcytic or normocytic anemia with coarse basophilic stippling on blood film, abdominal pain, or neurologic symptoms.',
    suggestedComment:
      'Coarse basophilic stippling in RBCs alongside microcytic anemia and constitutional symptoms should prompt venous blood lead testing to exclude lead toxicity.',
    recommendedInvestigations: [
      'Whole blood venous lead level (trace-element-free tube).',
      'Peripheral blood film and iron profile to evaluate concurrent iron deficiency.'
    ],
    bloodFilmSuggestion: 'Microcytic/normocytic RBCs demonstrating prominent coarse basophilic stippling.'
  }
];
