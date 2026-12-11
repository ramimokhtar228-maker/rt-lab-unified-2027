/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CatalogProfileTemplate,
  DfiMetadata,
  DfiMethodType,
  DfiReferenceLab,
  ResultFlag,
  TestParameter,
  TestProfile
} from '../types/lab';

export interface DfiReferenceTier {
  labelEn: string;
  labelAr: string;
  rangeText: string;
  min: number;
  max: number;
  fertilityPotentialEn: string;
  color: string;
  bgColor: string;
}

export interface DfiReferenceLabSpec {
  id: DfiReferenceLab;
  shortName: string;
  fullNameEn: string;
  nameAr: string;
  protocolCode: string;
  normalMax: number; // < 15 (or <= 15)
  moderateMax: number; // < 25 or < 30
  highThreshold: number; // >= 25 or >= 30
  hdsCutoff: number; // < 15
  referenceText: string;
  citation: string;
  tiers: DfiReferenceTier[];
}

export const DFI_REFERENCE_LABS: Record<DfiReferenceLab, DfiReferenceLabSpec> = {
  lifelabs: {
    id: 'lifelabs',
    shortName: 'LifeLabs',
    fullNameEn: 'LifeLabs Genetics & Andrology Reference Standard',
    nameAr: 'بروتوكول مختبرات LifeLabs المرجعي',
    protocolCode: 'LifeLabs Fertility / DFI Standard',
    normalMax: 15,
    moderateMax: 25,
    highThreshold: 30,
    hdsCutoff: 15,
    referenceText: '< 15% Optimal | 15 - 25% Moderate | > 25 - 30% Elevated | > 30% High Damage',
    citation: 'LifeLabs Reproductive & Andrology Reference Manual (SCD / SCSA Fertility Thresholds)',
    tiers: [
      {
        labelEn: 'Optimal / Normal DNA Integrity',
        labelAr: 'نسبة طبيعية مثالية (خصوبة عالية)',
        rangeText: '< 15%',
        min: 0,
        max: 14.99,
        fertilityPotentialEn: 'High Fertility Potential',
        color: '#059669',
        bgColor: '#ecfdf5'
      },
      {
        labelEn: 'Moderate / Borderline Fragmentation',
        labelAr: 'تكسير متوسط / حدي (خصوبة متوسطة)',
        rangeText: '15% – 25%',
        min: 15,
        max: 25,
        fertilityPotentialEn: 'Good to Fair Fertility Potential',
        color: '#d97706',
        bgColor: '#fffbeb'
      },
      {
        labelEn: 'Elevated DNA Fragmentation',
        labelAr: 'ارتفاع ملحوظ في تكسير الحمض النووي',
        rangeText: '> 25% – 30%',
        min: 25.01,
        max: 30,
        fertilityPotentialEn: 'Reduced Fertility Potential',
        color: '#ea580c',
        bgColor: '#fff7ed'
      },
      {
        labelEn: 'High / Severe DNA Damage',
        labelAr: 'تكسير مرتفع / شديد بالحمض النووي',
        rangeText: '> 30%',
        min: 30.01,
        max: 100,
        fertilityPotentialEn: 'Poor Prognosis (ART/ICSI Advised)',
        color: '#dc2626',
        bgColor: '#fef2f2'
      }
    ]
  },
  cleveland: {
    id: 'cleveland',
    shortName: 'Cleveland Clinic Lab',
    fullNameEn: 'Cleveland Clinic Laboratories — Andrology Center Protocol',
    nameAr: 'بروتوكول مختبرات كليفلاند كلينك (Cleveland Clinic Lab)',
    protocolCode: 'Cleveland Clinic Andrology / DFI Standard',
    normalMax: 15,
    moderateMax: 29.99,
    highThreshold: 30,
    hdsCutoff: 15,
    referenceText: '< 15% Normal (Low Damage) | 15 - 29% Moderate / Indeterminate | >= 30% Abnormal / High',
    citation: 'Cleveland Clinic Laboratories Andrology & Reproductive Tissue Guidelines (Agarwal et al.)',
    tiers: [
      {
        labelEn: 'Normal / Low Sperm DNA Damage',
        labelAr: 'سليم / تلف منخفض بالحمض النووي',
        rangeText: '< 15%',
        min: 0,
        max: 14.99,
        fertilityPotentialEn: 'Favorable Reproductive Outcome',
        color: '#059669',
        bgColor: '#ecfdf5'
      },
      {
        labelEn: 'Moderate / Gray Zone Fragmentation',
        labelAr: 'منطقة رمادية / تكسير متوسط',
        rangeText: '15% – 29%',
        min: 15,
        max: 29.99,
        fertilityPotentialEn: 'Intermediate (Assess ROS & Varicocele)',
        color: '#d97706',
        bgColor: '#fffbeb'
      },
      {
        labelEn: 'Abnormal / High DNA Fragmentation',
        labelAr: 'غير طبيعي / تكسير مرتفع للـ DNA',
        rangeText: '>= 30%',
        min: 30,
        max: 100,
        fertilityPotentialEn: 'Impaired Blastocyst & Pregnancy Risk',
        color: '#dc2626',
        bgColor: '#fef2f2'
      }
    ]
  },
  mayoclinic: {
    id: 'mayoclinic',
    shortName: 'Mayo Clinic Lab',
    fullNameEn: 'Mayo Clinic Laboratories — Sperm DNA Fragmentation Assay (SDFI)',
    nameAr: 'بروتوكول مختبرات مايو كلينك (Mayo Clinic Laboratories)',
    protocolCode: 'Mayo Clinic SDFI / SCSA® Reference',
    normalMax: 15,
    moderateMax: 24.99,
    highThreshold: 30,
    hdsCutoff: 15,
    referenceText: '<= 15% Excellent-Good | > 15 - < 25% Good-Fair | 25 - < 30% Fair-Poor | >= 30% Poor (Abnormal)',
    citation: 'Mayo Clinic Laboratories Test Catalog (SDFI — Sperm DNA Fragmentation Index & HDS)',
    tiers: [
      {
        labelEn: 'Excellent to Good Fertility Potential',
        labelAr: 'قدرة إخصاب ممتازة إلى جيدة (طبيعي)',
        rangeText: '<= 15%',
        min: 0,
        max: 15,
        fertilityPotentialEn: 'Excellent to Good Fertility Potential',
        color: '#059669',
        bgColor: '#ecfdf5'
      },
      {
        labelEn: 'Good to Fair Fertility Potential',
        labelAr: 'قدرة إخصاب جيدة إلى متوسطة',
        rangeText: '> 15% – < 25%',
        min: 15.01,
        max: 24.99,
        fertilityPotentialEn: 'Good to Fair Fertility Potential',
        color: '#d97706',
        bgColor: '#fffbeb'
      },
      {
        labelEn: 'Fair to Poor Fertility Potential',
        labelAr: 'قدرة إخصاب متوسطة إلى منخفضة',
        rangeText: '25% – < 30%',
        min: 25,
        max: 29.99,
        fertilityPotentialEn: 'Fair to Poor Fertility Potential',
        color: '#ea580c',
        bgColor: '#fff7ed'
      },
      {
        labelEn: 'Very Poor Fertility Potential (Abnormal)',
        labelAr: 'قدرة إخصاب ضعيفة جداً (غير طبيعي)',
        rangeText: '>= 30%',
        min: 30,
        max: 100,
        fertilityPotentialEn: 'Poor Fertility Potential (Abnormal)',
        color: '#dc2626',
        bgColor: '#fef2f2'
      }
    ]
  }
};

export interface DfiMethodSpec {
  id: DfiMethodType;
  labelEn: string;
  labelAr: string;
  techniqueDefault: string;
  principleEn: string;
  principleAr: string;
  cellsScoredDefault: number;
}

export const DFI_METHOD_PROTOCOLS: Record<DfiMethodType, DfiMethodSpec> = {
  manual: {
    id: 'manual',
    labelEn: 'Manual Assay (SCD / Halosperm Microscopy)',
    labelAr: 'الفحص المجهري اليدوي (SCD / Halosperm)',
    techniqueDefault: 'Manual Sperm Chromatin Dispersion (SCD / Halosperm® Microscopy)',
    principleEn:
      'Acid denaturation and controlled nuclear lysis followed by Diff-Quik / fluorescence microscopy of >= 300–500 spermatozoa. Intact DNA yields Large/Medium halos; fragmented DNA yields Small, Absent, or Degraded halos.',
    principleAr:
      'تحليل تشتت الكروماتين المجهري (SCD / Halosperm) عبر عد ٥٠٠ حيوان منوي: الهالات الكبيرة والمتوسطة تمثل حمضاً نووياً سليماً، بينما الهالات الصغيرة أو المنعدمة أو المتحللة تمثل تكسير الـ DNA.',
    cellsScoredDefault: 500
  },
  automated: {
    id: 'automated',
    labelEn: 'Automated Assay (SCSA® / Flow Cytometry)',
    labelAr: 'الفحص الآلي المتقدم (SCSA / Flow Cytometry)',
    techniqueDefault: 'Automated Flow Cytometry — Sperm Chromatin Structure Assay (SCSA®)',
    principleEn:
      'Multiparameter flow cytometric evaluation of 5,000–10,000 acridine orange-stained spermatozoa after low-pH DNA denaturation. Green fluorescence (FL1) reflects native dsDNA; Red fluorescence (FL3) quantifies denatured fragmented ssDNA (DFI%) and immature chromatin (HDS%).',
    principleAr:
      'قياس التدفق الخلوي الآلي (Flow Cytometry SCSA) لـ ٥٠٠٠–١٠٠٠٠ خلية منوية بصبغة Acridine Orange لقياس نسبة التكسير بدقة (DFI%) ونسبة عدم نضج الكروماتين (HDS%).',
    cellsScoredDefault: 5000
  }
};

