import { ResultFlag, TestParameter, TestProfile } from '../types/lab';

/**
 * Calculates flag based on numerical or qualitative results
 */
export interface CalculateFlagContext {
  textReference?: string;
  name?: string;
  profileCode?: string;
}

function evaluateNumericBounds(
  num: number,
  minNormal?: number,
  maxNormal?: number,
  panicLow?: number,
  panicHigh?: number
): ResultFlag {
  if (panicLow !== undefined && num <= panicLow) return 'PANIC_LOW';
  if (panicHigh !== undefined && num >= panicHigh) return 'PANIC_HIGH';
  if (minNormal !== undefined && num < minNormal) return 'LOW';
  if (maxNormal !== undefined && num > maxNormal) return 'HIGH';
  return 'NORMAL';
}

/**
 * Calculates flag based on numerical, range, or qualitative results.
 * Any Urine or qualitative result outside normal reference values is marked ABNORMAL.
 */
export function calculateFlag(
  resultStr: string,
  minNormal?: number,
  maxNormal?: number,
  panicLow?: number,
  panicHigh?: number,
  context?: CalculateFlagContext
): ResultFlag {
  if (!resultStr || resultStr.trim() === '') return '';

  const trimmed = resultStr.trim();
  const lower = trimmed.toLowerCase();
  const refLower = (context?.textReference || '').toLowerCase().trim();
  const nameLower = (context?.name || '').toLowerCase().trim();
  const isUrine = (context?.profileCode || '').toUpperCase() === 'URINE';

  // 1. Pure single number (e.g. "11.8", "1.030", "8")
  if (/^[+-]?\d+(?:\.\d+)?$/.test(trimmed)) {
    const num = parseFloat(trimmed);
    if (minNormal !== undefined || maxNormal !== undefined || panicLow !== undefined || panicHigh !== undefined) {
      const boundFlag = evaluateNumericBounds(num, minNormal, maxNormal, panicLow, panicHigh);
      if (isUrine && boundFlag !== 'NORMAL') {
        return 'ABNORMAL';
      }
      return boundFlag;
    }
    // Qualitative/Nil-referenced parameter given a numeric > 0 (e.g. Protein = "1" or Urobilinogen > 1.0)
    if (nameLower.includes('urobilinogen') || refLower.includes('0.2 - 1.0')) {
      return num > 1.0 || num < 0.1 ? 'ABNORMAL' : 'NORMAL';
    }
    if (refLower.includes('nil') || refLower.includes('negative') || refLower.includes('absent')) {
      return num > 0 ? 'ABNORMAL' : 'NORMAL';
    }
    if (refLower.includes('few / nil') || refLower.includes('nil to few')) {
      return num > 5 ? 'ABNORMAL' : 'NORMAL';
    }
    return isUrine ? 'ABNORMAL' : 'NORMAL';
  }

  // 2. Numeric range string (e.g. "4 - 6 / HPF", "10 - 15 / HPF", "0-2 / HPF")
  const rangeMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)(?:\s|$|\/)/);
  if (rangeMatch) {
    const lowVal = parseFloat(rangeMatch[1]);
    const highVal = parseFloat(rangeMatch[2]);
    if (minNormal !== undefined || maxNormal !== undefined) {
      if (panicHigh !== undefined && highVal >= panicHigh) return isUrine ? 'ABNORMAL' : 'PANIC_HIGH';
      if (panicLow !== undefined && lowVal <= panicLow) return isUrine ? 'ABNORMAL' : 'PANIC_LOW';
      if (maxNormal !== undefined && highVal > maxNormal) return isUrine ? 'ABNORMAL' : 'HIGH';
      if (minNormal !== undefined && lowVal < minNormal) return isUrine ? 'ABNORMAL' : 'LOW';
      return 'NORMAL';
    }
    if (refLower.includes('few / nil') || refLower.includes('nil to few')) {
      return highVal > 5 ? 'ABNORMAL' : 'NORMAL';
    }
    if (refLower.includes('nil') || refLower.includes('negative')) {
      return highVal > 0 ? 'ABNORMAL' : 'NORMAL';
    }
  }

  // 3. Comparator numeric string (e.g. "> 50 / HPF", "< 1.005")
  const compMatch = trimmed.match(/^(>=|>|<=|<)\s*(\d+(?:\.\d+)?)/);
  if (compMatch) {
    const op = compMatch[1];
    const val = parseFloat(compMatch[2]);
    if (minNormal !== undefined || maxNormal !== undefined) {
      if ((op === '>' || op === '>=') && maxNormal !== undefined && val >= maxNormal) {
        return isUrine ? 'ABNORMAL' : 'HIGH';
      }
      if ((op === '<' || op === '<=') && minNormal !== undefined && val <= minNormal) {
        return isUrine ? 'ABNORMAL' : 'LOW';
      }
      return 'NORMAL';
    }
    if ((op === '>' || op === '>=') && (refLower.includes('nil') || refLower.includes('negative'))) {
      return 'ABNORMAL';
    }
  }

  // 4. Explicit normal / negative phrases (must be checked BEFORE substring abnormal checks)
  const isExplicitlyNormalNegative =
    lower === 'negative' ||
    lower === 'neg' ||
    lower === 'non-reactive' ||
    lower === 'non reactive' ||
    lower === 'not detected' ||
    lower === 'not seen' ||
    lower === 'nil' ||
    lower === 'nil seen' ||
    lower === 'nil (negative)' ||
    lower === 'none' ||
    lower === 'absent' ||
    lower === '-' ||
    lower === 'normal' ||
    lower === 'clear' ||
    lower === 'transparent' ||
    lower === 'سلبي' ||
    lower === 'طبيعي' ||
    lower === 'لا يوجد' ||
    /^no\s+[\w\s]+(?:seen|detected|growth)/i.test(lower);

  // 5. Parameter/reference-specific Urine & qualitative rules
  const isColorField = nameLower.includes('color') || nameLower.includes('لون') || refLower === 'amber yellow';
  if (isColorField) {
    const normalColors = ['amber yellow', 'pale yellow', 'yellow', 'light yellow', 'straw', 'straw yellow', 'amber', 'normal'];
    return normalColors.includes(lower) ? 'NORMAL' : 'ABNORMAL';
  }

  const isAspectField =
    nameLower.includes('aspect') ||
    nameLower.includes('transparency') ||
    nameLower.includes('appearance') ||
    refLower === 'clear';
  if (isAspectField) {
    return lower === 'clear' || lower === 'transparent' || lower === 'normal' ? 'NORMAL' : 'ABNORMAL';
  }

  const isOdourField = nameLower.includes('odour') || nameLower.includes('odor') || refLower.includes('aromatic');
  if (isOdourField) {
    return lower === 'normal' || lower === 'aromatic' || lower === 'normal aromatic' || lower === 'characteristic'
      ? 'NORMAL'
      : 'ABNORMAL';
  }

  const isUrobilinogenField = nameLower.includes('urobilinogen') || refLower.includes('0.2 - 1.0');
  if (isUrobilinogenField) {
    if (lower === 'normal' || lower === 'normal (0.2 - 1.0 mg/dl)' || lower === 'nil' || lower === 'negative') {
      return 'NORMAL';
    }
    return 'ABNORMAL';
  }

  const isFewNormalField = refLower.includes('few / nil') || refLower.includes('nil to few') || nameLower.includes('epithelial');
  if (isFewNormalField) {
    if (isExplicitlyNormalNegative || lower === 'rare' || lower === 'few' || lower === 'few / nil' || lower === 'nil to few' || lower === 'occasional') {
      return 'NORMAL';
    }
    return 'ABNORMAL';
  }

  // If reference specifies Nil / Negative / Absent (e.g. Protein, Glucose, Ketones, Bilirubin, Nitrite, Leukocyte Esterase, Blood, Crystals, Casts, Amorphous, Bacteria, Yeast, Trichomonas, Mucus)
  if (
    refLower === 'nil' ||
    refLower === 'nil seen' ||
    refLower === 'nil (negative)' ||
    refLower === 'negative' ||
    refLower.startsWith('non-reactive') ||
    refLower.startsWith('negative')
  ) {
    return isExplicitlyNormalNegative ? 'NORMAL' : 'ABNORMAL';
  }

  // For numeric-ranged Urine parameters (e.g. Pus Cells, RBCs, Sp. Gr., pH) entered as text like "Overcrowded / Sheets", "Dysmorphic RBCs Present", "Grossly Bloody"
  if (isUrine && (minNormal !== undefined || maxNormal !== undefined)) {
    return isExplicitlyNormalNegative ? 'NORMAL' : 'ABNORMAL';
  }

  if (isExplicitlyNormalNegative) {
    return 'NORMAL';
  }

  // 6. General qualitative abnormal markers
  if (
    lower.includes('positive') ||
    (/\breactive\b/.test(lower) && !lower.includes('non-reactive') && !lower.includes('non reactive')) ||
    (lower.includes('detected') && !lower.includes('not detected')) ||
    lower.includes('abnormal') ||
    lower.includes('trace') ||
    lower.includes('turbid') ||
    lower.includes('hazy') ||
    lower.includes('cloudy') ||
    lower.includes('bloody') ||
    lower.includes('dysmorphic') ||
    lower.includes('overcrowded') ||
    lower.includes('elevated') ||
    lower.includes('increased') ||
    lower.includes('high') ||
    lower.includes('heavy') ||
    lower.includes('sheets') ||
    lower.includes('present') ||
    lower.includes('+') ||
    lower.includes('إيجابي') ||
    lower.includes('غير طبيعي')
  ) {
    return 'ABNORMAL';
  }

  // Any remaining unrecognized qualitative value inside a Urine profile is outside normal
  if (isUrine) {
    return 'ABNORMAL';
  }

  return 'NORMAL';
}

/**
 * Calculates pointer position (0% - 100%) on a visual chart where:
 * 0% - 25% is Low Zone
 * 25% - 75% is Normal Zone
 * 75% - 100% is High Zone
 */
export function getChartPointerPosition(
  resultStr: string,
  minNormal?: number,
  maxNormal?: number
): { positionPercent: number; zone: 'low' | 'normal' | 'high' | 'unknown' } {
  const num = parseFloat(resultStr);
  if (isNaN(num) || minNormal === undefined || maxNormal === undefined || maxNormal <= minNormal) {
    return { positionPercent: 50, zone: 'unknown' };
  }

  const normalSpan = maxNormal - minNormal;

  if (num < minNormal) {
    // Falls in low region (0 to 25%)
    const diff = minNormal - num;
    const maxLowRange = normalSpan * 0.8 || 1;
    const ratio = Math.min(1, Math.max(0, diff / maxLowRange));
    const pos = 25 - ratio * 20; // between 5% and 25%
    return { positionPercent: Math.max(4, Math.round(pos)), zone: 'low' };
  }

  if (num > maxNormal) {
    // Falls in high region (75 to 100%)
    const diff = num - maxNormal;
    const maxHighRange = normalSpan * 0.8 || 1;
    const ratio = Math.min(1, Math.max(0, diff / maxHighRange));
    const pos = 75 + ratio * 20; // between 75% and 95%
    return { positionPercent: Math.min(96, Math.round(pos)), zone: 'high' };
  }

  // Falls in normal region (25 to 75%)
  const ratio = (num - minNormal) / normalSpan;
  const pos = 25 + ratio * 50;
  return { positionPercent: Math.round(pos), zone: 'normal' };
}

/**
 * Detects whether a textReference holds multiple values / categories / thresholds
 * (e.g., age/sex ranges, disease cutoffs, trimesters, pipe/newline/semicolon lists)
 * that MUST be preserved intact in reports rather than collapsed to a single min-max.
 */
export function isMultiValueReference(text?: string): boolean {
  if (!text) return false;
  const trimmed = text.trim();
  if (!trimmed) return false;

  if (trimmed.includes('\n') || trimmed.includes('|') || trimmed.includes(';') || trimmed.includes('•')) {
    return true;
  }

  // Multiple labeled segments like "Male: 110-205, Female: 125-215" or "Follicular: ... Ovulatory: ..."
  const colonCount = (trimmed.match(/:/g) || []).length;
  if (colonCount >= 2) return true;

  // Two or more distinct numeric ranges or threshold comparators
  const rangeTokens = trimmed.match(/(?:<=|>=|≤|≥|<|>|\d+(?:\.\d+)?\s*(?:-|–|—|to)\s*\d+(?:\.\d+)?)/gi);
  if (rangeTokens && rangeTokens.length >= 2) return true;

  return false;
}

/**
 * Formats multi-value reference strings cleanly onto separate readable lines.
 */