export function isDfiProfile(profile?: { profileCode?: string; titleEn?: string; titleAr?: string } | null): boolean {
  if (!profile) return false;
  const code = (profile.profileCode || '').toUpperCase().trim();
  const en = (profile.titleEn || '').toLowerCase();
  const ar = (profile.titleAr || '').toLowerCase();

  return (
    code === 'DFI' ||
    code === 'DFI_MANUAL' ||
    code === 'DFI_AUTO' ||
    code === 'DFI_AUTOMATED' ||
    code === 'SDFI' ||
    code === 'SPERM_DNA' ||
    code === 'DNA_FRAGMENTATION' ||
    code === 'DNA_FRAGMENTATION_INDEX' ||
    en.includes('dna fragmentation') ||
    en.includes('fragmentation index') ||
    en.includes('halosperm') ||
    en.includes('scsa') ||
    /\bdfi\b/i.test(en) ||
    ar.includes('تكسير الحمض النووي') ||
    ar.includes('تفتت الحمض النووي') ||
    ar.includes('تجزؤ الحمض النووي')
  );
}

function parseParamNum(params: TestParameter[], matchers: string[]): number | null {
  for (const p of params) {
    const n = (p.name || '').toLowerCase();
    if (matchers.some(m => n.includes(m))) {
      const val = parseFloat(String(p.result || '').replace(/[^0-9.-]/g, ''));
      if (!isNaN(val)) return val;
    }
  }
  return null;
}

function parseParamText(params: TestParameter[], matchers: string[]): string {
  for (const p of params) {
    const n = (p.name || '').toLowerCase();
    if (matchers.some(m => n.includes(m))) {
      return String(p.result || '').trim();
    }
  }
  return '';
}

export function inferMethodType(profile?: Partial<TestProfile> | null): DfiMethodType {
  if (profile?.dfiMeta?.methodType) return profile.dfiMeta.methodType;
  const code = (profile?.profileCode || '').toUpperCase();
  if (code.includes('AUTO') || code === 'SDFI') return 'automated';
  if (code.includes('MANUAL')) return 'manual';

  const params = profile?.parameters || [];
  const methodText = parseParamText(params, ['method', 'assay platform', 'technique']);
  if (/flow|scsa|automated|cytometr/i.test(methodText)) return 'automated';
  if (/manual|scd|halosperm|microscop/i.test(methodText)) return 'manual';

  const hasAutoFields = params.some(p => /hds|stainability|fl1|fl3|moderate dfi|events analyzed/i.test(p.name || ''));
  if (hasAutoFields) return 'automated';

  return 'manual';
}

export function inferReferenceLab(profile?: Partial<TestProfile> | null): DfiReferenceLab {
  if (profile?.dfiMeta?.referenceLab) return profile.dfiMeta.referenceLab;
  const params = profile?.parameters || [];
  const labText = [
    parseParamText(params, ['reference lab', 'protocol', 'benchmark']),
    profile?.interpretation || '',
    profile?.comment || '',
    ...params.map(p => `${p.textReference || ''} ${p.method || ''}`)
  ].join(' ');

  if (/mayo/i.test(labText)) return 'mayoclinic';
  if (/cleveland|cliviland/i.test(labText)) return 'cleveland';
  return 'lifelabs';
}

export interface DfiEvaluation {
  methodType: DfiMethodType;
  methodSpec: DfiMethodSpec;
  referenceLab: DfiReferenceLab;
  labSpec: DfiReferenceLabSpec;
  assayTechnique: string;
  clinicalIndication: string;
  sampleSuitability: 'Suitable' | 'Borderline' | 'Suboptimal';
  spermConcentration: string;
  spermViability: string;
  totalMotility: string;
  customSlideImage?: string;
  dfiPercent: number | null;
  intactPercent: number | null;
  hdsPercent: number | null;
  totalAnalyzed: number | null;
  negativeCellsCount: number | null;
  positiveCellsCount: number | null;
  lowFragCategoryPct: number;
  modFragCategoryPct: number;
  highFragCategoryPct: number;
  largeHalo: number | null;
  mediumHalo: number | null;
  smallHalo: number | null;
  noHalo: number | null;
  degraded: number | null;
  moderateDfi: number | null;
  highDfi: number | null;
  sdDfi: number | null;
  abstinenceDays: string;
  tierStatus: 'normal' | 'moderate' | 'elevated' | 'high' | 'incomplete';
  tierLabelEn: string;
  tierLabelAr: string;
  fertilityPotentialEn: string;
  statusColor: string;
  badgeBg: string;
  hdsAbnormal: boolean;
  clinicalSummaryEn: string;
  clinicalSummaryAr: string;
  recommendations: string[];
}

export function extractDfiData(profile: Partial<TestProfile>): DfiEvaluation {
  const params = profile.parameters || [];
  const methodType = inferMethodType(profile);
  const methodSpec = DFI_METHOD_PROTOCOLS[methodType];
  const referenceLab = inferReferenceLab(profile);
  const labSpec = DFI_REFERENCE_LABS[referenceLab];

  const assayTechnique =
    profile.dfiMeta?.assayTechnique ||
    parseParamText(params, ['method', 'assay platform']) ||
    methodSpec.techniqueDefault;

  const clinicalIndication =
    profile.dfiMeta?.clinicalIndication?.trim() ||
    'To rule out sperm DNA fragmentation / Male infertility evaluation';

  const sampleSuitability: DfiEvaluation['sampleSuitability'] =
    profile.dfiMeta?.sampleSuitability || 'Suitable';

  const spermConcentration =
    profile.dfiMeta?.spermConcentration?.trim() ||
    parseParamText(params, ['concentration']) ||
    '';

  const spermViability =
    profile.dfiMeta?.spermViability?.trim() ||
    parseParamText(params, ['viability']) ||
    '';

  const totalMotility =
    profile.dfiMeta?.totalMotility?.trim() ||
    parseParamText(params, ['motility']) ||
    '';

  const customSlideImage = profile.dfiMeta?.customSlideImage;

  const abstinenceDays =
    profile.dfiMeta?.abstinenceDays ||
    parseParamText(params, ['abstinence']) ||
    '3 Days';

  const totalAnalyzed =
    profile.dfiMeta?.totalSpermAnalyzed ??
    parseParamNum(params, ['total spermatozoa', 'total events', 'sperm scored', 'events analyzed']) ??
    methodSpec.cellsScoredDefault;

  const largeHalo = profile.dfiMeta?.largeHaloPercent ?? parseParamNum(params, ['large halo']);
  const mediumHalo = profile.dfiMeta?.mediumHaloPercent ?? parseParamNum(params, ['medium halo']);
  const smallHalo = profile.dfiMeta?.smallHaloPercent ?? parseParamNum(params, ['small halo']);
  const noHalo = profile.dfiMeta?.noHaloPercent ?? parseParamNum(params, ['without halo', 'no halo', 'absent halo']);
  const degraded = profile.dfiMeta?.degradedPercent ?? parseParamNum(params, ['degraded', 'ghost']);

  const moderateDfi = profile.dfiMeta?.moderateDfiPercent ?? parseParamNum(params, ['moderate dfi']);
  const highDfi = profile.dfiMeta?.highDfiPercent ?? parseParamNum(params, ['high dfi population', 'high dfi']);
  const hdsPercent = profile.dfiMeta?.hdsPercent ?? parseParamNum(params, ['high dna stainability', 'hds']);
  const sdDfi = profile.dfiMeta?.sdDfi ?? parseParamNum(params, ['sd-dfi', 'standard deviation of dfi']);

  let dfiPercent = parseParamNum(params, ['dna fragmentation index', 'total dfi', 'dfi (%)', 'dfi %', 'dfi index']);
  if (dfiPercent === null) {
    // Fallback exact parameter name match
    const dfiParam = params.find(p => /\bdfi\b/i.test(p.name || '') && !/moderate|high|sd/i.test(p.name || ''));
    if (dfiParam) {
      const parsed = parseFloat(String(dfiParam.result || '').replace(/[^0-9.-]/g, ''));
      if (!isNaN(parsed)) dfiPercent = parsed;
    }
  }

  // Auto-derive DFI if component counts exist
  if (dfiPercent === null && methodType === 'manual') {
    const fragParts = [smallHalo, noHalo, degraded].filter((v): v is number => v !== null);
    if (fragParts.length > 0) {
      dfiPercent = Number(fragParts.reduce((a, b) => a + b, 0).toFixed(1));
    }
  } else if (dfiPercent === null && methodType === 'automated' && (moderateDfi !== null || highDfi !== null)) {
    dfiPercent = Number(((moderateDfi || 0) + (highDfi || 0)).toFixed(1));
  }

  let intactPercent = parseParamNum(params, ['intact dna', 'intact double-stranded', 'non-fragmented']);
  if (intactPercent === null && dfiPercent !== null) {
    intactPercent = Number(Math.max(0, 100 - dfiPercent).toFixed(1));
  }

  const hdsAbnormal = hdsPercent !== null && hdsPercent >= labSpec.hdsCutoff;

  let tierStatus: DfiEvaluation['tierStatus'] = 'incomplete';
  let tierLabelEn = 'Pending Quantitative Entry';
  let tierLabelAr = 'بانتظار إدخال قيمة التكسير (DFI%)';
  let fertilityPotentialEn = 'Incomplete Assay';
  let statusColor = '#64748b';
  let badgeBg = '#f8fafc';
  let clinicalSummaryEn = 'Please enter Sperm DNA Fragmentation Index (DFI %) or cell counts to generate reference-calibrated interpretation.';
  let clinicalSummaryAr = 'يرجى إدخال نسبة تكسير الحمض النووي (DFI%) أو عد الخلايا المجهري/الآلي لإصدار التقييم التشخيصي المرجعي.';
  let recommendations: string[] = [
    'Complete Semen Analysis (WHO 6th Edition)',
    'Hormonal Fertility Profile (FSH, LH, Total Testosterone, Estradiol, Prolactin)'
  ];

  if (dfiPercent !== null) {
    const isMayoInclusive = referenceLab === 'mayoclinic' ? dfiPercent <= 15 : dfiPercent < 15;
    if (isMayoInclusive) {
      tierStatus = 'normal';
      tierLabelEn = labSpec.tiers[0].labelEn;
      tierLabelAr = labSpec.tiers[0].labelAr;
      fertilityPotentialEn = labSpec.tiers[0].fertilityPotentialEn;
      statusColor = '#059669';
      badgeBg = '#ecfdf5';
      clinicalSummaryEn = `DNA Fragmentation Index (DFI = ${dfiPercent.toFixed(1)}%) falls within the optimal/normal reference threshold (${labSpec.tiers[0].rangeText}) per ${labSpec.shortName} criteria, indicating intact sperm chromatin packaging and high fertility potential${hdsAbnormal ? ` (Note: Elevated HDS ${hdsPercent}% indicates mild chromatin immaturity)` : ''}.`;
      clinicalSummaryAr = `نسبة تكسير الحمض النووي للحيوانات المنوية (${dfiPercent.toFixed(1)}%) تقع ضمن المعدل الطبيعي المثالي (${labSpec.tiers[0].rangeText}) طبقاً لبروتوكول ${labSpec.shortName}، مما يعكس سلامة المادة الوراثية للحيوان المنوي وكفاءة إخصاب مرتفعة.`;
      recommendations = [
        'Routine Andrology & WHO 6th Semen Correlation',
        'Maintain healthy antioxidant-rich lifestyle'
      ];
    } else if (dfiPercent <= (referenceLab === 'cleveland' ? 29.99 : 25)) {
      tierStatus = 'moderate';
      tierLabelEn = labSpec.tiers[1].labelEn;
      tierLabelAr = labSpec.tiers[1].labelAr;
      fertilityPotentialEn = labSpec.tiers[1].fertilityPotentialEn;
      statusColor = '#d97706';
      badgeBg = '#fffbeb';
      clinicalSummaryEn = `DNA Fragmentation Index (DFI = ${dfiPercent.toFixed(1)}%) demonstrates moderate/borderline sperm DNA damage (${labSpec.tiers[1].rangeText}) per ${labSpec.shortName} protocol. Associated with oxidative stress, subclinical varicocele, smoking, or heat exposure. Antioxidant therapy and targeted lifestyle correction may reduce DFI prior to conception or ART.`;
      clinicalSummaryAr = `نسبة تكسير الحمض النووي (${dfiPercent.toFixed(1)}%) تشير إلى تكسير متوسط/حدي (${labSpec.tiers[1].rangeText}) طبقاً لبروتوكول ${labSpec.shortName}. غالباً ما يرتبط بالإجهاد التأكسدي أو دوالي الخصية أو التدخين؛ يُنصح بمضادات الأكسدة وتقييم الذكورة قبل الإخصاب.`;
      recommendations = [
        'Scrotal Color Doppler Ultrasound (Varicocele Screening)',
        'Semen Culture & Sensitivity + Leukocytospermia Screen',
        'Hormonal Fertility Profile (FSH, LH, Total Testosterone, Estradiol)',
        'Repeat DFI after 8–12 weeks of antioxidant & lifestyle protocol'
      ];
    } else if (dfiPercent < 30 && referenceLab !== 'cleveland') {
      tierStatus = 'elevated';
      tierLabelEn = labSpec.tiers[2]?.labelEn || 'Elevated DNA Fragmentation';
      tierLabelAr = labSpec.tiers[2]?.labelAr || 'ارتفاع ملحوظ في تكسير الحمض النووي';
      fertilityPotentialEn = labSpec.tiers[2]?.fertilityPotentialEn || 'Reduced Fertility Potential';
      statusColor = '#ea580c';
      badgeBg = '#fff7ed';
      clinicalSummaryEn = `DNA Fragmentation Index (DFI = ${dfiPercent.toFixed(1)}%) is elevated (${labSpec.tiers[2]?.rangeText || '25–30%'}) per ${labSpec.shortName} standards, reflecting reduced natural & IUI fertility potential. Urological/Andrology evaluation for varicocele, genital tract infection, and oxidative stress is recommended; advanced sperm selection (PICSI / MACS / Microfluidic sorting) may benefit ART outcomes.`;
      clinicalSummaryAr = `ارتفاع ملحوظ في نسبة تكسير الحمض النووي (${dfiPercent.toFixed(1)}%) طبقاً لمعايير ${labSpec.shortName}، مما قد يقلل فرص الحمل الطبيعي أو التلقيح الصناعي البسيط. يُوصى بفحص دوالي الخصية وعلاج الإجهاد التأكسدي واستخدام تقنيات فرز الحيوانات المنوية بالحقن المجهري.`;
      recommendations = [
        'Andrology Consultation & Scrotal Doppler Ultrasound',
        'Seminal Oxidative Stress / ROS & Semen Culture',
        'Hormonal Profile (FSH, LH, Testosterone, Prolactin, TSH)',
        'Advanced Sperm Selection (MACS / PICSI / ZyMot Microfluidic) for ICSI'
      ];
    } else {
      tierStatus = 'high';
      const highTier = labSpec.tiers[labSpec.tiers.length - 1];
      tierLabelEn = highTier.labelEn;
      tierLabelAr = highTier.labelAr;
      fertilityPotentialEn = highTier.fertilityPotentialEn;
      statusColor = '#dc2626';
      badgeBg = '#fef2f2';
      clinicalSummaryEn = `DNA Fragmentation Index (DFI = ${dfiPercent.toFixed(1)}%) is markedly elevated (${highTier.rangeText}) per ${labSpec.shortName} reference criteria, indicating severe sperm chromatin fragmentation. Clinically associated with reduced natural conception, poor IUI success, impaired blastocyst development, and elevated risk of recurrent pregnancy loss. Comprehensive andrology workup and consideration of ICSI with physiological/microfluidic sperm selection or testicular sperm (TESE) if refractory are advised.`;
      clinicalSummaryAr = `ارتفاع شديد في نسبة تكسير الحمض النووي (${dfiPercent.toFixed(1)}%) طبقاً لمعايير ${labSpec.shortName}، ويرتبط إكلينيكياً بانخفاض فرص الإخصاب الطبيعي وتأخر تطور الأجنة وزيادة احتمالية الإجهاض المتكرر. يُوصى بتدخل طبي متخصص في أمراض الذكورة والنظر في تقنيات الحقن المجهري المتقدمة.`;
      recommendations = [
        'Urgent Andrology / Male Infertility Specialist Referral',
        'Scrotal Doppler Ultrasound (Varicocele Evaluation)',
        'Semen Culture & Sensitivity + Chlamydia/Mycoplasma PCR',
        'Full Male Fertility Hormones (FSH, LH, Total/Free Testosterone, E2, PRL)',
        'Consider Microfluidic Sperm Sorting / MACS / Testicular Sperm (TESE) in ART'
      ];
    }
  }

  const totalCells = totalAnalyzed && totalAnalyzed > 0 ? totalAnalyzed : methodSpec.cellsScoredDefault;
  const positiveCellsCount =
    dfiPercent !== null ? Math.round((Math.min(100, Math.max(0, dfiPercent)) / 100) * totalCells) : null;
  const negativeCellsCount =
    positiveCellsCount !== null ? Math.max(0, totalCells - positiveCellsCount) : null;

  // Derive 3-category chromatin breakdown (Low/Intact | Medium/Moderate | High/Severe) for Exact-style stacked bar
  let lowFragCategoryPct = 85;
  let modFragCategoryPct = 10;
  let highFragCategoryPct = 5;

  if (dfiPercent !== null) {
    const clampedDfi = Math.min(100, Math.max(0, dfiPercent));
    if (methodType === 'manual' && (smallHalo !== null || noHalo !== null || degraded !== null)) {
      const modPart = Math.max(0, smallHalo ?? clampedDfi * 0.58);
      const highPart = Math.max(0, (noHalo ?? 0) + (degraded ?? 0));
      const sumFrag = modPart + highPart;
      if (sumFrag > 0) {
        modFragCategoryPct = Math.round((modPart / sumFrag) * clampedDfi);
        highFragCategoryPct = Math.max(0, Math.round(clampedDfi - modFragCategoryPct));
      } else {
        modFragCategoryPct = Math.round(clampedDfi * 0.6);
        highFragCategoryPct = Math.round(clampedDfi - modFragCategoryPct);
      }
      lowFragCategoryPct = Math.max(0, 100 - modFragCategoryPct - highFragCategoryPct);
    } else if (methodType === 'automated' && (moderateDfi !== null || highDfi !== null)) {
      const mVal = Math.max(0, moderateDfi ?? 0);
      const hVal = Math.max(0, highDfi ?? 0);
      const sumFrag = mVal + hVal;
      if (sumFrag > 0) {
        modFragCategoryPct = Math.round((mVal / sumFrag) * clampedDfi);
        highFragCategoryPct = Math.max(0, Math.round(clampedDfi - modFragCategoryPct));
      } else {
        modFragCategoryPct = Math.round(clampedDfi * 0.55);
        highFragCategoryPct = Math.round(clampedDfi - modFragCategoryPct);
      }
      lowFragCategoryPct = Math.max(0, 100 - modFragCategoryPct - highFragCategoryPct);
    } else {
      const ratioHigh = clampedDfi >= 30 ? 0.48 : clampedDfi >= 15 ? 0.36 : 0.25;
      highFragCategoryPct = Math.round(clampedDfi * ratioHigh);
      modFragCategoryPct = Math.max(0, Math.round(clampedDfi - highFragCategoryPct));
      lowFragCategoryPct = Math.max(0, 100 - modFragCategoryPct - highFragCategoryPct);
    }
  }

  return {
    methodType,
    methodSpec,
    referenceLab,
    labSpec,
    assayTechnique,
    clinicalIndication,
    sampleSuitability,
    spermConcentration,
    spermViability,
    totalMotility,
    customSlideImage,
    dfiPercent,
    intactPercent,
    hdsPercent,
    totalAnalyzed,
    negativeCellsCount,
    positiveCellsCount,
    lowFragCategoryPct,
    modFragCategoryPct,
    highFragCategoryPct,
    largeHalo,
    mediumHalo,
    smallHalo,
    noHalo,
    degraded,
    moderateDfi,
    highDfi,
    sdDfi,
    abstinenceDays,
    tierStatus,
    tierLabelEn,
    tierLabelAr,
    fertilityPotentialEn,
    statusColor,
    badgeBg,
    hdsAbnormal,
    clinicalSummaryEn,
    clinicalSummaryAr,
    recommendations
  };
}