export function normalizeMultiValueReference(text: string): string {
  const raw = text.trim();
  if (!raw) return '';

  // Split by pipe `|` or newline or `;` (when separating tiers)
  let lines = raw.split(/\s*\|\s*|\r?\n/);
  if (lines.length === 1 && raw.includes(';')) {
    const semiParts = raw.split(/\s*;\s*/).filter(Boolean);
    if (semiParts.length >= 2) {
      lines = semiParts;
    }
  }

  return lines
    .map(l => l.trim())
    .filter(Boolean)
    .join('\n');
}

function isQualitativeOrLabeledSingleRef(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  // Labeled threshold/contextual reference e.g. "Desirable: < 30 mg/dL", "Protective: >= 10 mIU/mL", "Negative (< 1.0)"
  if (/:/.test(t)) return true;
  if (/\((?:reflects|thyroid|adult|fasting|random|child|male|female|pregnant|trimester|post|pre)/i.test(t)) return true;
  return false;
}

/**
 * Formats reference interval for display in column 5.
 * Multi-value / richly labeled reference intervals are displayed AS-IS across lines.
 */
export function formatReferenceDisplay(param: TestParameter): string {
  const rawText = (param.textReference || '').trim();

  if (rawText && (isMultiValueReference(rawText) || isQualitativeOrLabeledSingleRef(rawText))) {
    return normalizeMultiValueReference(rawText);
  }

  // Fallback to numeric normal bounds for standard single numeric intervals
  if (param.minNormal !== undefined && param.maxNormal !== undefined) {
    return `${param.minNormal} - ${param.maxNormal} ${param.unit || ''}`.trim();
  }

  if (param.maxNormal !== undefined) {
    return `< ${param.maxNormal} ${param.unit || ''}`.trim();
  }

  if (param.minNormal !== undefined) {
    return `> ${param.minNormal} ${param.unit || ''}`.trim();
  }

  if (rawText) {
    return normalizeMultiValueReference(rawText);
  }

  return 'Normal';
}

/**
 * Format gender for Arabic display
 */
export function formatGenderAr(gender?: string): string {
  if (!gender) return 'ذكر';
  const g = gender.toLowerCase().trim();
  if (g === 'male' || g === 'm') return 'ذكر';
  if (g === 'female' || g === 'f') return 'أنثى';
  if (g === 'child' || g === 'children' || g === 'pediatric') return 'أطفال';
  if (g === 'newborn' || g === 'neonate' || g === 'infant') return 'حديثي الولادة';
  return gender;
}

/**
 * Format gender for English / Report display
 */
export function formatGenderEn(gender?: string): string {
  if (!gender) return 'Male';
  const g = gender.toLowerCase().trim();
  if (g === 'male' || g === 'm') return 'Male';
  if (g === 'female' || g === 'f') return 'Female';
  if (g === 'child' || g === 'children' || g === 'pediatric') return 'Child / Pediatric';
  if (g === 'newborn' || g === 'neonate' || g === 'infant') return 'Newborn / Neonate';
  return gender;
}

/**
 * Helper to extract numeric value from parameter by search patterns
 */
export function cleanParamName(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9؀-ۿ]/gi, '');
}

export function matchesParameter(paramName: string, matcher: string): boolean {
  const cleanName = cleanParamName(paramName);
  const cleanMatcher = cleanParamName(matcher);
  
  if (cleanMatcher === 'mch') {
    if (cleanName.includes('mchc')) return false;
    return cleanName === 'mch' || cleanName.includes('meancorpuscularhemoglobin') && !cleanName.includes('conc');
  }
  if (cleanMatcher === 'mchc') {
    return cleanName.includes('mchc') || (cleanName.includes('meancorpuscularhemoglobin') && cleanName.includes('conc'));
  }
  if (cleanMatcher === 'mcv') {
    return cleanName.includes('mcv') || cleanName.includes('meancorpuscularvol');
  }
  if (cleanMatcher === 'rbc') {
    return cleanName.includes('rbc') || cleanName.includes('redblood') || cleanName.includes('حمراء');
  }
  if (cleanMatcher === 'hb' || cleanMatcher === 'hgb' || cleanMatcher === 'hemoglobin') {
    if (cleanName.includes('hba1c') || cleanName.includes('a1c') || cleanName.includes('تراكمي')) return false;
    return cleanName.includes('hemoglobin') || cleanName.includes('haemoglobin') || cleanName.includes('hgb') || cleanName.includes('hb') || cleanName.includes('هيموجلوبين');
  }
  if (cleanMatcher === 'pcv' || cleanMatcher === 'hct' || cleanMatcher === 'hematocrit') {
    return cleanName.includes('hematocrit') || cleanName.includes('haematocrit') || cleanName.includes('hct') || cleanName.includes('pcv') || cleanName.includes('هيماتوكريت');
  }
  if (cleanMatcher === 'wbc' || cleanMatcher === 'tlc') {
    return cleanName.includes('wbc') || cleanName.includes('tlc') || cleanName.includes('leucocytic') || cleanName.includes('leukocyte') || cleanName.includes('whiteblood');
  }
  if (cleanMatcher === 'band' || cleanMatcher === 'bandcell' || cleanMatcher === 'bandcells' || cleanMatcher === 'stab') {
    if (cleanName.includes('absolute')) return false;
    return cleanName.includes('band') || cleanName.includes('stab') || cleanName.includes('عصوية');
  }
  if (cleanMatcher === 'neutrophil' || cleanMatcher === 'neut') {
    if (cleanName.includes('absolute') || cleanName.includes('anc') || cleanName.includes('band') || cleanName.includes('stab')) return false;
    return cleanName.includes('neutrophil') || cleanName.includes('segmented') || cleanName.includes('neut');
  }
  if (cleanMatcher === 'lymphocyte' || cleanMatcher === 'lymph') {
    if (cleanName.includes('absolute') || cleanName.includes('alc')) return false;
    return cleanName.includes('lymphocyte') || cleanName.includes('lymph');
  }
  if (cleanMatcher === 'monocyte' || cleanMatcher === 'mono') {
    if (cleanName.includes('absolute') || cleanName.includes('amc')) return false;
    return cleanName.includes('monocyte') || cleanName.includes('mono');
  }
  if (cleanMatcher === 'eosinophil' || cleanMatcher === 'eos') {
    if (cleanName.includes('absolute') || cleanName.includes('aec')) return false;
    return cleanName.includes('eosinophil') || cleanName.includes('eos');
  }
  if (cleanMatcher === 'basophil' || cleanMatcher === 'baso') {
    if (cleanName.includes('absolute') || cleanName.includes('abc')) return false;
    return cleanName.includes('basophil') || cleanName.includes('baso');
  }
  
  if (cleanName.includes(cleanMatcher)) return true;
  return paramName.toLowerCase().includes(matcher.toLowerCase());
}