/**
 * Generates DFI parameters dynamically according to Method (Manual vs Automated) and Reference Lab.
 */
export function buildDfiParameters(
  methodType: DfiMethodType,
  referenceLab: DfiReferenceLab,
  existingParams?: TestParameter[]
): Omit<TestParameter, 'id'>[] {
  const lab = DFI_REFERENCE_LABS[referenceLab];
  const methodSpec = DFI_METHOD_PROTOCOLS[methodType];

  const findExisting = (matcher: string): string => {
    if (!existingParams) return '';
    const found = existingParams.find(p => (p.name || '').toLowerCase().includes(matcher.toLowerCase()));
    return found ? found.result : '';
  };

  const dfiExisting = findExisting('dna fragmentation index');
  const intactExisting = findExisting('intact');
  const abstExisting = findExisting('abstinence') || '3 Days';

  const makeFlag = (res: string, min?: number, max?: number, textRef?: string): ResultFlag => {
    if (!res) return 'NORMAL';
    const num = parseFloat(res);
    if (isNaN(num)) return 'NORMAL';
    if (max !== undefined && num > max) return num >= lab.highThreshold ? 'PANIC_HIGH' : 'HIGH';
    if (min !== undefined && num < min) return 'LOW';
    if (textRef && /<\s*15/i.test(textRef) && num >= 15) {
      return num >= lab.highThreshold ? 'PANIC_HIGH' : 'HIGH';
    }
    return 'NORMAL';
  };

  if (methodType === 'manual') {
    return [
      {
        name: 'Assay Methodology / Platform',
        unit: 'Protocol',
        textReference: 'Manual SCD / Halosperm® Microscopy',
        method: 'Bright-Field / Fluorescence Microscopy (400x-1000x)',
        result: methodSpec.techniqueDefault,
        flag: 'NORMAL',
        notes: 'Manual Sperm Chromatin Dispersion (SCD)'
      },
      {
        name: 'Reference Laboratory Standard',
        unit: 'Guideline',
        textReference: lab.shortName,
        method: lab.protocolCode,
        result: `${lab.fullNameEn}`,
        flag: 'NORMAL',
        notes: lab.citation
      },
      {
        name: 'Abstinence Period',
        unit: 'Days',
        minNormal: 2,
        maxNormal: 5,
        textReference: '2 - 5 Days (WHO Recommended)',
        result: abstExisting,
        flag: 'NORMAL'
      },
      {
        name: 'Total Spermatozoa Scored',
        unit: 'Cells',
        minNormal: 300,
        maxNormal: 1000,
        textReference: '>= 300 - 500 Spermatozoa',
        result: findExisting('total spermatozoa') || '500',
        flag: 'NORMAL'
      },
      {
        name: 'Large Halo Spermatozoa (Intact DNA)',
        unit: '%',
        textReference: 'Non-Fragmented Chromatin',
        result: findExisting('large halo'),
        flag: 'NORMAL'
      },
      {
        name: 'Medium Halo Spermatozoa (Intact DNA)',
        unit: '%',
        textReference: 'Non-Fragmented Chromatin',
        result: findExisting('medium halo'),
        flag: 'NORMAL'
      },
      {
        name: 'Small Halo Spermatozoa (Fragmented DNA)',
        unit: '%',
        textReference: 'Fragmented DNA Component',
        result: findExisting('small halo'),
        flag: 'NORMAL'
      },
      {
        name: 'Without Halo Spermatozoa (Fragmented DNA)',
        unit: '%',
        textReference: 'Fragmented DNA Component',
        result: findExisting('without halo'),
        flag: 'NORMAL'
      },
      {
        name: 'Degraded / Ghost Spermatozoa',
        unit: '%',
        textReference: 'Severely Fragmented DNA',
        result: findExisting('degraded'),
        flag: 'NORMAL'
      },
      {
        name: 'Intact Sperm DNA (Non-Fragmented)',
        unit: '%',
        minNormal: 75,
        maxNormal: 100,
        textReference: '>= 85% Optimal | 71 - 85% Moderate | <= 70% Reduced',
        result: intactExisting,
        flag: makeFlag(intactExisting, 75, 100)
      },
      {
        name: 'DNA Fragmentation Index (DFI)',
        unit: '%',
        minNormal: 0,
        maxNormal: 14.9,
        panicHigh: lab.highThreshold,
        textReference: lab.referenceText,
        method: `Manual SCD (${lab.shortName} Cutoffs)`,
        result: dfiExisting,
        flag: makeFlag(dfiExisting, 0, 14.9, lab.referenceText),
        notes: 'DFI% = Small Halo% + Without Halo% + Degraded%'
      }
    ];
  }

  // Automated SCSA / Flow Cytometry
  return [
    {
      name: 'Assay Methodology / Platform',
      unit: 'Protocol',
      textReference: 'Automated SCSA® / Flow Cytometry',
      method: 'Acridine Orange Multiparameter Flow Cytometry',
      result: methodSpec.techniqueDefault,
      flag: 'NORMAL',
      notes: 'Automated Flow Cytometric DNA Integrity Analysis'
    },
    {
      name: 'Reference Laboratory Standard',
      unit: 'Guideline',
      textReference: lab.shortName,
      method: lab.protocolCode,
      result: `${lab.fullNameEn}`,
      flag: 'NORMAL',
      notes: lab.citation
    },
    {
      name: 'Abstinence Period',
      unit: 'Days',
      minNormal: 2,
      maxNormal: 5,
      textReference: '2 - 5 Days (WHO Recommended)',
      result: abstExisting,
      flag: 'NORMAL'
    },
    {
      name: 'Total Events Analyzed (Flow Cytometry)',
      unit: 'Events',
      minNormal: 5000,
      maxNormal: 20000,
      textReference: '>= 5,000 - 10,000 Sperm Events',
      result: findExisting('total events') || '5000',
      flag: 'NORMAL'
    },
    {
      name: 'Intact Double-Stranded DNA (Green FL1)',
      unit: '%',
      minNormal: 75,
      maxNormal: 100,
      textReference: '>= 85% Optimal | 71 - 85% Moderate | <= 70% Reduced',
      result: intactExisting,
      flag: makeFlag(intactExisting, 75, 100)
    },
    {
      name: 'Moderate DFI Population',
      unit: '%',
      textReference: 'Moderate Single-Stranded DNA Shift',
      result: findExisting('moderate dfi'),
      flag: 'NORMAL'
    },
    {
      name: 'High DFI Population',
      unit: '%',
      textReference: 'High Single-Stranded DNA Shift',
      result: findExisting('high dfi population'),
      flag: 'NORMAL'
    },
    {
      name: 'DNA Fragmentation Index (DFI)',
      unit: '%',
      minNormal: 0,
      maxNormal: 15,
      panicHigh: lab.highThreshold,
      textReference: lab.referenceText,
      method: `Automated Flow Cytometry (${lab.shortName} Cutoffs)`,
      result: dfiExisting,
      flag: makeFlag(dfiExisting, 0, 15, lab.referenceText),
      notes: 'Total DFI% = Moderate DFI% + High DFI%'
    },
    {
      name: 'High DNA Stainability (HDS - Immature Chromatin)',
      unit: '%',
      minNormal: 0,
      maxNormal: 14.9,
      textReference: `< ${lab.hdsCutoff}% Normal Chromatin Condensation | >= ${lab.hdsCutoff}% Immature Chromatin`,
      method: 'SCSA® Green Hyper-Fluorescence (FL1)',
      result: findExisting('high dna stainability'),
      flag: makeFlag(findExisting('high dna stainability'), 0, 14.9)
    },
    {
      name: 'Standard Deviation of DFI (SD-DFI)',
      unit: 'Units',
      minNormal: 0,
      maxNormal: 200,
      textReference: '< 200 (Chromatin Dispersion Width)',
      result: findExisting('sd-dfi'),
      flag: makeFlag(findExisting('sd-dfi'), 0, 200)
    }
  ];
}