export function calculateBloodIndices(rbc: number, hgb: number, hct?: number) {
  const calculatedHct = hct !== undefined && hct > 0 ? hct : Number((hgb * 3).toFixed(1));
  const mcv = rbc > 0 ? Number(((calculatedHct * 10) / rbc).toFixed(1)) : 0;
  const mch = rbc > 0 ? Number(((hgb * 10) / rbc).toFixed(1)) : 0;
  const mchc = calculatedHct > 0 ? Number(((hgb * 100) / calculatedHct).toFixed(1)) : 0;
  return { hct: calculatedHct, mcv, mch, mchc };
}

function getVal(params: TestParameter[], matchers: string[]): number | null {
  for (const p of params) {
    for (const m of matchers) {
      if (matchesParameter(p.name, m) || ((p as any).code && matchesParameter((p as any).code, m))) {
        const val = parseFloat(p.result);
        if (!isNaN(val)) return val;
      }
    }
  }
  return null;
}

/**
 * Helper to update parameter value if found in array
 */
function setVal(
  params: TestParameter[],
  matchers: string[],
  calculatedVal: number | string,
  calcNote?: string,
  profileCode?: string
): boolean {
  for (let i = 0; i < params.length; i++) {
    const p = params[i];
    for (const m of matchers) {
      if (matchesParameter(p.name, m) || ((p as any).code && matchesParameter((p as any).code, m))) {
        const resStr = typeof calculatedVal === 'number' ? calculatedVal.toFixed(1).replace(/\.0$/, '') : String(calculatedVal);
        params[i] = {
          ...p,
          result: resStr,
          flag: calculateFlag(resStr, p.minNormal, p.maxNormal, p.panicLow, p.panicHigh, {
            textReference: p.textReference,
            name: p.name,
            profileCode
          }),
          notes: calcNote || p.notes || 'Auto-calculated'
        };
        return true;
      }
    }
  }
  return false;
}

/**
 * Runs Clinical Laboratory Automatic Calculations:
 * - CBC (MCV, MCH, MCHC, Absolute counts ANC/ALC/AMC/AEC/ABC, NLR)
 * - HbA1c to eAG (Estimated Average Glucose)
 * - HOMA-IR, HOMA-B, QUICKI
 * - Lipid Profile (VLDL, LDL-C Friedewald, Non-HDL, Risk Ratios)
 * - Albumin/Creatinine Ratio (ACR) & UPCR
 * - Corrected Calcium (CA-I)
 * - Liver (Globulin, A/G Ratio, Indirect Bilirubin, AST/ALT De Ritis)
 * - Renal (BUN/Creatinine Ratio, eGFR CKD-EPI)
 * - Thyroid (Free T4 Index)
 * - Iron (Transferrin Saturation %, UIBC)
 */
export function runAutomaticCalculations(
  parameters: TestParameter[],
  patientContext?: { age?: number; gender?: any; profileCode?: string }
): { updatedParams: TestParameter[]; calculationsApplied: string[] } {
  const paramsCopy: TestParameter[] = JSON.parse(JSON.stringify(parameters));
  const applied: string[] = [];

  // ==========================================
  // 1. CBC CALCULATIONS
  // ==========================================
  const rbc = getVal(paramsCopy, ['rbc', 'r.b.c', 'red blood cell', 'كرات الدم الحمراء']);
  const hgb = getVal(paramsCopy, ['hemoglobin', 'haemoglobin', 'hgb', 'hb', 'الهيموجلوبين']);
  let hct = getVal(paramsCopy, ['hematocrit', 'haematocrit', 'hct', 'p.c.v', 'pcv', 'الهيماتوكريت']);
  const wbc = getVal(paramsCopy, ['wbc', 'white blood cell', 'total leucocytic', 'tlc', 'كرات الدم البيضاء']);

  // If HCT is missing but RBC and MCV exist, or if HCT is missing and HGB exists (Rule of three: HCT ~= HGB * 3)
  if (hct === null && hgb !== null) {
    const approxHct = Number((hgb * 3).toFixed(1));
    if (setVal(paramsCopy, ['hematocrit', 'hct', 'pcv'], approxHct, 'Calculated (HGB × 3)', patientContext?.profileCode)) {
      hct = approxHct;
      applied.push(`HCT (~${approxHct}%)`);
    }
  }

  // MCV = (HCT * 10) / RBC
  if (hct !== null && rbc !== null && rbc > 0) {
    const mcvCalc = Number(((hct * 10) / rbc).toFixed(1));
    if (setVal(paramsCopy, ['mcv', 'mean corpuscular volume'], mcvCalc, 'Calculated: (HCT × 10) / RBC')) {
      applied.push(`MCV (${mcvCalc} fL)`);
    }
  }

  // MCH = (HGB * 10) / RBC
  if (hgb !== null && rbc !== null && rbc > 0) {
    const mchCalc = Number(((hgb * 10) / rbc).toFixed(1));
    if (setVal(paramsCopy, ['mch', 'mean corpuscular hemoglobin'], mchCalc, 'Calculated: (HGB × 10) / RBC')) {
      applied.push(`MCH (${mchCalc} pg)`);
    }
  }

  // MCHC = (HGB * 100) / HCT
  if (hgb !== null && hct !== null && hct > 0) {
    const mchcCalc = Number(((hgb * 100) / hct).toFixed(1));
    if (setVal(paramsCopy, ['mchc', 'mean corpuscular hemoglobin concentration'], mchcCalc, 'Calculated: (HGB × 100) / HCT')) {
      applied.push(`MCHC (${mchcCalc} g/dL)`);
    }
  }

  // WBC Differentials (Absolute Counts & NLR)
  const neutroPct = getVal(paramsCopy, ['neutrophil', 'segmented', 'neut %']);
  const bandPct = getVal(paramsCopy, ['band cells', 'band', 'stab']);
  const lymphPct = getVal(paramsCopy, ['lymphocyte', 'lymph %']);
  const monoPct = getVal(paramsCopy, ['monocyte', 'mono %']);
  const eosPct = getVal(paramsCopy, ['eosinophil', 'eos %']);
  const basoPct = getVal(paramsCopy, ['basophil', 'baso %']);
  if (bandPct !== null && bandPct > 5) {
    applied.push(`Left Shift: Band Cells ${bandPct}% (> 5%)`);
  }

  if (wbc !== null && wbc > 0) {
    if (neutroPct !== null) {
      const anc = ((wbc * neutroPct) / 100).toFixed(2);
      if (setVal(paramsCopy, ['anc', 'absolute neutrophil', 'neutrophils absolute'], anc, 'Calculated: (WBC × Neut%) / 100')) {
        applied.push(`ANC (${anc})`);
      }
    }
    if (lymphPct !== null) {
      const alc = ((wbc * lymphPct) / 100).toFixed(2);
      if (setVal(paramsCopy, ['alc', 'absolute lymphocyte', 'lymphocytes absolute'], alc, 'Calculated: (WBC × Lymph%) / 100')) {
        applied.push(`ALC (${alc})`);
      }
    }
    if (monoPct !== null) {
      const amc = ((wbc * monoPct) / 100).toFixed(2);
      if (setVal(paramsCopy, ['amc', 'absolute monocyte', 'monocytes absolute'], amc, 'Calculated: (WBC × Mono%) / 100')) {
        applied.push(`AMC (${amc})`);
      }
    }
    if (eosPct !== null) {
      const aec = ((wbc * eosPct) / 100).toFixed(2);
      if (setVal(paramsCopy, ['aec', 'absolute eosinophil', 'eosinophils absolute'], aec, 'Calculated: (WBC × Eos%) / 100')) {
        applied.push(`AEC (${aec})`);
      }
    }
    if (basoPct !== null) {
      const abc = ((wbc * basoPct) / 100).toFixed(2);
      setVal(paramsCopy, ['abc', 'absolute basophil', 'basophils absolute'], abc, 'Calculated: (WBC × Baso%) / 100');
    }
  }

  // NLR (Neutrophil / Lymphocyte Ratio)
  if (neutroPct !== null && lymphPct !== null && lymphPct > 0) {
    const nlr = Number((neutroPct / lymphPct).toFixed(2));
    if (setVal(paramsCopy, ['nlr', 'neutrophil to lymphocyte ratio', 'neutrophil/lymphocyte'], nlr, 'Normal target < 2.5')) {
      applied.push(`NLR (${nlr})`);
    }
  }

  // Mentzer Index: MCV / RBC
  const effMcv = getVal(paramsCopy, ['mcv', 'm.c.v', 'mean corpuscular volume']);
  if (effMcv !== null && rbc !== null && rbc > 0) {
    const mentzer = Number((effMcv / rbc).toFixed(1));
    const mentzerNote = mentzer < 13 ? 'Mentzer < 13: Suggestive of Beta Thalassemia Trait' : 'Mentzer > 13: Suggestive of Iron Deficiency Anemia';
    if (setVal(paramsCopy, ['mentzer index', 'mentzer'], mentzer, mentzerNote)) {
      applied.push(`Mentzer (${mentzer})`);
    }
  }

  // Plateletcrit (PCT)
  const plt = getVal(paramsCopy, ['platelet', 'plt', 'platelets count']);
  const mpv = getVal(paramsCopy, ['mpv', 'mean platelet volume']);
  if (plt !== null && mpv !== null && mpv > 0) {
    const pct = Number(((plt * mpv) / 10000).toFixed(3));
    if (setVal(paramsCopy, ['pct', 'plateletcrit'], pct, 'Calculated: (PLT × MPV) / 10,000')) {
      applied.push(`PCT (${pct}%)`);
    }
  }

  // ==========================================
  // 2. DIABETES, HbA1c, HOMA-IR & GLUCOSE
  // ==========================================
  const hba1c = getVal(paramsCopy, ['hba1c', 'glycated hemoglobin', 'a1c']);
  if (hba1c !== null && hba1c > 0) {
    // eAG (Estimated Average Glucose) in mg/dL = (28.7 * A1c) - 46.7
    const eagMgDl = Math.round((28.7 * hba1c) - 46.7);
    if (eagMgDl > 30) {
      if (setVal(paramsCopy, ['eag', 'estimated average glucose', 'average blood glucose'], eagMgDl, 'Calculated: (28.7 × HbA1c) - 46.7')) {
        applied.push(`eAG (${eagMgDl} mg/dL)`);
      }
    }
  }

  // HOMA-IR = (Fasting Glucose (mg/dL) * Fasting Insulin (µIU/mL)) / 405
  const fastingGlucose = getVal(paramsCopy, ['fasting blood glucose', 'fbg', 'fasting glucose', 'glucose fasting', 'blood sugar fasting']);
  const fastingInsulin = getVal(paramsCopy, ['fasting insulin', 'insulin fasting', 'serum insulin']);

  if (fastingGlucose !== null && fastingInsulin !== null && fastingGlucose > 0 && fastingInsulin > 0) {
    const homaIr = Number(((fastingGlucose * fastingInsulin) / 405).toFixed(2));
    if (setVal(paramsCopy, ['homa-ir', 'homa ir', 'insulin resistance index'], homaIr, 'Normal: < 1.9, Borderline: 1.9-2.9, Insulin Resistant: > 2.9')) {
      applied.push(`HOMA-IR (${homaIr})`);
    }

    // HOMA-B = (20 * Insulin) / (Glucose - 63)
    if (fastingGlucose > 63) {
      const homaB = Math.round((20 * fastingInsulin) / (fastingGlucose - 63) * 100) / 100;
      if (setVal(paramsCopy, ['homa-b', 'homa b', 'beta cell function'], homaB, 'Normal: ~100%')) {
        applied.push(`HOMA-B (${homaB}%)`);
      }
    }

    // QUICKI = 1 / (log10(Glucose) + log10(Insulin))
    const quicki = Number((1 / (Math.log10(fastingGlucose) + Math.log10(fastingInsulin))).toFixed(3));
    if (setVal(paramsCopy, ['quicki', 'quantitative insulin sensitivity'], quicki, 'Normal: > 0.382')) {
      applied.push(`QUICKI (${quicki})`);
    }
  }

  // ==========================================
  // 3. LIPID PROFILE CALCULATIONS (Friedewald)
  // ==========================================
  const totalChol = getVal(paramsCopy, ['total cholesterol', 'cholesterol total', 'cholesterol']);
  const trig = getVal(paramsCopy, ['triglycerides', 'triglyceride', 'tg ']);
  const hdl = getVal(paramsCopy, ['hdl', 'high-density', 'hdl-c']);

  if (trig !== null) {
    // VLDL = TG / 5 (mg/dL)
    const vldl = Math.round(trig / 5);
    if (setVal(paramsCopy, ['vldl', 'very low-density', 'vldl-c'], vldl, 'Calculated: Triglycerides / 5')) {
      applied.push(`VLDL (${vldl} mg/dL)`);
    }

    // LDL-C (Friedewald) = Total Chol - HDL - (TG / 5) (when TG < 400 mg/dL)
    if (totalChol !== null && hdl !== null && trig < 400) {
      const ldl = Math.round(totalChol - hdl - (trig / 5));
      if (ldl >= 0) {
        if (setVal(paramsCopy, ['ldl', 'low-density', 'ldl-c'], ldl, 'Friedewald Formula: TC - HDL - (TG/5)')) {
          applied.push(`LDL-C (${ldl} mg/dL)`);
        }
      }
    }
  }

  // Non-HDL = Total Chol - HDL
  if (totalChol !== null && hdl !== null) {
    const nonHdl = Math.round(totalChol - hdl);
    if (setVal(paramsCopy, ['non-hdl', 'non hdl'], nonHdl, 'Calculated: Total Cholesterol - HDL')) {
      applied.push(`Non-HDL (${nonHdl} mg/dL)`);
    }

    // Chol / HDL Risk Ratio
    if (hdl > 0) {
      const cholHdlRatio = Number((totalChol / hdl).toFixed(2));
      if (setVal(paramsCopy, ['chol/hdl', 'cholesterol/hdl ratio', 'cardiac risk ratio'], cholHdlRatio, 'Desirable < 4.5')) {
        applied.push(`Chol/HDL (${cholHdlRatio})`);
      }
    }
  }

  // ==========================================
  // 4. CORRECTED CALCIUM (CA-I / Corrected Ca)
  // ==========================================
  // Corrected Ca = Total Ca + 0.8 * (4.0 - Serum Albumin)
  const totalCa = getVal(paramsCopy, ['calcium total', 'total calcium', 'calcium (total)', 'serum calcium', 'ca++']);
  const albumin = getVal(paramsCopy, ['serum albumin', 'albumin (serum)', 'albumin']);

  if (totalCa !== null && albumin !== null && albumin > 0) {
    const correctedCa = Number((totalCa + 0.8 * (4.0 - albumin)).toFixed(2));
    if (setVal(paramsCopy, ['corrected calcium', 'ca-i', 'calcium (corrected)', 'corrected ca'], correctedCa, 'Calculated: Total Ca + 0.8 × (4.0 - Albumin)')) {
      applied.push(`Corrected Ca (${correctedCa} mg/dL)`);
    }
  }

  // ==========================================
  // 5. ALBUMIN / CREATININE RATIO (ACR)
  // ==========================================
  // Microalbumin in urine (mg/L) and Urine Creatinine (mg/dL)
  // ACR (mg/g) = (Microalbumin mg/L / Urine Creatinine mg/dL) * 100
  const microalb = getVal(paramsCopy, ['microalbumin', 'urine albumin', 'albumin in urine']);
  const urineCreat = getVal(paramsCopy, ['urine creatinine', 'creatinine (urine)', 'creatinine urine']);

  if (microalb !== null && urineCreat !== null && urineCreat > 0) {
    const acr = Number(((microalb / urineCreat) * 100).toFixed(1));
    const acrNote = acr < 30 ? 'Normal (< 30 mg/g)' : acr <= 300 ? 'Microalbuminuria (30 - 300 mg/g)' : 'Macroalbuminuria / Clinical Proteinuria (> 300 mg/g)';
    if (setVal(paramsCopy, ['acr', 'albumin/creatinine ratio', 'albumin to creatinine ratio', 'microalbumin/creatinine'], acr, acrNote)) {
      applied.push(`ACR (${acr} mg/g)`);
    }
  }

  // ==========================================
  // 6. LIVER INDICES (Globulin, A/G Ratio, Indirect Bilirubin)
  // ==========================================
  const totalProtein = getVal(paramsCopy, ['total protein', 'protein total', 'total serum protein']);
  if (totalProtein !== null && albumin !== null) {
    const globulin = Number((totalProtein - albumin).toFixed(2));
    if (globulin >= 0) {
      if (setVal(paramsCopy, ['globulin', 'serum globulin'], globulin, 'Calculated: Total Protein - Albumin')) {
        applied.push(`Globulin (${globulin} g/dL)`);
      }

      if (globulin > 0) {
        const agRatio = Number((albumin / globulin).toFixed(2));
        if (setVal(paramsCopy, ['a/g ratio', 'albumin/globulin ratio', 'ag ratio'], agRatio, 'Normal: 1.2 - 2.2')) {
          applied.push(`A/G Ratio (${agRatio})`);
        }
      }
    }
  }

  // Bilirubin (Total - Direct = Indirect)
  const totalBilirubin = getVal(paramsCopy, ['total bilirubin', 'bilirubin total', 't. bili']);
  const directBilirubin = getVal(paramsCopy, ['direct bilirubin', 'bilirubin direct', 'd. bili']);
  if (totalBilirubin !== null && directBilirubin !== null) {
    const indirect = Number(Math.max(0, totalBilirubin - directBilirubin).toFixed(2));
    if (setVal(paramsCopy, ['indirect bilirubin', 'bilirubin indirect', 'ind. bili'], indirect, 'Calculated: Total Bilirubin - Direct Bilirubin')) {
      applied.push(`Indirect Bilirubin (${indirect} mg/dL)`);
    }
  }

  // AST / ALT (De Ritis Ratio)
  const alt = getVal(paramsCopy, ['alt', 'sgpt']);
  const ast = getVal(paramsCopy, ['ast', 'sgot']);
  if (alt !== null && ast !== null && alt > 0) {
    const deRitis = Number((ast / alt).toFixed(2));
    if (setVal(paramsCopy, ['ast/alt', 'sgot/sgpt', 'de ritis ratio'], deRitis, 'Normal < 1.0 (Elevated > 2.0 in alcoholic liver disease/cirrhosis)')) {
      applied.push(`AST/ALT Ratio (${deRitis})`);
    }
  }

  // ==========================================
  // 7. RENAL INDICES (BUN/Creatinine & eGFR)
  // ==========================================
  const serumCreat = getVal(paramsCopy, ['serum creatinine', 'creatinine serum', 's. creatinine', 'creatinine']);
  const serumBun = getVal(paramsCopy, ['bun', 'blood urea nitrogen']);
  const bloodUrea = getVal(paramsCopy, ['blood urea', 'urea (blood)', 'urea']);

  if (serumCreat !== null && serumCreat > 0) {
    const bunVal = serumBun !== null ? serumBun : (bloodUrea !== null ? bloodUrea / 2.14 : null);
    if (bunVal !== null) {
      const bunCrRatio = Number((bunVal / serumCreat).toFixed(1));
      if (setVal(paramsCopy, ['bun/creatinine ratio', 'bun/cr ratio'], bunCrRatio, 'Normal: 10 - 20')) {
        applied.push(`BUN/Cr Ratio (${bunCrRatio})`);
      }
    }

    // eGFR (CKD-EPI 2021)
    if (patientContext?.age && patientContext.age >= 18) {
      const age = patientContext.age;
      const isFemale = patientContext.gender === 'female';
      const k = isFemale ? 0.7 : 0.9;
      const a = isFemale ? -0.241 : -0.302;
      const fFactor = isFemale ? 1.012 : 1.0;
      const scrK = serumCreat / k;
      const egfr = Math.round(
        142 *
        Math.pow(Math.min(scrK, 1), a) *
        Math.pow(Math.max(scrK, 1), -1.2) *
        Math.pow(0.9938, age) *
        fFactor
      );

      let egfrStage = 'Stage 1 (Normal > 90)';
      if (egfr < 15) egfrStage = 'Stage 5 (Kidney Failure < 15)';
      else if (egfr < 30) egfrStage = 'Stage 4 (Severe 15-29)';
      else if (egfr < 60) egfrStage = 'Stage 3 (Moderate 30-59)';
      else if (egfr < 90) egfrStage = 'Stage 2 (Mild 60-89)';

      if (setVal(paramsCopy, ['egfr', 'ckd-epi', 'estimated gfr'], egfr, `CKD-EPI: ${egfrStage}`)) {
        applied.push(`eGFR (${egfr} mL/min/1.73m²)`);
      }
    }
  }

  // ==========================================
  // 8. IRON STUDIES (Transferrin Saturation & UIBC)
  // ==========================================
  const serumIron = getVal(paramsCopy, ['serum iron', 'iron (serum)', 'iron']);
  const tibc = getVal(paramsCopy, ['tibc', 'total iron binding capacity']);
  if (serumIron !== null && tibc !== null && tibc > 0) {
    const tsat = Math.round((serumIron / tibc) * 100);
    if (setVal(paramsCopy, ['transferrin saturation', 'tsat'], tsat, 'Calculated: (Iron / TIBC) × 100%')) {
      applied.push(`TSAT (${tsat}%)`);
    }

    const uibc = Math.round(tibc - serumIron);
    if (setVal(paramsCopy, ['uibc', 'unsaturated iron binding'], uibc, 'Calculated: TIBC - Serum Iron')) {
      applied.push(`UIBC (${uibc} µg/dL)`);
    }
  }

  // ==========================================
  // 9. SPERM DNA FRAGMENTATION INDEX (DFI)
  // ==========================================
  const smallHalo = getVal(paramsCopy, ['small halo']);
  const noHalo = getVal(paramsCopy, ['without halo', 'no halo', 'absent halo']);
  const degradedHalo = getVal(paramsCopy, ['degraded', 'ghost']);
  const modDfi = getVal(paramsCopy, ['moderate dfi']);
  const highDfiPop = getVal(paramsCopy, ['high dfi population']);

  let computedDfi: number | null = null;
  if (smallHalo !== null || noHalo !== null || degradedHalo !== null) {
    computedDfi = Number(((smallHalo || 0) + (noHalo || 0) + (degradedHalo || 0)).toFixed(1));
    if (setVal(paramsCopy, ['dna fragmentation index'], computedDfi, 'Calculated: Small Halo% + Without Halo% + Degraded%', patientContext?.profileCode)) {
      applied.push(`DFI (${computedDfi}%)`);
    }
  } else if (modDfi !== null || highDfiPop !== null) {
    computedDfi = Number(((modDfi || 0) + (highDfiPop || 0)).toFixed(1));
    if (setVal(paramsCopy, ['dna fragmentation index'], computedDfi, 'Calculated: Moderate DFI% + High DFI%', patientContext?.profileCode)) {
      applied.push(`DFI (${computedDfi}%)`);
    }
  } else {
    computedDfi = getVal(paramsCopy, ['dna fragmentation index']);
  }

  if (computedDfi !== null) {
    const intactCalc = Number(Math.max(0, 100 - computedDfi).toFixed(1));
    if (setVal(paramsCopy, ['intact sperm dna', 'intact double-stranded dna'], intactCalc, 'Calculated: 100% - DFI%', patientContext?.profileCode)) {
      applied.push(`Intact DNA (${intactCalc}%)`);
    }
  }

  return { updatedParams: paramsCopy, calculationsApplied: applied };
}