/**
 * Generates High-Definition Standalone SVG Visualization for DFI:
 * 1) Reference-Lab Calibrated Risk Spectrum (LifeLabs / Cleveland Clinic / Mayo Clinic)
 * 2) Sperm DNA Fragmentation Distribution Histogram + "Typical Fertile Male" Golden Curve
 * 3) % DNA Fragmentation Category 100% Stacked Bar Comparison (Your Result vs Typical Fertile Male)
 */
export function generateDfiSvgChart(evalData: DfiEvaluation, width = 680, height = 266): string {
  const dfi = evalData.dfiPercent;
  const effectiveDfi = dfi ?? 14;

  // 1. Top Clinical Risk Spectrum geometry (y: 36..72)
  const barX = 28;
  const barW = width - 56;
  const barY = 44;
  const barH = 15;
  const maxScale = 50;
  const pctToX = (val: number) => barX + (Math.min(Math.max(val, 0), maxScale) / maxScale) * barW;

  const x15 = pctToX(15);
  const x25 = pctToX(evalData.referenceLab === 'cleveland' ? 30 : 25);
  const x30 = pctToX(30);
  const xEnd = barX + barW;
  const pinX = dfi !== null ? pctToX(dfi) : null;
  const pinColor = evalData.statusColor;

  // 2. Bottom Left: DNA Fragmentation Distribution Histogram (0..100% extent across 15 bins)
  const histX = 48;
  const histY = 104;
  const histW = 366;
  const histH = 114;
  const numBins = 15; // bins ~0..90% extent
  const binW = histW / numBins;

  // Gaussian-like patient distribution centered according to patient's DFI%
  const patientMean = Math.min(72, Math.max(12, effectiveDfi + 6));
  const patientSigma = effectiveDfi >= 30 ? 15.5 : effectiveDfi >= 15 ? 13.5 : 11.5;

  const gaussian = (x: number, mean: number, sigma: number) =>
    Math.exp(-0.5 * Math.pow((x - mean) / sigma, 2));

  const rawBins: number[] = [];
  for (let i = 0; i < numBins; i++) {
    const centerPct = i * 6 + 3; // 3%, 9%, ..., 87%
    const skewBoost = centerPct > 35 && effectiveDfi > 24 ? 1.15 : 1.0;
    rawBins.push(gaussian(centerPct, patientMean, patientSigma) * skewBoost);
  }
  const sumRaw = rawBins.reduce((s, v) => s + v, 0) || 1;
  const binPercentages = rawBins.map(v => (v / sumRaw) * 100);
  const maxYAxis = 40;

  const histogramBarsSvg = binPercentages
    .map((pct, i) => {
      const centerPct = i * 6 + 3;
      const clampedPct = Math.min(maxYAxis, pct);
      const h = (clampedPct / maxYAxis) * histH;
      const bx = histX + i * binW + 1.2;
      const by = histY + histH - h;
      const bw = Math.max(4, binW - 2.4);
      // Low (<24% extent): light cyan #63b3d6 | Medium (24-42%): #2b6cb0 | High (>42%): #0b3954
      const fill = centerPct < 24 ? '#63b3d6' : centerPct < 42 ? '#2b6cb0' : '#0b3954';
      return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" stroke="#0f172a" stroke-width="0.35" opacity="0.94" />`;
    })
    .join('');

  // Golden "Typical Fertile Male" reference bell curve (mean ~ 18%, sigma ~ 12.5%)
  const fertilePoints: string[] = [];
  const rawFertile: number[] = [];
  for (let i = 0; i <= 30; i++) {
    const xPct = i * 3; // 0..90
    rawFertile.push(gaussian(xPct, 18, 12.5));
  }
  const fertileSum = rawFertile.reduce((s, v) => s + v, 0) || 1;
  for (let i = 0; i <= 30; i++) {
    const xPct = i * 3;
    const pctVal = Math.min(maxYAxis, (rawFertile[i] / fertileSum) * 200);
    const px = histX + (xPct / 90) * histW;
    const py = histY + histH - (pctVal / maxYAxis) * histH;
    fertilePoints.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }

  // 3. Bottom Right: % DNA Fragmentation Category Stacked Bars (Your Result vs Typical Fertile Male)
  const stackX = 468;
  const stackY = 104;
  const stackH = 114;
  const colW = 54;
  const patBarX = stackX + 22;
  const refBarX = stackX + 114;

  const patLowH = (evalData.lowFragCategoryPct / 100) * stackH;
  const patModH = (evalData.modFragCategoryPct / 100) * stackH;
  const patHighH = Math.max(0, stackH - patLowH - patModH);

  const refLowH = 0.75 * stackH;
  const refModH = 0.20 * stackH;
  const refHighH = 0.05 * stackH;

  const methodBadge = evalData.methodType === 'manual' ? 'MANUAL SCD / MICROSCOPY' : 'AUTOMATED SCSA / FLOW';

  return `
  <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: auto; display: block; overflow: visible; font-family: 'Cairo', 'Inter', sans-serif;" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="${width}" height="${height}" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1" />

    <!-- Top Banner -->
    <rect x="0" y="0" width="${width}" height="24" rx="8" fill="#0f172a" />
    <rect x="0" y="16" width="${width}" height="8" fill="#0f172a" />
    <text x="14" y="15.5" font-size="9.5" font-weight="800" fill="#ffffff">
      SPERM DNA FRAGMENTATION SPECTRUM &amp; POPULATION BREAKDOWN (${evalData.labSpec.shortName.toUpperCase()})
    </text>
    <rect x="${width - 172}" y="4" width="160" height="16" rx="3.5" fill="#881337" />
    <text x="${width - 92}" y="14.5" text-anchor="middle" font-size="7.5" font-weight="800" fill="#ffffff" font-family="'JetBrains Mono', monospace">
      ${methodBadge}
    </text>

    <!-- Spectrum Risk Bar -->
    <rect x="${barX}" y="${barY}" width="${x15 - barX}" height="${barH}" rx="3" fill="#10b981" />
    ${evalData.referenceLab === 'cleveland' ? `
      <rect x="${x15}" y="${barY}" width="${x30 - x15}" height="${barH}" fill="#f59e0b" />
      <rect x="${x30}" y="${barY}" width="${xEnd - x30}" height="${barH}" rx="3" fill="#dc2626" />
    ` : `
      <rect x="${x15}" y="${barY}" width="${x25 - x15}" height="${barH}" fill="#f59e0b" />
      <rect x="${x25}" y="${barY}" width="${x30 - x25}" height="${barH}" fill="#f97316" />
      <rect x="${x30}" y="${barY}" width="${xEnd - x30}" height="${barH}" rx="3" fill="#dc2626" />
    `}

    <text x="${(barX + x15) / 2}" y="${barY + 10.5}" text-anchor="middle" font-size="7.5" font-weight="800" fill="#ffffff">Optimal (&lt;15%)</text>
    ${evalData.referenceLab === 'cleveland' ? `
      <text x="${(x15 + x30) / 2}" y="${barY + 10.5}" text-anchor="middle" font-size="7.5" font-weight="800" fill="#ffffff">Borderline (15–29%)</text>
    ` : `
      <text x="${(x15 + x25) / 2}" y="${barY + 10.5}" text-anchor="middle" font-size="7.2" font-weight="800" fill="#ffffff">Moderate (15–25%)</text>
      <text x="${(x25 + x30) / 2}" y="${barY + 10.5}" text-anchor="middle" font-size="6.8" font-weight="800" fill="#ffffff">25–30%</text>
    `}
    <text x="${(x30 + xEnd) / 2}" y="${barY + 10.5}" text-anchor="middle" font-size="7.5" font-weight="800" fill="#ffffff">High / Outside Fertile Range (&gt;=30%)</text>

    <!-- Spectrum Ticks -->
    <text x="${barX}" y="${barY + 26}" text-anchor="middle" font-size="7.5" font-family="'JetBrains Mono', monospace" fill="#475569">0%</text>
    <text x="${x15}" y="${barY + 26}" text-anchor="middle" font-size="7.5" font-weight="700" font-family="'JetBrains Mono', monospace" fill="#0f172a">15%</text>
    ${evalData.referenceLab !== 'cleveland' ? `<text x="${x25}" y="${barY + 26}" text-anchor="middle" font-size="7.5" font-weight="700" font-family="'JetBrains Mono', monospace" fill="#0f172a">25%</text>` : ''}
    <text x="${x30}" y="${barY + 26}" text-anchor="middle" font-size="7.5" font-weight="800" font-family="'JetBrains Mono', monospace" fill="#991b1b">30%</text>
    <text x="${xEnd}" y="${barY + 26}" text-anchor="end" font-size="7.5" font-family="'JetBrains Mono', monospace" fill="#475569">50%+</text>

    ${pinX !== null ? `
      <g>
        <line x1="${pinX}" y1="${barY - 5}" x2="${pinX}" y2="${barY + barH + 1}" stroke="#0f172a" stroke-width="2" />
        <rect x="${Math.min(Math.max(pinX - 24, barX), xEnd - 48)}" y="${barY - 17}" width="48" height="14" rx="3" fill="${pinColor}" />
        <text x="${Math.min(Math.max(pinX, barX + 24), xEnd - 24)}" y="${barY - 7.5}" text-anchor="middle" font-size="8.2" font-weight="800" font-family="'JetBrains Mono', monospace" fill="#ffffff">${dfi!.toFixed(1)}%</text>
      </g>
    ` : ''}

    <!-- Divider -->
    <line x1="14" y1="78" x2="${width - 14}" y2="78" stroke="#e2e8f0" stroke-width="1" />

    <!-- Left Panel Header: DNA Fragmentation Distribution -->
    <text x="${histX + histW / 2}" y="94" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">
      Patient DNA Fragmentation Distribution vs. Typical Fertile Male
    </text>

    <!-- Histogram Y-axis Gridlines -->
    ${[0, 10, 20, 30, 40].map(val => {
      const gy = histY + histH - (val / maxYAxis) * histH;
      return `
        <line x1="${histX}" y1="${gy.toFixed(1)}" x2="${histX + histW}" y2="${gy.toFixed(1)}" stroke="#e2e8f0" stroke-width="0.8" />
        <text x="${histX - 5}" y="${(gy + 3).toFixed(1)}" text-anchor="end" font-size="7.2" fill="#64748b" font-family="'JetBrains Mono', monospace">${val}</text>
      `;
    }).join('')}
    <text x="15" y="${histY + histH / 2}" transform="rotate(-90 15 ${histY + histH / 2})" text-anchor="middle" font-size="7.5" font-weight="700" fill="#475569">
      Sperm Sample Affected (%)
    </text>

    <!-- Histogram Bars & Fertile Male Bell Curve -->
    ${histogramBarsSvg}
    <polyline fill="none" stroke="#d97706" stroke-width="2" points="${fertilePoints.join(' ')}" />

    <!-- Typical Fertile Male Curve Callout Box -->
    <rect x="${histX + histW - 108}" y="${histY + 3}" width="104" height="16" rx="3" fill="#fffbeb" stroke="#fcd34d" stroke-width="0.8" />
    <line x1="${histX + histW - 102}" y1="${histY + 11}" x2="${histX + histW - 88}" y2="${histY + 11}" stroke="#d97706" stroke-width="2" />
    <text x="${histX + histW - 84}" y="${histY + 13.5}" font-size="7" font-weight="700" fill="#92400e">Typical Fertile Male</text>

    <!-- Histogram X-axis -->
    <line x1="${histX}" y1="${histY + histH}" x2="${histX + histW}" y2="${histY + histH}" stroke="#64748b" stroke-width="1" />
    ${[0, 20, 40, 60, 80, 100].map(v => {
      const tx = histX + (v / 100) * histW;
      return `<text x="${tx.toFixed(1)}" y="${histY + histH + 11}" text-anchor="middle" font-size="7.2" font-family="'JetBrains Mono', monospace" fill="#475569">${v}</text>`;
    }).join('')}
    <text x="${histX + histW / 2}" y="${histY + histH + 22}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#475569">
      Sperm DNA Fragmentation Extent (%)
    </text>

    <!-- Right Panel Header: % DNA Fragmentation Category -->
    <text x="${stackX + 95}" y="94" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">
      % DNA Fragmentation Category
    </text>

    ${[0, 25, 50, 75, 100].map(val => {
      const sy = stackY + stackH - (val / 100) * stackH;
      return `
        <line x1="${stackX}" y1="${sy.toFixed(1)}" x2="${stackX + 190}" y2="${sy.toFixed(1)}" stroke="#e2e8f0" stroke-width="0.8" />
        <text x="${stackX - 4}" y="${(sy + 3).toFixed(1)}" text-anchor="end" font-size="7" font-family="'JetBrains Mono', monospace" fill="#64748b">${val}</text>
      `;
    }).join('')}

    <!-- Patient Stacked Column -->
    <rect x="${patBarX}" y="${(stackY + patHighH + patModH).toFixed(1)}" width="${colW}" height="${patLowH.toFixed(1)}" fill="#63b3d6" stroke="#0f172a" stroke-width="0.5" />
    <rect x="${patBarX}" y="${(stackY + patHighH).toFixed(1)}" width="${colW}" height="${patModH.toFixed(1)}" fill="#2b6cb0" stroke="#0f172a" stroke-width="0.5" />
    <rect x="${patBarX}" y="${stackY}" width="${colW}" height="${patHighH.toFixed(1)}" fill="#0b3954" stroke="#0f172a" stroke-width="0.5" />

    ${patLowH > 13 ? `<rect x="${patBarX + 12}" y="${(stackY + patHighH + patModH + patLowH / 2 - 7).toFixed(1)}" width="30" height="13" rx="2" fill="#ffffff" opacity="0.9" /><text x="${patBarX + 27}" y="${(stackY + patHighH + patModH + patLowH / 2 + 2.5).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="800" fill="#0f172a">${dfi !== null ? `${evalData.lowFragCategoryPct}%` : '—'}</text>` : ''}
    ${patModH > 13 ? `<rect x="${patBarX + 12}" y="${(stackY + patHighH + patModH / 2 - 7).toFixed(1)}" width="30" height="13" rx="2" fill="#ffffff" opacity="0.9" /><text x="${patBarX + 27}" y="${(stackY + patHighH + patModH / 2 + 2.5).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="800" fill="#0f172a">${dfi !== null ? `${evalData.modFragCategoryPct}%` : '—'}</text>` : ''}
    ${patHighH > 13 ? `<rect x="${patBarX + 12}" y="${(stackY + patHighH / 2 - 7).toFixed(1)}" width="30" height="13" rx="2" fill="#ffffff" opacity="0.9" /><text x="${patBarX + 27}" y="${(stackY + patHighH / 2 + 2.5).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="800" fill="#0f172a">${dfi !== null ? `${evalData.highFragCategoryPct}%` : '—'}</text>` : ''}

    <!-- Typical Fertile Male Stacked Column -->
    <rect x="${refBarX}" y="${(stackY + refHighH + refModH).toFixed(1)}" width="${colW}" height="${refLowH.toFixed(1)}" fill="#63b3d6" stroke="#0f172a" stroke-width="0.5" />
    <rect x="${refBarX}" y="${(stackY + refHighH).toFixed(1)}" width="${colW}" height="${refModH.toFixed(1)}" fill="#2b6cb0" stroke="#0f172a" stroke-width="0.5" />
    <rect x="${refBarX}" y="${stackY}" width="${colW}" height="${refHighH.toFixed(1)}" fill="#0b3954" stroke="#0f172a" stroke-width="0.5" />

    <rect x="${refBarX + 12}" y="${(stackY + refHighH + refModH + refLowH / 2 - 7).toFixed(1)}" width="30" height="13" rx="2" fill="#ffffff" opacity="0.9" />
    <text x="${refBarX + 27}" y="${(stackY + refHighH + refModH + refLowH / 2 + 2.5).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="800" fill="#0f172a">75%</text>
    <rect x="${refBarX + 12}" y="${(stackY + refHighH + refModH / 2 - 7).toFixed(1)}" width="30" height="13" rx="2" fill="#ffffff" opacity="0.9" />
    <text x="${refBarX + 27}" y="${(stackY + refHighH + refModH / 2 + 2.5).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="800" fill="#0f172a">20%</text>

    <!-- X Labels for Stacked Bars -->
    <text x="${patBarX + colW / 2}" y="${stackY + stackH + 12}" text-anchor="middle" font-size="7.8" font-weight="800" fill="#0f172a">Your Result</text>
    <text x="${refBarX + colW / 2}" y="${stackY + stackH + 12}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#475569">Typical Fertile</text>
    <text x="${refBarX + colW / 2}" y="${stackY + stackH + 21}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#475569">Male</text>

    <!-- Bottom Shared Legend -->
    <text x="${width / 2 - 145}" y="${height - 10}" font-size="7.8" font-weight="800" fill="#334155">Sperm DNA Fragmentation:</text>
    <rect x="${width / 2 - 42}" y="${height - 17}" width="11" height="8" rx="1.5" fill="#63b3d6" stroke="#0f172a" stroke-width="0.4" />
    <text x="${width / 2 - 27}" y="${height - 10}" font-size="7.8" font-weight="700" fill="#334155">Low (Intact)</text>

    <rect x="${width / 2 + 34}" y="${height - 17}" width="11" height="8" rx="1.5" fill="#2b6cb0" stroke="#0f172a" stroke-width="0.4" />
    <text x="${width / 2 + 49}" y="${height - 10}" font-size="7.8" font-weight="700" fill="#334155">Medium</text>

    <rect x="${width / 2 + 95}" y="${height - 17}" width="11" height="8" rx="1.5" fill="#0b3954" stroke="#0f172a" stroke-width="0.4" />
    <text x="${width / 2 + 110}" y="${height - 10}" font-size="7.8" font-weight="700" fill="#334155">High (Fragmented)</text>
  </svg>`;
}

/**
 * Generates Representative Microscopy Field SVG (Halosperm / Fluorescence TUNEL / SCD Illustration)
 */
function generateDfiMicroscopyFieldSvg(evalData: DfiEvaluation): string {
  const isTunel = /tunel|fluorescen/i.test(evalData.assayTechnique);
  const bg = isTunel ? '#09111f' : '#f1f5f9';
  const intactStroke = isTunel ? '#86efac' : '#0284c7';
  const intactCore = isTunel ? '#4ade80' : '#0369a1';
  const fragColor = isTunel ? '#bef264' : '#be123c';

  return `
    <svg viewBox="0 0 180 104" style="width: 100%; max-width: 170px; height: auto; display: block; border-radius: 5px; border: 1px solid #cbd5e1;" xmlns="http://www.w3.org/2000/svg">
      <rect width="180" height="104" fill="${bg}" />
      <!-- Intact DNA cells (Large Halo / Non-apoptotic light green) -->
      <circle cx="34" cy="30" r="13" fill="${intactStroke}" fill-opacity="0.22" stroke="${intactStroke}" stroke-width="1" stroke-dasharray="2 1" />
      <ellipse cx="34" cy="30" rx="4.5" ry="3.2" fill="${intactCore}" />
      <path d="M38 31 Q47 36 53 33" stroke="${intactStroke}" stroke-width="0.8" fill="none" opacity="0.7" />

      <circle cx="88" cy="28" r="12" fill="${intactStroke}" fill-opacity="0.22" stroke="${intactStroke}" stroke-width="1" stroke-dasharray="2 1" />
      <ellipse cx="88" cy="28" rx="4.2" ry="3" fill="${intactCore}" />
      <path d="M92 29 Q100 35 106 31" stroke="${intactStroke}" stroke-width="0.8" fill="none" opacity="0.7" />

      <circle cx="58" cy="68" r="13" fill="${intactStroke}" fill-opacity="0.22" stroke="${intactStroke}" stroke-width="1" stroke-dasharray="2 1" />
      <ellipse cx="58" cy="68" rx="4.5" ry="3.2" fill="${intactCore}" />
      <path d="M62 69 Q72 74 78 70" stroke="${intactStroke}" stroke-width="0.8" fill="none" opacity="0.7" />

      <!-- Fragmented DNA cells (Small/Absent Halo / Bright apoptotic signal) -->
      <circle cx="138" cy="34" r="6" fill="${fragColor}" fill-opacity="0.32" stroke="${fragColor}" stroke-width="1.2" />
      <ellipse cx="138" cy="34" rx="3.4" ry="2.5" fill="${fragColor}" />
      <path d="M141 35 Q150 40 154 37" stroke="${fragColor}" stroke-width="0.8" fill="none" opacity="0.8" />

      <circle cx="122" cy="70" r="5" fill="${fragColor}" fill-opacity="0.35" stroke="${fragColor}" stroke-width="1.2" />
      <ellipse cx="122" cy="70" rx="3.2" ry="2.2" fill="${fragColor}" />

      <!-- Legend strip inside bottom -->
      <rect x="0" y="88" width="180" height="16" fill="#0f172a" fill-opacity="0.86" />
      <circle cx="14" cy="96" r="3" fill="${intactCore}" />
      <text x="20" y="98.5" font-size="6.4" font-weight="700" fill="#e2e8f0">Intact (Large Halo)</text>
      <circle cx="96" cy="96" r="3" fill="${fragColor}" />
      <text x="102" y="98.5" font-size="6.4" font-weight="700" fill="#fef08a">Fragmented (Small/No)</text>
    </svg>`;
}

/**
 * Generates Structured Reference Lab Summary, Microscopy Count / Protocol & Thresholds Block for A4 Report
 */
export function generateDfiProtocolHtml(evalData: DfiEvaluation): string {
  const escHtml = (s: string) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const tierRows = evalData.labSpec.tiers
    .map(t => {
      const isActive =
        evalData.dfiPercent !== null &&
        evalData.dfiPercent >= t.min &&
        evalData.dfiPercent <= t.max;
      return `
        <tr style="${isActive ? `background:${t.bgColor}; font-weight:800;` : ''}">
          <td style="padding: 2px 5px; border-bottom: 1px solid #e2e8f0; font-family: 'JetBrains Mono', monospace; color: ${t.color}; font-weight: 800;">${t.rangeText}</td>
          <td style="padding: 2px 5px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${t.labelEn}${isActive ? ' ◀ [PATIENT]' : ''}</td>
          <td style="padding: 2px 5px; border-bottom: 1px solid #e2e8f0; color: #475569;">${t.fertilityPotentialEn}</td>
        </tr>
      `;
    })
    .join('');

  const resultValDisplay = evalData.dfiPercent !== null ? `${evalData.dfiPercent.toFixed(1)}%` : 'Pending';
  const fertileStatusText =
    evalData.dfiPercent === null
      ? 'Pending'
      : evalData.tierStatus === 'normal'
      ? 'Within Fertile Range'
      : evalData.tierStatus === 'moderate'
      ? 'Borderline / Moderate'
      : 'Outside Fertile Range';

  const manualCellCountHtml =
    evalData.methodType === 'manual'
      ? `
      <div style="display: grid; grid-template-columns: 1.5fr 0.85fr; gap: 2.5mm; margin-bottom: 2mm; align-items: stretch;">
        <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 5px; padding: 2mm 2.5mm;">
          <div style="font-size: 7.8px; font-weight: 800; color: #0f172a; margin-bottom: 1mm; display: flex; justify-content: space-between;">
            <span>🔬 MICROSCOPY SPERM CELL EVALUATION (${escHtml(evalData.assayTechnique)})</span>
            ${evalData.spermConcentration || evalData.spermViability ? `<span style="color:#475569; font-weight:700;">${evalData.spermConcentration ? `Conc: ${escHtml(evalData.spermConcentration)} M/mL` : ''}${evalData.spermConcentration && evalData.spermViability ? ' · ' : ''}${evalData.spermViability ? `Viability: ${escHtml(evalData.spermViability)}%` : ''}</span>` : ''}
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 7.8px; text-align: center;">
            <thead>
              <tr style="background: #f1f5f9; color: #0f172a;">
                <th style="padding: 2.5px 5px; border: 1px solid #cbd5e1;">Total Sperm Cells Evaluated</th>
                <th style="padding: 2.5px 5px; border: 1px solid #cbd5e1;">Negative / Intact DNA Cells</th>
                <th style="padding: 2.5px 5px; border: 1px solid #cbd5e1;">Positive / Fragmented DNA Cells</th>
              </tr>
            </thead>
            <tbody>
              <tr style="font-family: 'JetBrains Mono', monospace; font-weight: 800;">
                <td style="padding: 3px 5px; border: 1px solid #cbd5e1; color: #0f172a;">${evalData.totalAnalyzed || 500}</td>
                <td style="padding: 3px 5px; border: 1px solid #cbd5e1; color: #059669;">${evalData.negativeCellsCount !== null ? `${evalData.negativeCellsCount} (${evalData.intactPercent?.toFixed(1)}%)` : '—'}</td>
                <td style="padding: 3px 5px; border: 1px solid #cbd5e1; color: ${evalData.statusColor};">${evalData.positiveCellsCount !== null ? `${evalData.positiveCellsCount} (${evalData.dfiPercent?.toFixed(1)}%)` : '—'}</td>
              </tr>
            </tbody>
          </table>
          <div style="margin-top: 1.2mm; font-size: 7.2px; color: #475569; line-height: 1.35;">
            <b>Microscopy Note:</b> ${/tunel/i.test(evalData.assayTechnique)
              ? 'Under fluorescence microscopy (x1000 / x100 eyepiece), intact non-apoptotic sperm DNA stains light green while damaged/fragmented apoptotic sperm DNA emits bright green fluorescence.'
              : 'Acid denaturation & nuclear protein lysis (SCD/Halosperm) produces large/medium DNA dispersion halos in intact spermatozoa and small/absent halos in fragmented spermatozoa.'}
          </div>
        </div>
        <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 5px; padding: 1.5mm; display: flex; flex-direction: column; align-items: center; justify-content: center;">
          ${evalData.customSlideImage
            ? `<img src="${evalData.customSlideImage}" alt="Microscopy Slide" style="max-width: 100%; max-height: 76px; border-radius: 4px; object-fit: cover;" />`
            : generateDfiMicroscopyFieldSvg(evalData)}
          <div style="font-size: 6.8px; color: #64748b; margin-top: 0.8mm; font-weight: 700;">
            ${evalData.customSlideImage ? 'Patient Microscopy Slide Capture' : 'Representative Chromatin Dispersion View'}
          </div>
        </div>
      </div>`
      : '';

  return `
  <div class="rt-dfi-protocol" style="margin-top: 2mm; margin-bottom: 2mm; background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 2mm 3mm; page-break-inside: avoid; break-inside: avoid;">
    <!-- Exact-style Result Summary KPI Table -->
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5mm; font-size: 7.8px; color: #334155;">
      <div><b>Clinical Indication:</b> ${escHtml(evalData.clinicalIndication)}</div>
      <div><b>Sample Suitability:</b> <span style="color: ${evalData.sampleSuitability === 'Suitable' ? '#059669' : '#d97706'}; font-weight: 800;">${evalData.sampleSuitability}</span> · <b>Abstinence:</b> ${escHtml(evalData.abstinenceDays)}</div>
    </div>

    <table style="width: 100%; border-collapse: collapse; font-size: 8px; margin-bottom: 2mm; background: #ffffff; border: 1px solid #94a3b8;">
      <thead>
        <tr style="background: #0f766e; color: #ffffff;">
          <th style="padding: 2.5px 6px; text-align: left;">Primary Test Metric</th>
          <th style="padding: 2.5px 6px; text-align: center;">Your Result</th>
          <th style="padding: 2.5px 6px; text-align: center;">Fertile Range (${escHtml(evalData.labSpec.shortName)})</th>
          <th style="padding: 2.5px 6px; text-align: center;">Clinical Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding: 3px 6px; font-weight: 800; color: #0f172a;">Average Sperm DNA Fragmentation (DFI)</td>
          <td style="padding: 3px 6px; text-align: center; font-family: 'JetBrains Mono', monospace; font-weight: 900; font-size: 9.5px; color: ${evalData.statusColor};">${resultValDisplay}</td>
          <td style="padding: 3px 6px; text-align: center; font-family: 'JetBrains Mono', monospace; font-weight: 700; color: #334155;">${evalData.referenceLab === 'mayoclinic' ? '0 – 15% (Normal)' : '< 15% (Optimal)'}</td>
          <td style="padding: 3px 6px; text-align: center;"><span style="background: ${evalData.badgeBg}; color: ${evalData.statusColor}; border: 1px solid ${evalData.statusColor}55; padding: 1px 6px; border-radius: 3px; font-weight: 800;">${fertileStatusText}</span></td>
        </tr>
      </tbody>
    </table>

    ${manualCellCountHtml}

    <div style="display: grid; grid-template-columns: 0.95fr 1.35fr; gap: 2.5mm; font-size: 7.5px; line-height: 1.38; color: #334155;">
      <div>
        <div style="font-weight: 800; color: #1e3a8a; margin-bottom: 0.8mm;">
          Assay Protocol (${evalData.methodType === 'manual' ? 'Manual Microscopy' : 'Automated Flow Cytometry'}):
        </div>
        <div><b>Method:</b> ${escHtml(evalData.assayTechnique)}</div>
        <div style="color: #475569; margin-top: 0.6mm;">${escHtml(evalData.methodSpec.principleEn)}</div>
        <div style="margin-top: 0.8mm; font-size: 7px; color: #64748b;">
          <b>Ref:</b> ${escHtml(evalData.labSpec.citation)}
        </div>
      </div>

      <div>
        <div style="font-weight: 800; color: #881337; margin-bottom: 0.8mm;">
          ${escHtml(evalData.labSpec.shortName)} Clinical Thresholds:
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 7.3px; background: #ffffff; border: 1px solid #e2e8f0;">
          <thead>
            <tr style="background: #0f172a; color: #ffffff;">
              <th style="padding: 2px 5px; text-align: left;">DFI %</th>
              <th style="padding: 2px 5px; text-align: left;">Clinical Category</th>
              <th style="padding: 2px 5px; text-align: left;">Fertility Potential</th>
            </tr>
          </thead>
          <tbody>
            ${tierRows}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;
}

/**
 * Standard Catalog Templates for DFI (Unified, Manual, Automated)
 */
export const DFI_CATALOG_TEMPLATE: CatalogProfileTemplate = {
  code: 'DFI',
  titleEn: 'Sperm DNA Fragmentation Index (DFI) — Manual & Automated',
  titleAr: 'تحليل تكسير الحمض النووي للحيوانات المنوية (DNA Fragmentation Index - DFI)',
  category: 'Andrology & Fertility',
  sampleType: 'Fresh Semen Ejaculate (2 - 5 Days Abstinence)',
  profilePrice: 950,
  defaultInterpretation:
    'Sperm DNA Fragmentation Index (DFI) assessed per LifeLabs / Cleveland Clinic / Mayo Clinic reference criteria. Values < 15% represent optimal sperm DNA integrity and favorable fertility potential.',
  parameters: buildDfiParameters('manual', 'lifelabs') as Omit<TestParameter, 'id' | 'result' | 'flag'>[]
};

export const DFI_MANUAL_CATALOG_TEMPLATE: CatalogProfileTemplate = {
  code: 'DFI_MANUAL',
  titleEn: 'Sperm DNA Fragmentation Index (DFI) — Manual SCD / Halosperm',
  titleAr: 'تكسير الحمض النووي للحيوانات المنوية (فحص مجهري يدوي - SCD / Halosperm)',
  category: 'Andrology & Fertility',
  sampleType: 'Fresh Semen Ejaculate (2 - 5 Days Abstinence)',
  profilePrice: 850,
  defaultInterpretation:
    'Manual Sperm Chromatin Dispersion (SCD / Halosperm) analysis evaluating >= 500 spermatozoa. DFI < 15% indicates intact chromatin structure.',
  parameters: buildDfiParameters('manual', 'lifelabs') as Omit<TestParameter, 'id' | 'result' | 'flag'>[]
};

export const DFI_AUTO_CATALOG_TEMPLATE: CatalogProfileTemplate = {
  code: 'DFI_AUTO',
  titleEn: 'Sperm DNA Fragmentation Index (DFI) — Automated SCSA Flow Cytometry',
  titleAr: 'تكسير الحمض النووي للحيوانات المنوية (فحص آلي بالتدفق الخلوي - SCSA / Flow Cytometry)',
  category: 'Andrology & Fertility',
  sampleType: 'Fresh / Cryopreserved Semen (2 - 5 Days Abstinence)',
  profilePrice: 1250,
  defaultInterpretation:
    'Automated Sperm Chromatin Structure Assay (SCSA) by Flow Cytometry (5,000+ sperm events) calibrated to Mayo Clinic / Cleveland Clinic / LifeLabs reference cutoffs.',
  parameters: buildDfiParameters('automated', 'mayoclinic') as Omit<TestParameter, 'id' | 'result' | 'flag'>[]
};