/**
 * Standard dropdown / pre-fill choices for physical and microscopic urinalysis,
 * stool examination, semen analysis, and microbiology.
 */
export const CLINICAL_PREFILL_OPTIONS: Record<string, string[]> = {
  // Urine Physical
  urineColor: [
    'Amber Yellow',
    'Pale Yellow',
    'Yellow',
    'Dark Yellow',
    'Red / Bloody',
    'Brown / Tea-colored',
    'Cloudy Yellow',
    'Milky',
    'Orange'
  ],
  urineAppearance: [
    'Clear',
    'Slightly Turbid (Hazy)',
    'Turbid',
    'Grossly Turbid'
  ],
  urineSpGr: ['1.005', '1.010', '1.015', '1.020', '1.025', '1.030'],
  urinePH: ['5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0'],

  // Chemical strip standard grades
  qualitativeGrade: [
    'Nil (Negative)',
    'Trace',
    '+ (+1)',
    '++ (+2)',
    '+++ (+3)',
    '++++ (+4)'
  ],

  // Microscopic quantities
  microscopicQuantities: [
    'Nil seen',
    'Rare',
    'Few',
    'Moderate',
    'Many',
    'Heavy / Overcrowded',
    'Sheets'
  ],

  // Pus Cells & RBCs typical ranges
  pusCellsRanges: [
    '0 - 2 / HPF',
    '2 - 4 / HPF',
    '4 - 6 / HPF',
    '6 - 8 / HPF',
    '8 - 10 / HPF',
    '10 - 15 / HPF',
    '15 - 20 / HPF',
    '20 - 30 / HPF',
    '30 - 50 / HPF',
    '50 - 75 / HPF',
    '75 - 100 / HPF',
    'Overcrowded / Sheets'
  ],

  rbcRanges: [
    '0 - 2 / HPF',
    '1 - 3 / HPF',
    '3 - 5 / HPF',
    '5 - 10 / HPF',
    '10 - 15 / HPF',
    '15 - 20 / HPF',
    '20 - 30 / HPF',
    '30 - 50 / HPF',
    '50 - 100 / HPF',
    'Dysmorphic RBCs Present',
    'Grossly Bloody'
  ],

  // Urine Crystals
  urineCrystals: [
    'Nil seen',
    'Calcium Oxalate (Few)',
    'Calcium Oxalate (+)',
    'Calcium Oxalate (++)',
    'Calcium Oxalate (+++)',
    'Uric Acid Crystals (Few)',
    'Uric Acid Crystals (+)',
    'Uric Acid Crystals (++)',
    'Triple Phosphate (+)',
    'Triple Phosphate (++)',
    'Amorphous Urates (Few)',
    'Amorphous Urates (+)',
    'Amorphous Urates (++)',
    'Amorphous Phosphates (+)',
    'Amorphous Phosphates (++)'
  ],

  // Urine Casts
  urineCasts: [
    'Nil seen',
    'Hyaline Casts (0-1 / LPF)',
    'Granular Casts (Few)',
    'WBC Casts Present',
    'RBC Casts Present',
    'Fatty Casts'
  ],

  // Stool Physical
  stoolColor: [
    'Brown',
    'Dark Brown',
    'Yellow',
    'Greenish',
    'Clay / Pale',
    'Black (Melena)',
    'Reddish / Bloody'
  ],
  stoolConsistency: [
    'Formed',
    'Semi-formed',
    'Soft',
    'Loose',
    'Watery / Diarrheal',
    'Hard'
  ],
  stoolMucus: ['Nil', 'Trace', '+ (+1)', '++ (+2)', '+++ (+3)'],
  stoolBlood: ['Nil', 'Trace', 'Gross Blood Present'],
  stoolOccultBlood: ['Negative', 'Positive'],

  // Stool Parasites & Protozoa
  stoolParasites: [
    'No parasites or ova seen',
    'Entamoeba histolytica (Trophozoite)',
    'Entamoeba histolytica (Cyst +)',
    'Entamoeba histolytica (Cyst ++)',
    'Entamoeba coli (Cyst +)',
    'Giardia lamblia (Trophozoite)',
    'Giardia lamblia (Cyst +)',
    'Giardia lamblia (Cyst ++)',
    'Blastocystis hominis (+)',
    'Blastocystis hominis (++)',
    'Enterobius vermicularis (Ova)',
    'Ascaris lumbricoides (Ova)',
    'Ancylostoma duodenale (Ova)',
    'Schistosoma mansoni (Ova)',
    'Hymenolepis nana (Ova)',
    'Fasciola hepatica (Ova)'
  ],

  // Semen WHO Parameters
  semenViscosity: ['Normal', 'Moderate', 'High'],
  semenLiquefaction: ['15 min', '20 min', '25 min', '30 min', 'Delayed (> 60 min)'],
  semenAgglutination: ['Nil', 'Isolated', 'Moderate', 'Significant'],

  // Culture Isolated Organisms
  cultureOrganisms: [
    'No bacterial growth after 48 hrs of incubation',
    'Escherichia coli (E. coli)',
    'Klebsiella pneumoniae',
    'Pseudomonas aeruginosa',
    'Staphylococcus aureus (MSSA)',
    'Staphylococcus aureus (MRSA)',
    'Staphylococcus epidermidis (CoNS)',
    'Staphylococcus saprophyticus',
    'Streptococcus pyogenes (Group A)',
    'Streptococcus agalactiae (Group B)',
    'Streptococcus pneumoniae',
    'Enterococcus faecalis',
    'Enterococcus faecium (VRE)',
    'Proteus mirabilis',
    'Proteus vulgaris',
    'Acinetobacter baumannii',
    'Enterobacter cloacae',
    'Serratia marcescens',
    'Salmonella typhi',
    'Candida albicans',
    'Mixed bacterial flora (Contamination)'
  ],

  // Culture Growth Count
  cultureGrowthCounts: [
    'No Growth',
    '< 10,000 CFU/mL (Not Significant)',
    '10,000 - 50,000 CFU/mL',
    '50,000 - 100,000 CFU/mL',
    '> 100,000 CFU/mL (Significant Bacteriuria)'
  ],

  // Antibiotics Sensitivity
  antibioticSensitivity: [
    'Sensitive ( S )',
    'Intermediate ( I )',
    'Resistant ( R )'
  ],

  // Common Antibiotics List
  antibioticsList: [
    'Amoxicillin / Clavulanate (Augmentin)',
    'Ampicillin / Sulbactam (Unasyn)',
    'Piperacillin / Tazobactam (Tazocin)',
    'Cefuroxime (Zinnat)',
    'Ceftriaxone (Rocephin)',
    'Cefotaxime (Claforan)',
    'Ceftazidime (Fortum)',
    'Cefepime (Maxipime)',
    'Cefoperazone / Sulbactam',
    'Imipenem (Tienam)',
    'Meropenem (Meronem)',
    'Ertapenem (Invanz)',
    'Amikacin (Amikin)',
    'Gentamicin (Garamycin)',
    'Ciprofloxacin (Cipro)',
    'Levofloxacin (Tavanic)',
    'Moxifloxacin (Avelox)',
    'Nitrofurantoin (Macrodantin)',
    'Fosfomycin (Monuril)',
    'Trimethoprim / Sulfamethoxazole (Bactrim)',
    'Vancomycin',
    'Linezolid (Zyvox)',
    'Teicoplanin (Targocid)',
    'Colistin (Colimycin)',
    'Tigecycline (Tygacil)',
    'Clindamycin (Dalacin C)',
    'Azithromycin (Zithromax)',
    'Doxycycline (Vibramycin)'
  ]
};
