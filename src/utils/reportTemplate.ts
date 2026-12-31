import { LabReport, LabInfo, TestParameter, TestProfile } from '../types';
import { formatReferenceDisplay } from './cbcCalculator';
import { formatGenderEn } from './calculator';
import { DEFAULT_STAFF } from '../data/labCatalog';
import { DISEASE_ILLUSTRATIONS } from '../data/diseaseIllustrations';
import { isOgttProfile, extractOgttData, generateOgttSvgChart, generateOgttProtocolHtml } from './ogttEngine';
import { isCBCProfile, extractCBCData, generateCbcRbcSvgChart, generateCbcPltSvgChart } from './cbcEngine';
import { isDfiProfile, extractDfiData, generateDfiSvgChart, generateDfiProtocolHtml } from './dfiEngine';
import { resolveHandwrittenSignatureSrc } from '../assets/signatureImages';
import { buildInvoiceMarkup } from './invoiceExporter';
import { buildReportInvoicePayload, type ReportRenderOptions } from './reportInvoiceBuilder';
import { getRtLogoHtml, OFFICIAL_MAIN_ADDRESS_AR, resolveLockedMainAddress } from './rtLogoAssets';

export type { ReportRenderOptions };

/**
 * Single source of truth for the patient-facing report.
 * Used by: print window, PDF export, on-screen preview.
 * English only, LTR.
 * Table Columns strictly: Test | Result | Unit | Flags | References
 */

export const BRAND = {
  red: '#881337', // Dark Crimson / Burgundy
  redDark: '#4c0519',
  redSoft: '#fff1f2',
  navy: '#0f172a', // Deep Slate / Navy
  navyBlue: '#1e3a8a', // Royal Navy Blue
  navySoft: '#f8fafc',
  ink: '#0f172a',
  muted: '#64748b',
  line: '#e2e8f0',
  high: '#b91c1c',
  low: '#1d4ed8',
  critical: '#991b1b',
};

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g;


/** Comprehensive mapping of Arabic staff names to official Latin/English format */
const KNOWN_STAFF_MAP: Record<string, string> = {
  'د/ عمر فؤاد القاضي': 'Dr. Omar Fouad El-Kady',
  'عمر فؤاد القاضي': 'Dr. Omar Fouad El-Kady',
  'أ/ سارة إبراهيم الشربيني': 'Sara Ibrahim El-Sherbiny',
  'سارة إبراهيم الشربيني': 'Sara Ibrahim El-Sherbiny',
  'أ.د. رامي مختار': 'Prof. Dr. Rami Mokhtar',
  'د. رامي مختار': 'Prof. Dr. Rami Mokhtar',
  'د/ رامي مختار': 'Prof. Dr. Rami Mokhtar',
  'رامي مختار': 'Prof. Dr. Rami Mokhtar',
  'د/ آية محمود الباز': 'Dr. Aya Mahmoud El-Baz',
  'آية محمود الباز': 'Dr. Aya Mahmoud El-Baz',
  'د/ كريم حسن الديب': 'Dr. Karim Hassan El-Deeb',
  'كريم حسن الديب': 'Dr. Karim Hassan El-Deeb',
  'د/ هبة الشناوي': 'Dr. Heba El-Shennawy',
  'هبة الشناوي': 'Dr. Heba El-Shennawy',
  'د. هبة الشناوي': 'Dr. Heba El-Shennawy',
  'د/ دعاء الشافعي': 'Dr. Doaa El-Shafei',
  'دعاء الشافعي': 'Dr. Doaa El-Shafei',
  'د/ مصطفى العوضي': 'Dr. Mostafa El-Awady',
  'مصطفى العوضي': 'Dr. Mostafa El-Awady',
  'د. مصطفى العوضي': 'Dr. Mostafa El-Awady',
  'د/ سامح عبد الرازق': 'Dr. Sameh Abdel Razek',
  'سامح عبد الرازق': 'Dr. Sameh Abdel Razek',
  'مني احمد': 'Chemist Mona Ahmed',
  'منى احمد': 'Chemist Mona Ahmed',
  'رحاب على': 'Dr. Rehab Ali',
  'رحاب علي': 'Dr. Rehab Ali',
  'ماجد حسني الشرقاوي': 'Maged Hosny El-Sharkawy',
  'أ/ ماجد حسني الشرقاوي': 'Maged Hosny El-Sharkawy',
  'أحمد فتحي الجمال': 'Ahmed Fathy El-Gammal',
  'أ/ أحمد فتحي الجمال': 'Ahmed Fathy El-Gammal'
};

const COMMON_AR_NAMES: Record<string, string> = {
  'محمد': 'Mohamed', 'أحمد': 'Ahmed', 'محمود': 'Mahmoud', 'علي': 'Ali', 'على': 'Ali',
  'إبراهيم': 'Ibrahim', 'خالد': 'Khaled', 'طارق': 'Tarek', 'مصطفى': 'Mostafa',
  'حسن': 'Hassan', 'حسين': 'Hussein', 'عمر': 'Omar', 'عمرو': 'Amr', 'يوسف': 'Youssef',
  'سارة': 'Sara', 'هبة': 'Heba', 'منى': 'Mona', 'مني': 'Mona', 'رحاب': 'Rehab',
  'آية': 'Aya', 'دعاء': 'Doaa', 'فاطمة': 'Fatma', 'مريم': 'Mariam', 'نور': 'Nour',
  'سامح': 'Sameh', 'ماجد': 'Maged', 'كريم': 'Karim', 'رامي': 'Rami', 'مختار': 'Mokhtar',
  'الشناوي': 'El-Shennawy', 'العوضي': 'El-Awady', 'القاضي': 'El-Kady', 'الشربيني': 'El-Sherbiny',
  'الباز': 'El-Baz', 'الديب': 'El-Deeb', 'الشافعي': 'El-Shafei', 'الشرقاوي': 'El-Sharkawy',
  'الجمال': 'El-Gammal'
};

/** Intelligently resolves or transliterates staff name into clean printable Latin/Arabic */
export function formatStaffName(raw?: string | null, fallback = ''): string {
  if (!raw) return fallback;
  const str = String(raw).trim();
  if (!str) return fallback;

  if (KNOWN_STAFF_MAP[str]) return KNOWN_STAFF_MAP[str];

  // Specific key doctors & staff check
  if (str.includes('رامي') && str.includes('مختار')) return 'Prof. Dr. Rami Mokhtar';
  if (str.includes('هبة') && str.includes('الشناوي')) return 'Dr. Heba El-Shennawy';
  if (str.includes('مصطفى') && str.includes('العوضي')) return 'Dr. Mostafa El-Awady';
  if (str.includes('عمر') && (str.includes('القاضي') || str.includes('فؤاد'))) return 'Dr. Omar Fouad El-Kady';
  if (str.includes('سارة') && str.includes('الشربيني')) return 'Sara Ibrahim El-Sherbiny';
  if (str.includes('رحاب') && (str.includes('على') || str.includes('علي'))) return 'Dr. Rehab Ali';
  if ((str.includes('منى') || str.includes('مني')) && str.includes('احمد')) return 'Chemist Mona Ahmed';
  if (str.includes('آية') && str.includes('الباز')) return 'Dr. Aya Mahmoud El-Baz';
  if (str.includes('كريم') && str.includes('الديب')) return 'Dr. Karim Hassan El-Deeb';
  if (str.includes('دعاء') && str.includes('الشافعي')) return 'Dr. Doaa El-Shafei';
  if (str.includes('سامح') && str.includes('عبد الرازق')) return 'Dr. Sameh Abdel Razek';
  if (str.includes('ماجد') && str.includes('الشرقاوي')) return 'Maged Hosny El-Sharkawy';
  if (str.includes('أحمد') && str.includes('الجمال')) return 'Ahmed Fathy El-Gammal';

  // Check if string contains existing clean Latin text
  const latinPart = str
    .replace(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g, '')
    .replace(/^[\s\-–—•|/,:]+|[\s\-–—•|/,:]+$/g, '')
    .trim();
  if (latinPart.length >= 3 && /[a-zA-Z]/.test(latinPart)) {
    return latinPart;
  }

  // Transliterate Arabic doctor names
  let prefix = '';
  let cleanName = str;
  if (/^أ\.د\./.test(cleanName)) { prefix = 'Prof. Dr. '; cleanName = cleanName.replace(/^أ\.د\.\s*/, ''); }
  else if (/^(د\.|د\/)/.test(cleanName)) { prefix = 'Dr. '; cleanName = cleanName.replace(/^(د\.|د\/)\s*/, ''); }
  else if (/^(كيميائي|كيميائية)/.test(cleanName)) { prefix = 'Chemist '; cleanName = cleanName.replace(/^(كيميائي|كيميائية)\s*/, ''); }
  else if (/^(أ\.|أ\/)/.test(cleanName)) { prefix = ''; cleanName = cleanName.replace(/^(أ\.|أ\/)\s*/, ''); }

  if (cleanName.includes('-')) {
    cleanName = cleanName.split('-')[0].trim();
  }

  const words = cleanName.split(/\s+/);
  const translatedWords = words.map(w => COMMON_AR_NAMES[w] || w);
  const joined = translatedWords.join(' ');
  
  if (joined && /[a-zA-Z]/.test(joined)) {
    return (prefix + joined).trim();
  }

  return str || fallback;
}

/** Resolves official job titles into standard clinical English */
export function formatStaffTitle(raw?: string | null, defaultTitle = ''): string {
  if (!raw) return defaultTitle;
  const str = String(raw).trim();
  if (!str) return defaultTitle;

  if (KNOWN[str]) return KNOWN[str];

  if (str.includes('باثولوج') || str.includes('قصر العيني') || str.includes('patholog')) {
    return 'Consultant Clinical Pathologist - Kasr Al Ainy';
  }
  if (str.includes('جودة') || str.includes('تنفيذي') || str.includes('quality') || str.includes('audit')) {
    return 'Quality Assurance & Operations Manager';
  }
  if (str.includes('كيمياء') || str.includes('كيميائ') || str.includes('chemist')) {
    return 'Senior Clinical Chemist';
  }
  if (str.includes('مالي') || str.includes('حسابات') || str.includes('CFO')) {
    return 'Chief Financial Officer (CFO)';
  }
  if (str.includes('موارد بشرية') || str.includes('HR')) {
    return 'Human Resources Director';
  }

  const latinPart = str
    .replace(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g, '')
    .replace(/^[\s\-–—•|/,:]+|[\s\-–—•|/,:]+$/g, '')
    .trim();
  if (latinPart.length >= 3 && /[a-zA-Z]/.test(latinPart)) {
    return latinPart;
  }

  return str || defaultTitle;
}



/** Known Arabic staff names/titles already saved in older data -> English. */
const KNOWN: Record<string, string> = {
  "د/ عمر فؤاد القاضي": "Dr. Omar Fouad El-Kady",
  "أ/ سارة إبراهيم الشربيني": "Sara Ibrahim El-Sherbiny",
  "أ.د. رامي مختار": "Prof. Dr. Rami Mokhtar",
  "د/ آية محمود الباز": "Dr. Aya Mahmoud El-Baz",
  "د/ كريم حسن الديب": "Dr. Karim Hassan El-Deeb",
  "د/ هبة الشناوي": "Dr. Heba El-Shennawy",
  "د/ دعاء الشافعي": "Dr. Doaa El-Shafei",
  "د/ مصطفى العوضي": "Dr. Mostafa El-Awady",
  "د/ سامح عبد الرازق": "Dr. Sameh Abdel Razek",
  "أخصائي أول كيمياء إكلينيكية وهرمونات": "Senior Clinical Chemist - Hormones",
  "مدير العمليات وضبط الجودة الإدارية": "Operations & Quality Manager",
  "استشاري الباثولوجيا الإكلينيكية والكيميائية - كلية طب قصر العيني": "Consultant Clinical Pathologist - Kasr Al Ainy",
  "استشاري الباثولوجيا الإكلينيكية - قصر العيني": "Consultant Clinical Pathologist - Kasr Al Ainy",
  "أخصائية أمراض الدم والمناعة والمزارع": "Specialist - Hematology, Immunology & Cultures",
  "كيميائي تحاليل طبية وتشخيصية": "Medical Laboratory Chemist",
  "كيميائية تحاليل وفحوصات فورية": "Laboratory Chemist - STAT Testing",
  "مدير العمليات والجودة الإدارية": "Operations & Quality Manager",
  "مراجع ومراقب جودة التحاليل الإكلينيكية": "Clinical Quality Reviewer",
  "استشاري مراجعة التحاليل وضبط المعايرة": "Consultant - Result Review & Calibration",
  "استشاري أمراض الدم والباثولوجيا الإكلينيكية": "Consultant Hematologist & Clinical Pathologist",
};

/** Remove Arabic characters while preserving multi-line newlines for multi-value reference ranges. */
export function latin(input?: string | null, fallback = ''): string {
  if (!input) return fallback;
  const raw = String(input);
  if (!raw.trim()) return fallback;
  const trimmedSingle = raw.trim();
  if (/ميدان المساح[ةه]|شارع الملك فيصل|الملك فيصل/i.test(trimmedSingle)) {
    return OFFICIAL_MAIN_ADDRESS_AR;
  }
  if (/بهتيم|العزب[ىي]|برج صيدلي|شبرا الخيم[ةه]/i.test(trimmedSingle)) {
    return OFFICIAL_MAIN_ADDRESS_AR;
  }
  if (KNOWN[trimmedSingle]) return KNOWN[trimmedSingle];
  if (KNOWN_STAFF_MAP[trimmedSingle]) return KNOWN_STAFF_MAP[trimmedSingle];

  const lines = raw.split(/\r?\n/).map(line => {
    const t = line.trim();
    if (!t) return '';
    if (KNOWN[t]) return KNOWN[t];
    if (KNOWN_STAFF_MAP[t]) return KNOWN_STAFF_MAP[t];
    const cleaned = t
      .replace(ARABIC, '')
      .replace(/\(\s*\)/g, '')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/^[\s\-–—•|/,:]+|[\s\-–—•|/,:]+$/g, '')
      .trim();
    if (!cleaned || /^[\s.\-–—•|/,:]+$/.test(cleaned)) {
      return '';
    }
    return cleaned;
  }).filter(Boolean);

  if (lines.length === 0) {
    return formatStaffName(trimmedSingle, trimmedSingle) || fallback;
  }
  return lines.join('\n') || fallback;
}

const esc = (s: unknown): string =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * Official RT Diagnostic Laboratories vector logo
 * High resolution, clinical shield with microscope and RT monogram
 */
export function rtLogoSvg(size = 56, customLogoUrl?: string): string {
  return getRtLogoHtml(size, customLogoUrl, 'color');
}

type FlagKind = 'N' | 'H' | 'L' | 'CH' | 'CL' | 'A' | '';

function flagKind(p: TestParameter): FlagKind {
  switch (p.flag) {
    case 'HIGH': return 'H';
    case 'LOW': return 'L';
    case 'PANIC_HIGH': return 'CH';
    case 'PANIC_LOW': return 'CL';
    case 'ABNORMAL': return 'A';
    case 'NORMAL': return 'N';
    default: return '';
  }
}

function flagCell(k: FlagKind): string {
  switch (k) {
    case 'H': return `<span class="flag-tag flag-high">HIGH</span>`;
    case 'L': return `<span class="flag-tag flag-low">LOW</span>`;
    case 'CH': return `<span class="flag-tag flag-panic">CRITICAL ▲</span>`;
    case 'CL': return `<span class="flag-tag flag-panic">CRITICAL ▼</span>`;
    case 'A': return `<span class="flag-tag flag-abnormal">ABNORMAL</span>`;
    case 'N': return `<span class="flag-tag flag-normal">NORMAL</span>`;
    default: return `<span class="flag-none">—</span>`;
  }
}

function ageText(age: number, unit: string): string {
  const u = unit === 'years' ? 'Yrs' : unit === 'months' ? 'Mths' : 'Days';
  return `${age} ${u}`;
}

function fmtDate(d?: string): string {
  if (!d) return '—';
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  const date = dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = dt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${date} ${time}`;
}

export const REPORT_CSS = `
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  /* Mayo Clinic Laboratories International Clinical Report Typography System */
  .rt-root, .rt-root * {
    font-family: 'IBM Plex Sans', 'IBM Plex Sans Arabic', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
  }
  .rt-root {
    color: #0f172a;
    font-size: 11px;
    line-height: 1.48;
    letter-spacing: -0.004em;
    direction: ltr;
    text-align: left;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    font-variant-numeric: tabular-nums lining-nums;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .rt-page {
    width: 210mm;
    height: 297mm;
    min-height: 297mm;
    max-height: 297mm;
    overflow: hidden;
    background: #ffffff;
    margin: 0 auto;
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 9mm 13mm 8mm;
    page-break-after: always;
    break-after: page;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .rt-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .rt-page-inner {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    transform-origin: top left;
  }

  /* Automatic density tiers so single-profile reports (even large panels like CBC) fit on 1 A4 page cleanly */
  .rt-page.rt-dense-1 .rt-head { padding: 2mm 0 2.5mm; }
  .rt-page.rt-dense-1 .rt-patient { margin: 2.8mm 0 2.5mm; padding: 2.2mm 3.5mm; gap: 4px 10px; }
  .rt-page.rt-dense-1 .rt-title { margin: 1mm 0 2mm; padding: 1.2mm 2.8mm; }
  .rt-page.rt-dense-1 .rt-table thead th { padding: 5.5px 8px; font-size: 9.8px; }
  .rt-page.rt-dense-1 .rt-table tbody td { padding: 4px 8px; font-size: 10.5px; }
  .rt-page.rt-dense-1 .rt-table td.test { font-size: 10.8px; }
  .rt-page.rt-dense-1 .rt-table td.result { font-size: 11px; }
  .rt-page.rt-dense-1 .rt-table td.ref { font-size: 9.8px; }
  .rt-page.rt-dense-1 .rt-diag-panel,
  .rt-page.rt-dense-1 .rt-note,
  .rt-page.rt-dense-1 .rt-film,
  .rt-page.rt-dense-1 .rt-rec,
  .rt-page.rt-dense-1 .rt-atlas { margin-top: 2mm; margin-bottom: 1mm; padding: 2mm 3mm; }
  .rt-page.rt-dense-1 .rt-sign { margin-top: 2.5mm; padding-top: 1.5mm; gap: 3mm; }
  .rt-page.rt-dense-1 .rt-sign .sig-handwritten { height: 10mm; }
  .rt-page.rt-dense-1 .rt-sign .sig-img { max-height: 9.5mm; }
  .rt-page.rt-dense-1 .rt-foot { margin-top: 2mm; padding-top: 1.5mm; }

  .rt-page.rt-dense-2 { padding: 7.5mm 12mm 6.5mm; }
  .rt-page.rt-dense-2 .rt-topbar { height: 3.5mm; }
  .rt-page.rt-dense-2 .rt-head { padding: 1.5mm 0 2mm; }
  .rt-page.rt-dense-2 .rt-brand h1 { font-size: 16.5px; }
  .rt-page.rt-dense-2 .rt-patient { margin: 2mm 0 2mm; padding: 1.8mm 3mm; gap: 3px 8px; }
  .rt-page.rt-dense-2 .rt-patient label { font-size: 7.5px; }
  .rt-page.rt-dense-2 .rt-patient span.v { font-size: 10px; }
  .rt-page.rt-dense-2 .rt-patient span.v.name { font-size: 11.5px; }
  .rt-page.rt-dense-2 .rt-title { margin: 0.8mm 0 1.5mm; padding: 1mm 2.5mm; }
  .rt-page.rt-dense-2 .rt-title h2 { font-size: 11.5px; }
  .rt-page.rt-dense-2 .rt-table thead th { padding: 4px 6px; font-size: 9px; }
  .rt-page.rt-dense-2 .rt-table tbody td { padding: 2.3px 6px; font-size: 9.4px; line-height: 1.25; }
  .rt-page.rt-dense-2 .rt-table td.test { font-size: 9.6px; }
  .rt-page.rt-dense-2 .rt-table td.test small { display: inline; margin-left: 4px; font-size: 7.8px; }
  .rt-page.rt-dense-2 .rt-table td.result { font-size: 9.8px; padding: 1px 4px; }
  .rt-page.rt-dense-2 .rt-table td.unit { font-size: 8.8px; }
  .rt-page.rt-dense-2 .rt-table td.ref { font-size: 8.6px; line-height: 1.2; }
  .rt-page.rt-dense-2 .flag-tag { font-size: 7.5px; padding: 1px 4px; }
  .rt-page.rt-dense-2 .rt-diag-panel,
  .rt-page.rt-dense-2 .rt-note,
  .rt-page.rt-dense-2 .rt-film,
  .rt-page.rt-dense-2 .rt-rec,
  .rt-page.rt-dense-2 .rt-atlas { margin-top: 1.5mm; margin-bottom: 0.8mm; padding: 1.6mm 2.5mm; font-size: 9px; }
  .rt-page.rt-dense-2 .rt-note p { font-size: 9px; line-height: 1.35; }
  .rt-page.rt-dense-2 .rt-spacer { min-height: 2mm; }
  .rt-page.rt-dense-2 .rt-sign { margin-top: 1.5mm; padding-top: 1mm; gap: 2.5mm; }
  .rt-page.rt-dense-2 .rt-sign .sig-handwritten { height: 8.5mm; }
  .rt-page.rt-dense-2 .rt-sign .sig-img { max-height: 8mm; }
  .rt-page.rt-dense-2 .rt-sign .role { font-size: 8.5px; }
  .rt-page.rt-dense-2 .rt-sign .nm { font-size: 9.5px; }
  .rt-page.rt-dense-2 .rt-sign .tt { font-size: 7.5px; }
  .rt-page.rt-dense-2 .rt-sign .lic { font-size: 7px; }
  .rt-page.rt-dense-2 .rt-sign .stamp-box { padding: 1px 5px; font-size: 6.5px; margin-top: 1mm; }
  .rt-page.rt-dense-2 .rt-foot { margin-top: 1.5mm; padding-top: 1mm; font-size: 8px; }
  
  /* Top decorative dual-tone clinical bar */
  .rt-topbar {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 4.5mm;
    background: linear-gradient(90deg, ${BRAND.red} 0%, #be123c 45%, ${BRAND.navyBlue} 45%, ${BRAND.navy} 100%);
  }

  /* Header Section */
  .rt-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 3mm 0 3.5mm;
    border-bottom: 2px solid ${BRAND.navy};
  }
  .rt-brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .rt-brand h1 {
    margin: 0;
    font-size: 19px;
    font-weight: 900;
    color: ${BRAND.red};
    letter-spacing: -0.02em;
    line-height: 1.15;
  }
  .rt-brand .sub {
    font-size: 10px;
    color: ${BRAND.navyBlue};
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    margin-top: 2px;
  }
  .rt-brand .accred {
    font-size: 9px;
    color: ${BRAND.muted};
    font-weight: 500;
  }
  .rt-contact {
    text-align: right;
    font-size: 9.5px;
    color: ${BRAND.muted};
    line-height: 1.5;
  }
  .rt-contact strong {
    color: ${BRAND.navy};
    font-weight: 700;
  }

  /* Patient Details Grid */
  .rt-patient {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px 14px;
    margin: 4.5mm 0 4mm;
    padding: 3mm 4mm;
    background: ${BRAND.navySoft};
    border-radius: 6px;
    border: 1px solid ${BRAND.line};
    border-left: 4px solid ${BRAND.red};
  }
  .rt-patient .f { min-width: 0; }
  .rt-patient .f.wide { grid-column: span 2; }
  .rt-patient label {
    display: block;
    font-size: 9px;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: #334155;
    font-weight: 800;
    margin-bottom: 1.5px;
  }
  .rt-patient span.v {
    display: block;
    font-size: 12px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }
  .rt-patient span.v.name {
    font-size: 14.5px;
    font-weight: 900;
    color: ${BRAND.navy};
  }
  .rt-patient .f-ar, .rt-patient .f-ar * {
    font-family: 'IBM Plex Sans Arabic', 'IBM Plex Sans', sans-serif !important;
    letter-spacing: 0 !important;
    text-transform: none !important;
  }
  .rt-patient .f-ar label {
    font-size: 9.5px;
    font-weight: 800;
    color: ${BRAND.navyBlue};
  }

  /* Profile Title Bar */
  .rt-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 1.5mm 0 3mm;
    padding: 1.5mm 3mm;
    background: #f1f5f9;
    border-left: 3px solid ${BRAND.navyBlue};
    border-radius: 4px;
  }
  .rt-title h2 {
    margin: 0;
    font-size: 13px;
    font-weight: 800;
    color: ${BRAND.navy};
    letter-spacing: 0.03em;
  }
  .rt-title .meta {
    font-size: 10px;
    font-weight: 600;
    color: ${BRAND.muted};
  }

  /* EXACT TABLE ORDER: Test / result / unit / flags / references / (visual gauge) */
  table.rt-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin-top: 1.5mm;
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    overflow: hidden;
  }
  .rt-table thead th {
    text-align: left;
    font-size: 9.2px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #ffffff;
    background: #003b71;
    padding: 7.5px 10px;
    border-bottom: 2px solid ${BRAND.red};
  }
  .rt-table thead th:first-child {
    border-top-left-radius: 2px;
  }
  .rt-table thead th:last-child {
    border-top-right-radius: 2px;
  }
  .rt-table th.c-test { width: 32%; }
  .rt-table th.c-result { width: 18%; }
  .rt-table th.c-unit { width: 14%; }
  .rt-table th.c-flag { width: 12%; text-align: center; }
  .rt-table th.c-ref { width: 24%; }
  .rt-table th.c-chart { display: none; }

  /* When visual chart / gauge column is active */
  .rt-table.has-chart th.c-test { width: 29%; }
  .rt-table.has-chart th.c-result { width: 16%; }
  .rt-table.has-chart th.c-unit { width: 11%; }
  .rt-table.has-chart th.c-flag { width: 12%; text-align: center; }
  .rt-table.has-chart th.c-ref { width: 17%; }
  .rt-table.has-chart th.c-chart { width: 15%; text-align: center; display: table-cell; }

  .rt-table tbody td {
    padding: 6.5px 10px;
    border-bottom: 1px solid #d5dce4;
    vertical-align: middle;
    font-size: 11px;
    line-height: 1.4;
  }
  .rt-table tbody tr {
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .rt-table tbody tr:nth-child(even) td {
    background: #f8fafc;
  }
  .rt-table tbody tr:hover td {
    background: #f1f5f9;
  }
  .rt-table td.test {
    font-weight: 600;
    color: #0f172a;
    font-size: 11.2px;
    letter-spacing: -0.005em;
  }
  .rt-table td.test small {
    display: block;
    font-weight: 500;
    font-size: 8.6px;
    color: #52606d;
    margin-top: 1px;
  }
  .rt-table td.result {
    font-family: 'IBM Plex Mono', 'IBM Plex Sans', monospace;
    font-variant-numeric: tabular-nums lining-nums;
    font-size: 11.8px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.01em;
  }
  .rt-table td.result.h {
    color: #991b1b;
    background: #fef2f2;
    border-radius: 3px;
    padding: 2px 6px;
    display: inline-block;
  }
  .rt-table td.result.l {
    color: #003b71;
    background: #eff6ff;
    border-radius: 3px;
    padding: 2px 6px;
    display: inline-block;
  }
  .rt-table td.result.c {
    color: #ffffff;
    background: #991b1b;
    border-radius: 3px;
    padding: 2px 6px;
    display: inline-block;
    font-weight: 700;
  }
  .rt-table td.unit {
    color: #334e68;
    font-size: 10px;
    font-family: 'IBM Plex Sans', 'IBM Plex Mono', sans-serif;
    font-weight: 500;
  }
  .rt-table td.flag {
    text-align: center;
  }
  .rt-table td.ref {
    color: #243b53;
    font-size: 9.8px;
    font-weight: 500;
    font-family: 'IBM Plex Mono', 'IBM Plex Sans', monospace;
    font-variant-numeric: tabular-nums lining-nums;
    white-space: pre-line;
    line-height: 1.42;
    word-break: break-word;
  }
  .rt-table td.gauge-col {
    text-align: center;
  }

  /* Flags styling: clean, high contrast badges */
  .flag-tag {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.05em;
    padding: 2px 7px;
    border-radius: 4px;
    display: inline-block;
    text-align: center;
  }
  .flag-high {
    background: #fee2e2;
    color: #991b1b;
    border: 1px solid #fca5a5;
  }
  .flag-low {
    background: #dbeafe;
    color: #1e40af;
    border: 1px solid #bfdbfe;
  }
  .flag-panic {
    background: #991b1b;
    color: #ffffff;
    font-weight: 900;
    box-shadow: 0 1px 3px rgba(153, 27, 27, 0.4);
  }
  .flag-abnormal {
    background: #fef3c7;
    color: #b45309;
    border: 1px solid #fde68a;
  }
  .flag-normal {
    color: #065f46;
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    font-weight: 700;
  }
  .flag-none {
    color: #94a3b8;
  }

  /* Inline mini-gauge range bar */
  .rt-gauge-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 85px;
    margin: 0 auto;
  }
  .rt-gauge-track {
    position: relative;
    width: 100%;
    height: 7px;
    border-radius: 4px;
    background: #e2e8f0;
    display: flex;
    overflow: hidden;
    border: 1px solid #cbd5e1;
  }
  .rt-gauge-seg.low { width: 25%; height: 100%; background: #fed7aa; }
  .rt-gauge-seg.norm { width: 50%; height: 100%; background: #86efac; }
  .rt-gauge-seg.high { width: 25%; height: 100%; background: #fca5a5; }
  .rt-gauge-pin {
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 9px;
    height: 9px;
    border-radius: 50%;
    border: 1.5px solid #ffffff;
    box-shadow: 0 1px 3px rgba(0,0,0,0.5);
  }
  .rt-gauge-labels {
    display: flex;
    justify-content: space-between;
    width: 100%;
    font-size: 7px;
    color: #64748b;
    font-weight: 700;
    margin-top: 1px;
    font-family: 'IBM Plex Sans', sans-serif;
  }

  /* CBC Diagnostic Visual Panel */
  .cbc-visual-panel {
    margin-top: 3.5mm;
    padding: 3mm 4mm;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .cbc-visual-panel h3 {
    margin: 0 0 2mm;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 0.04em;
    color: #0e2747;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5px solid #cbd5e1;
    padding-bottom: 1.5mm;
  }
  .cbc-diff-bar {
    display: flex;
    height: 14px;
    border-radius: 5px;
    overflow: hidden;
    box-shadow: inset 0 1px 2px rgba(0,0,0,0.15);
    border: 1px solid #94a3b8;
    margin: 2mm 0 1.5mm;
  }
  .cbc-diff-seg {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 8px;
    font-weight: 800;
    color: #ffffff;
    overflow: hidden;
    white-space: nowrap;
  }
  .cbc-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 8.5px;
    font-weight: 700;
    color: #334155;
    margin-top: 1.5mm;
  }
  .cbc-legend-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .cbc-legend-dot {
    width: 8px;
    height: 8px;
    border-radius: 2px;
  }
  .cbc-indices-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px 10px;
    margin-top: 2.5mm;
    padding-top: 2mm;
    border-top: 1px dashed #cbd5e1;
  }
  .cbc-index-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 4px;
    padding: 4px 6px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .cbc-index-label {
    font-size: 8px;
    font-weight: 700;
    color: #475569;
  }
  .cbc-index-val {
    font-size: 11px;
    font-weight: 900;
    font-family: 'IBM Plex Mono', monospace;
    color: #0f172a;
    margin: 1px 0;
  }
  .flag-none {
    color: #94a3b8;
  }

  /* Diagnostic Visual Panels (Applicable across all profiles) */
  .rt-diag-panel {
    margin-top: 3mm;
    margin-bottom: 2mm;
    padding: 2.5mm 3.5mm;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .rt-diag-panel h3 {
    margin: 0 0 1.5mm;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.03em;
    color: #0e2747;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1.5px solid #cbd5e1;
    padding-bottom: 1mm;
  }
  .rt-diag-grid-4 {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 5px 8px;
    margin-top: 1.5mm;
  }
  .rt-diag-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5px 8px;
    margin-top: 1.5mm;
  }
  .rt-diag-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 6px 10px;
    margin-top: 1.5mm;
  }
  .rt-diag-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 4px;
    padding: 3.5px 6px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .rt-diag-card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8px;
    font-weight: 700;
    color: #475569;
  }
  .rt-diag-val {
    font-size: 11px;
    font-weight: 900;
    font-family: 'IBM Plex Mono', monospace;
    color: #0f172a;
    margin: 1px 0;
  }
  .rt-diag-sub {
    font-size: 7.5px;
    color: #64748b;
    font-weight: 500;
  }
  .rt-diag-badge {
    font-size: 7.5px;
    font-weight: 800;
    padding: 1px 4px;
    border-radius: 3px;
  }
  .rt-diag-badge.opt { background: #dcfce7; color: #15803d; }
  .rt-diag-badge.warn { background: #fef3c7; color: #b45309; }
  .rt-diag-badge.alert { background: #fee2e2; color: #b91c1c; }
  .rt-diag-badge.panic { background: #991b1b; color: #ffffff; }
  .rt-diag-badge.info { background: #eff6ff; color: #1e40af; }
  .rt-multi-bar-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2.5px 0;
    border-bottom: 1px dashed #e2e8f0;
    font-size: 8.5px;
  }
  .rt-multi-bar-row:last-child {
    border-bottom: none;
  }
  .rt-multi-bar-label {
    width: 32%;
    font-weight: 700;
    color: #1e293b;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .rt-multi-bar-track-wrap {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .rt-multi-bar-val {
    width: 22%;
    text-align: right;
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 800;
    color: #0f172a;
  }

  /* Mayo Clinic Laboratories style Interpretive Comments & Multiple Findings */
  .rt-note {
    margin-top: 3mm;
    padding: 2.6mm 3.8mm;
    border-radius: 3px;
    background: #f8fafc;
    border: 1px solid #d5dce4;
    border-top: 2px solid #003b71;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .rt-note h4 {
    margin: 0 0 1.4mm;
    font-size: 8.8px;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: #003b71;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e2e8f0;
    padding-bottom: 1mm;
  }
  .rt-note p {
    margin: 0;
    font-size: 10.2px;
    line-height: 1.56;
    color: #102a43;
    white-space: pre-wrap;
    font-family: 'IBM Plex Sans', 'IBM Plex Sans Arabic', sans-serif;
  }
  .rt-note.plain {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-top: 2px solid #64748b;
  }
  .rt-note.plain h4 {
    color: #334e68;
  }

  .rt-film {
    margin-top: 3.5mm;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px 14px;
    font-size: 11px;
    padding: 2.5mm 3.5mm;
    border: 1px solid ${BRAND.line};
    border-radius: 6px;
    background: #fdfdfd;
    page-break-inside: avoid;
  }
  .rt-film b {
    color: ${BRAND.navy};
  }

  .rt-spacer {
    flex: 1;
    min-height: 5mm;
  }

  /* Signatures Section: Arabic RTL, handwritten PNGs, dynamic workers */
  .rt-sign, .rt-sign * {
    font-family: 'IBM Plex Sans Arabic', 'IBM Plex Sans', sans-serif !important;
    letter-spacing: 0 !important;
  }
  .rt-sign {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 4mm;
    margin-top: 4mm;
    padding-top: 2mm;
    direction: rtl;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .rt-sign .s {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 0;
  }
  .rt-sign .sig-handwritten {
    height: 12mm;
    width: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    margin-bottom: 1mm;
  }
  .rt-sign .sig-img {
    max-height: 11.5mm;
    max-width: 42mm;
    width: auto;
    height: auto;
    object-fit: contain;
    display: block;
    margin: 0 auto;
  }
  .rt-sign .line {
    width: 92%;
    height: 1px;
    border-bottom: 1.5px solid ${BRAND.navy};
    margin: 0 auto 1.5mm;
  }
  .rt-sign .role {
    font-size: 9.5px;
    color: ${BRAND.navyBlue};
    font-weight: 800;
    line-height: 1.3;
  }
  .rt-sign .nm {
    font-size: 11px;
    font-weight: 900;
    color: ${BRAND.navy};
    margin-top: 1px;
    line-height: 1.35;
  }
  .rt-sign .tt {
    font-size: 8.5px;
    color: ${BRAND.muted};
    margin-top: 1px;
    line-height: 1.3;
    font-weight: 600;
  }
  .rt-sign .lic {
    font-size: 8px;
    font-family: 'IBM Plex Mono', 'IBM Plex Sans Arabic', monospace !important;
    color: ${BRAND.navyBlue};
    margin-top: 1.5px;
    font-weight: 700;
    direction: ltr;
  }
  .rt-sign .stamp-box {
    margin-top: 2mm;
    border: 1.5px dashed ${BRAND.red};
    border-radius: 4px;
    padding: 2px 7px;
    background: ${BRAND.redSoft};
    font-size: 7.5px;
    line-height: 1.35;
    color: ${BRAND.redDark};
    font-weight: 800;
    display: flex;
    flex-direction: column;
    align-items: center;
    transform: rotate(-1deg);
  }

  /* Footer */
  .rt-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 4mm;
    padding-top: 2.5mm;
    border-top: 1px solid ${BRAND.line};
    font-size: 9px;
    color: ${BRAND.muted};
  }
  .rt-foot .end {
    color: ${BRAND.red};
    font-weight: 800;
    letter-spacing: 0.06em;
  }

  /* Recommended Follow-up Investigations */
  .rt-rec {
    margin-top: 3.5mm;
    padding: 3mm 4mm;
    border-radius: 6px;
    background: #f8fafc;
    border: 1px dashed ${BRAND.navyBlue};
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .rt-rec h4 {
    margin: 0 0 2mm;
    font-size: 9.5px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${BRAND.navyBlue};
    font-weight: 800;
  }
  .rt-rec-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }
  .rt-rec-badge {
    font-size: 9.5px;
    font-weight: 700;
    color: ${BRAND.navy};
    background: #ffffff;
    border: 1px solid #cbd5e1;
    padding: 2.5px 8px;
    border-radius: 4px;
    letter-spacing: 0.02em;
  }
  .rt-rec-disclaimer {
    margin-top: 2mm;
    font-size: 8px;
    color: ${BRAND.muted};
    font-style: italic;
  }

  /* Medical Atlas & Diagnostic Infographic Card */
  .rt-atlas {
    margin-top: 3.5mm;
    padding: 3mm 4mm;
    border-radius: 6px;
    background: ${BRAND.redSoft};
    border: 1px solid #fecdd3;
    border-left: 3.5px solid ${BRAND.red};
    display: flex;
    gap: 12px;
    align-items: center;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .rt-atlas-img {
    width: 140px;
    height: 80px;
    flex-shrink: 0;
    border-radius: 4px;
    overflow: hidden;
    background: #0f172a;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #e2e8f0;
  }
  .rt-atlas-img img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .rt-atlas-content {
    flex: 1;
    min-width: 0;
  }
  .rt-atlas-title {
    font-size: 11px;
    font-weight: 800;
    color: ${BRAND.red};
    margin-bottom: 2px;
  }
  .rt-atlas-desc {
    font-size: 9.5px;
    line-height: 1.45;
    color: ${BRAND.ink};
  }
  .rt-atlas-points {
    margin-top: 3px;
    font-size: 8.5px;
    color: #475569;
    font-weight: 600;
  }

  /* Last-Page Embedded Official RTL Patient Invoice */
  .rt-page.rt-invoice-page {
    padding: 8mm 10mm 8mm;
  }
  .rt-page.rt-invoice-page .rt-page-inner {
    justify-content: space-between;
  }
  .rt-invoice-wrap {
    direction: rtl;
    width: 100%;
    font-family: 'IBM Plex Sans Arabic', 'IBM Plex Sans', 'Cairo', sans-serif;
  }
  .rt-invoice-wrap * {
    font-family: 'IBM Plex Sans Arabic', 'IBM Plex Sans', 'Cairo', sans-serif;
    letter-spacing: 0 !important;
  }
  .rt-invoice-wrap > div {
    width: 100% !important;
    max-width: 100% !important;
    padding: 10px 14px !important;
    box-sizing: border-box;
  }
`;

export interface ActiveSignatureBlock {
  role: string;
  name: string;
  title?: string;
  license?: string;
  signatureKey?: string;
  isConsultant?: boolean;
}

export function getPersistedGlobalStaffSignatures(): Record<string, any> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem('rt_lab_2027_staff_signatures_v3');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function resolveActiveSignatureBlocks(report: LabReport, lab?: LabInfo): ActiveSignatureBlock[] {
  const persistedGlobal = getPersistedGlobalStaffSignatures();
  const labStaff = (lab as any)?.staffSignatures || {};
  const repStaff = report.staff || {};
  const s: Record<string, any> = {
    ...DEFAULT_STAFF,
    ...persistedGlobal,
    ...labStaff,
    ...repStaff
  };

  if (s.hideSignatures === true || (report as any)?.hideSignatures === true) {
    return [];
  }

  const blocks: ActiveSignatureBlock[] = [];

  const rawChemist = repStaff.labChemist !== undefined ? repStaff.labChemist : (labStaff.labChemist ?? persistedGlobal.labChemist ?? DEFAULT_STAFF.labChemist);
  if (String(rawChemist || '').trim() && s.showChemist !== false) {
    blocks.push({
      role: 'الكيميائي المختص',
      name: String(rawChemist).trim(),
      title: String(s.chemistTitle || DEFAULT_STAFF.chemistTitle || '').trim(),
      license: s.chemistLicense || DEFAULT_STAFF.chemistLicense,
      signatureKey: s.chemistSignatureKey || 'auto'
    });
  }

  const rawVerifier = repStaff.verifiedBy !== undefined ? repStaff.verifiedBy : (labStaff.verifiedBy ?? persistedGlobal.verifiedBy ?? DEFAULT_STAFF.verifiedBy);
  if (String(rawVerifier || '').trim() && s.showVerifier !== false) {
    blocks.push({
      role: 'المدير الطبي للفرع',
      name: String(rawVerifier).trim(),
      title: String(s.verifierTitle || DEFAULT_STAFF.verifierTitle || 'المدير الطبي للفرع').trim(),
      license: s.verifierLicense || DEFAULT_STAFF.verifierLicense,
      signatureKey: s.verifierSignatureKey || 'auto'
    });
  }

  const rawPathologist = repStaff.pathologist !== undefined ? repStaff.pathologist : (labStaff.pathologist ?? persistedGlobal.pathologist ?? DEFAULT_STAFF.pathologist);
  if (String(rawPathologist || '').trim() && s.showPathologist !== false) {
    blocks.push({
      role: 'استشاري الباثولوجيا الإكلينيكية',
      name: String(rawPathologist).trim(),
      title: String(s.pathologistTitle || DEFAULT_STAFF.pathologistTitle || '').trim(),
      license: s.pathologistLicense || DEFAULT_STAFF.pathologistLicense,
      signatureKey: s.pathologistSignatureKey || 'auto',
      isConsultant: true
    });
  }

  // Note: Phlebotomist (مسؤول السحب) and Medical Secretary / Reception (السكرتارية الطبية)
  // are placed in the Patient Information header ONLY — NOT in the signature block.

  // Custom extra workers added directly via Audit / Signatures manager
  const extraList = Array.isArray(s.extraSignatures) ? s.extraSignatures : [];
  extraList.forEach((slot: any) => {
    if (slot && slot.isActive !== false && (String(slot.name || '').trim() || String(slot.roleTitle || '').trim())) {
      blocks.push({
        role: String(slot.roleTitle || 'عامل بالمعمل').trim(),
        name: String(slot.name || '').trim(),
        title: slot.subtitle ? String(slot.subtitle).trim() : undefined,
        license: slot.license ? String(slot.license).trim() : undefined,
        signatureKey: slot.signatureKey || 'auto'
      });
    }
  });

  // Financial & HR signatures if explicitly enabled
  if (s.financialDirector && s.showFinancialSignature === true) {
    blocks.push({
      role: 'المدير المالي',
      name: String(s.financialDirector).trim(),
      title: s.financialTitle ? String(s.financialTitle).trim() : 'المدير المالي (CFO)',
      license: s.financialLicense,
      signatureKey: 'none'
    });
  }

  if (s.hrDirector && s.showHrSignature === true) {
    blocks.push({
      role: 'مدير الموارد البشرية',
      name: String(s.hrDirector).trim(),
      title: s.hrTitle ? String(s.hrTitle).trim() : 'مدير الموارد البشرية',
      license: s.hrLicense,
      signatureKey: 'none'
    });
  }

  return blocks;
}

function signatureBlock(report: LabReport, lab?: LabInfo): string {
  const blocks = resolveActiveSignatureBlocks(report, lab);
  if (!blocks.length) return '';

  const colCount = blocks.length <= 5 ? blocks.length : 4;

  return `<div class="rt-sign" dir="rtl" style="grid-template-columns: repeat(${colCount}, minmax(0, 1fr));">
    ${blocks
      .map(b => {
        const sigSrc = resolveHandwrittenSignatureSrc(b.name, b.signatureKey);
        return `<div class="s">
          <div class="sig-handwritten">
            ${sigSrc ? `<img src="${sigSrc}" alt="${esc(b.name)}" class="sig-img" />` : ''}
          </div>
          <div class="line"></div>
          <div class="role">${esc(b.role)}</div>
          ${b.name ? `<div class="nm">${esc(b.name)}</div>` : ''}
          ${b.title ? `<div class="tt">${esc(b.title)}</div>` : ''}
          ${b.license ? `<div class="lic">ترخيص: ${esc(b.license)}</div>` : ''}
          ${b.isConsultant ? `
            <div class="stamp-box">
              <span>معتمد وموثق إلكترونياً</span>
              <strong>معامل RT للتحاليل الطبية</strong>
            </div>
          ` : ''}
        </div>`;
      })
      .join('')}
  </div>`;
}

export function cleanInvestigationName(raw?: string | null): string {
  if (!raw) return '—';
  let str = latin(raw, raw).trim();
  // Strip duplicate consecutive identical tokens or words (e.g. "Hemoglobin (Hemoglobin)" or "WBC - WBC" or "Glucose Glucose")
  const parensMatch = str.match(/^(.+?)\s*\(\s*\1\s*\)$/i);
  if (parensMatch) {
    return parensMatch[1].trim();
  }
  const parts = str.split(/\s*[-–—/:]\s+/);
  if (parts.length === 2 && parts[0].trim().toLowerCase() === parts[1].trim().toLowerCase()) {
    return parts[0].trim();
  }
  const words = str.split(/\s+/);
  if (words.length === 2 && words[0].toLowerCase() === words[1].toLowerCase()) {
    return words[0];
  }
  return str;
}

function calcPos(val: number | null, min: number, max: number): number {
  if (val === null || isNaN(val)) return 50;
  if (val < min) {
    const range = min * 0.5 || 1;
    return Math.max(5, 25 - ((min - val) / range) * 20);
  } else if (val > max) {
    const range = (max * 0.5) || 1;
    return Math.min(95, 75 + ((val - max) / range) * 20);
  } else {
    const span = max - min || 1;
    return 25 + ((val - min) / span) * 50;
  }
}

function calcColor(val: number | null, min: number, max: number): string {
  if (val === null || isNaN(val)) return '#94a3b8';
  if (val < min) return '#d97706'; // amber
  if (val > max) return '#dc2626'; // rose red
  return '#10b981'; // emerald
}

function renderRowGaugeHtml(p: TestParameter): string {
  const val = parseFloat(p.result || '');
  if (isNaN(val) || p.minNormal === undefined || p.maxNormal === undefined) {
    if (p.flag === 'NORMAL') {
      return `<span style="font-size: 8.5px; font-weight: 700; color: #059669; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 1.5px 6px; border-radius: 3px;">Normal</span>`;
    }
    if (p.flag === 'ABNORMAL') {
      return `<span style="font-size: 8.5px; font-weight: 700; color: #dc2626; background: #fee2e2; border: 1px solid #fca5a5; padding: 1.5px 6px; border-radius: 3px;">Abnormal</span>`;
    }
    if (p.flag === 'HIGH') {
      return `<span style="font-size: 8.5px; font-weight: 700; color: #dc2626; background: #fee2e2; border: 1px solid #fca5a5; padding: 1.5px 6px; border-radius: 3px;">Reactive</span>`;
    }
    return `<span style="color: #cbd5e1; text-align: center; display: block; font-size: 9px;">—</span>`;
  }
  const min = p.minNormal;
  const max = p.maxNormal;
  const pos = calcPos(val, min, max);
  const color = calcColor(val, min, max);

  return `<div class="rt-gauge-wrap">
    <div class="rt-gauge-track">
      <div class="rt-gauge-seg low" title="Low (< ${min})"></div>
      <div class="rt-gauge-seg norm" title="Normal (${min} - ${max})"></div>
      <div class="rt-gauge-seg high" title="High (> ${max})"></div>
      <div class="rt-gauge-pin" style="left: ${pos}%; background: ${color};" title="Value: ${val} (Ref: ${min} - ${max})"></div>
    </div>
    <div class="rt-gauge-labels">
      <span>L</span>
      <span style="color: #059669; font-weight: 800;">NOR</span>
      <span>H</span>
    </div>
  </div>`;
}

function getParam(params: TestParameter[], names: string[]): TestParameter | undefined {
  return params.find(p => {
    const pName = (p.name || '').toLowerCase();
    const pCode = ((p as any).code || '').toLowerCase();
    return names.some(n => pName.includes(n.toLowerCase()) || pCode === n.toLowerCase());
  });
}

function getNum(params: TestParameter[], names: string[]): number | null {
  const p = getParam(params, names);
  if (!p || !p.result) return null;
  const n = parseFloat(String(p.result).replace(/[^0-9.-]/g, ''));
  return isNaN(n) ? null : n;
}

export function isCbcProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  return code === 'CBC' || tEn.includes('complete blood') || tEn.includes('cbc') || tAr.includes('صورة دم');
}

export function isLipidProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  return code === 'LIPID' || tEn.includes('lipid') || tEn.includes('cholesterol') || tAr.includes('دهون') || tAr.includes('كوليسترول');
}

export function isLiverProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  return code === 'LFT' || tEn.includes('liver') || tEn.includes('hepatic') || tAr.includes('كبد') || tAr.includes('وظائف كبد');
}

export function isKidneyProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  return code === 'KFT' || code === 'RFT' || tEn.includes('kidney') || tEn.includes('renal') || tAr.includes('كلى') || tAr.includes('وظائف كلى');
}

export function isDiabetesProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  return code === 'GLYCEMIC' || code === 'DIABETES' || tEn.includes('diabetes') || tEn.includes('glycemic') || tEn.includes('glucose') || tEn.includes('hba1c') || tAr.includes('سكر');
}

export function isThyroidProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  return code === 'THYROID' || tEn.includes('thyroid') || tAr.includes('غدة') || tAr.includes('درقية');
}

export function isElectrolytesProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  if (code === 'VITAMINS_MINERALS' || tEn.includes('vitamin')) return false;
  return code === 'ELECTROLYTES' || tEn.includes('electrolyte') || tEn.includes('minerals') || tAr.includes('أملاح') || tAr.includes('شوارد');
}

export function isCoagulationProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  return code === 'COAG' || code === 'PT' || tEn.includes('coagulation') || tEn.includes('prothrombin') || tAr.includes('سيولة') || tAr.includes('تجلط');
}

export function isCardiacProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  return code === 'CARDIAC' || tEn.includes('cardiac') || tEn.includes('troponin') || tAr.includes('قلب');
}

export function isIronProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  return code === 'IRON' || code === 'ANEMIA' || tEn.includes('iron') || tEn.includes('ferritin') || tAr.includes('حديد') || tAr.includes('أنيميا');
}

export function isVitaminProfile(profile: TestProfile): boolean {
  const code = (profile.profileCode || (profile as any).code || '').toUpperCase();
  const tEn = (profile.titleEn || '').toLowerCase();
  const tAr = (profile.titleAr || '');
  return code === 'VITAMINS_MINERALS' || code === 'VITAMINS' || tEn.includes('vitamin') || tAr.includes('فيتامين');
}

export function renderCbcVisualsHtml(params: TestParameter[]): string {
  const cbcData = extractCBCData(params);
  const rbcSvg = generateCbcRbcSvgChart(cbcData, 320, 145);
  const pltSvg = generateCbcPltSvgChart(cbcData, 320, 145);

  const hb = cbcData.hb;
  const hct = cbcData.pcv;
  const mcv = cbcData.mcv;
  const plt = cbcData.plt;
  const wbc = cbcData.wbc;

  const neu = cbcData.neutrophils ?? 60;
  const band = cbcData.bandCells ?? 0;
  const lym = cbcData.lymphocytes ?? 30;
  const mono = cbcData.monocytes ?? 5;
  const eos = cbcData.eosinophils ?? 3;
  const baso = cbcData.basophils ?? 1;

  const diffTotal = (neu + band + lym + mono + eos + baso) || 100;
  const pNeu = ((neu / diffTotal) * 100).toFixed(1);
  const pBand = ((band / diffTotal) * 100).toFixed(1);
  const pLym = ((lym / diffTotal) * 100).toFixed(1);
  const pMono = ((mono / diffTotal) * 100).toFixed(1);
  const pEos = ((eos / diffTotal) * 100).toFixed(1);
  const pBaso = ((baso / diffTotal) * 100).toFixed(1);
  const hasLeftShift = cbcData.bandCells !== null && cbcData.bandCells > 5;

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Complete Blood Count (CBC) Diagnostic Graphics & Differential Spectrum</span>
      <span style="font-size: 8.5px; color: ${hasLeftShift ? '#dc2626' : '#2563eb'}; font-weight: 800;">${hasLeftShift ? '⚠ LEFT SHIFT (Band Cells > 5%)' : 'Hematology Consensus'}</span>
    </h3>

    <!-- Leukocyte Differential Histogram Bar (incl. Band Cells) -->
    <div style="font-size: 8.5px; font-weight: 800; color: #334155; margin-bottom: 1.5px; display: flex; justify-content: space-between;">
      <span>Automated Leukocyte Differential Spectrum ${wbc ? `(Total WBC: ${wbc} x10³/µL)` : ''}</span>
      <span>${cbcData.sizeClassification ? `RBC Morphology: <strong style="color: ${cbcData.sizeColor};">${cbcData.sizeClassification}</strong>` : ''}</span>
    </div>
    <div class="cbc-diff-bar">
      <div class="cbc-diff-seg" style="width: ${pNeu}%; background: #2563eb;" title="Neutrophils: ${neu}%">${neu >= 8 ? `Neu ${pNeu}%` : ''}</div>
      ${band > 0 ? `<div class="cbc-diff-seg" style="width: ${pBand}%; background: ${hasLeftShift ? '#dc2626' : '#0ea5e9'};" title="Band Cells: ${band}%">${band >= 4 ? `Band ${pBand}%` : ''}</div>` : ''}
      <div class="cbc-diff-seg" style="width: ${pLym}%; background: #7c3aed;" title="Lymphocytes: ${lym}%">${lym >= 8 ? `Lym ${pLym}%` : ''}</div>
      <div class="cbc-diff-seg" style="width: ${pMono}%; background: #d97706;" title="Monocytes: ${mono}%">${mono >= 4 ? `Mon` : ''}</div>
      <div class="cbc-diff-seg" style="width: ${pEos}%; background: #059669;" title="Eosinophils: ${eos}%">${eos >= 3 ? `Eos` : ''}</div>
      <div class="cbc-diff-seg" style="width: ${pBaso}%; background: #e11d48;" title="Basophils: ${baso}%"></div>
    </div>
    <div class="cbc-legend">
      <div class="cbc-legend-item"><span class="cbc-legend-dot" style="background:#2563eb;"></span> Neu: <strong>${neu}%</strong> (40-75%)</div>
      <div class="cbc-legend-item"><span class="cbc-legend-dot" style="background:${hasLeftShift ? '#dc2626' : '#0ea5e9'};"></span> Band: <strong style="${hasLeftShift ? 'color:#dc2626;' : ''}">${cbcData.bandCells !== null ? band : 0}%</strong> (0-5%)</div>
      <div class="cbc-legend-item"><span class="cbc-legend-dot" style="background:#7c3aed;"></span> Lym: <strong>${lym}%</strong> (20-45%)</div>
      <div class="cbc-legend-item"><span class="cbc-legend-dot" style="background:#d97706;"></span> Mono: <strong>${mono}%</strong> (2-8%)</div>
      <div class="cbc-legend-item"><span class="cbc-legend-dot" style="background:#059669;"></span> Eos: <strong>${eos}%</strong> (1-5%)</div>
      <div class="cbc-legend-item"><span class="cbc-legend-dot" style="background:#e11d48;"></span> Baso: <strong>${baso}%</strong> (0-1%)</div>
    </div>

    <!-- Dual Histograms: RBC Price-Jones Curve & PLT Volume Curve -->
    <div style="display: flex; gap: 8px; justify-content: space-between; margin-top: 2mm;">
      <div style="flex: 1; border: 1px solid #e2e8f0; border-radius: 4px; padding: 2px; background: #ffffff;">
        ${rbcSvg}
      </div>
      <div style="flex: 1; border: 1px solid #e2e8f0; border-radius: 4px; padding: 2px; background: #ffffff;">
        ${pltSvg}
      </div>
    </div>

    <!-- Key Erythrocyte & Platelet Cards -->
    <div class="rt-diag-grid-4" style="margin-top: 2mm;">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Hemoglobin (Hb)</span><span class="rt-diag-sub">12-17.5 g/dL</span></div>
        <div class="rt-diag-val">${hb !== null ? `${hb} g/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(hb, 12, 17.5)}%; background:${calcColor(hb, 12, 17.5)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Hematocrit (HCT)</span><span class="rt-diag-sub">36-52 %</span></div>
        <div class="rt-diag-val">${hct !== null ? `${hct} %` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(hct, 36, 52)}%; background:${calcColor(hct, 36, 52)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>MCV (Size Index)</span><span class="rt-diag-sub">80-100 fL</span></div>
        <div class="rt-diag-val">${mcv !== null ? `${mcv} fL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(mcv, 80, 100)}%; background:${calcColor(mcv, 80, 100)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Platelets (PLT)</span><span class="rt-diag-sub">150-450k</span></div>
        <div class="rt-diag-val">${plt !== null ? `${plt} x10³/µL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(plt, 150, 450)}%; background:${calcColor(plt, 150, 450)};"></div></div>
      </div>
    </div>
  </div>`;
}

export function renderLipidVisualsHtml(params: TestParameter[]): string {
  const chol = getNum(params, ['cholesterol', 'total chol']);
  const trig = getNum(params, ['triglyceride', 'tg']);
  const hdl = getNum(params, ['hdl', 'high density']);
  const ldl = getNum(params, ['ldl', 'low density']);
  const ratio = (chol && hdl) ? +(chol / hdl).toFixed(2) : null;

  const isHighRisk = (chol && chol >= 240) || (ldl && ldl >= 160) || (trig && trig >= 200) || (ratio && ratio >= 5.0);
  const isBorderline = !isHighRisk && ((chol && chol >= 200) || (ldl && ldl >= 130) || (trig && trig >= 150) || (ratio && ratio >= 4.0));
  const statusText = isHighRisk ? 'Atherogenic Risk: High' : isBorderline ? 'Atherogenic Risk: Borderline' : 'Atherogenic Risk: Desirable';

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Lipid Profile & Atherogenic Cardiovascular Risk Evaluation</span>
      <span class="rt-diag-badge ${isHighRisk ? 'alert' : isBorderline ? 'warn' : 'opt'}">${statusText}</span>
    </h3>
    <div class="rt-diag-grid-4">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Total Cholesterol</span><span class="rt-diag-sub">< 200 mg/dL</span></div>
        <div class="rt-diag-val" style="color:${(chol && chol >= 200)?'#b91c1c':'#0f172a'};">${chol !== null ? `${chol} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:65%;"></div><div class="rt-gauge-seg high" style="width:35%;"></div><div class="rt-gauge-pin" style="left:${calcPos(chol, 120, 260)}%; background:${(chol&&chol>=200)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Triglycerides</span><span class="rt-diag-sub">< 150 mg/dL</span></div>
        <div class="rt-diag-val" style="color:${(trig && trig >= 150)?'#b91c1c':'#0f172a'};">${trig !== null ? `${trig} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:60%;"></div><div class="rt-gauge-seg high" style="width:40%;"></div><div class="rt-gauge-pin" style="left:${calcPos(trig, 50, 250)}%; background:${(trig&&trig>=150)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>HDL-C (Protective)</span><span class="rt-diag-sub">> 40 mg/dL</span></div>
        <div class="rt-diag-val" style="color:${(hdl && hdl < 40)?'#b91c1c':'#15803d'};">${hdl !== null ? `${hdl} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low" style="width:40%;"></div><div class="rt-gauge-seg norm" style="width:60%;"></div><div class="rt-gauge-pin" style="left:${calcPos(hdl, 25, 75)}%; background:${(hdl&&hdl<40)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>LDL-C (Atherogenic)</span><span class="rt-diag-sub">< 100 mg/dL</span></div>
        <div class="rt-diag-val" style="color:${(ldl && ldl >= 100)?'#b91c1c':'#0f172a'};">${ldl !== null ? `${ldl} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:55%;"></div><div class="rt-gauge-seg high" style="width:45%;"></div><div class="rt-gauge-pin" style="left:${calcPos(ldl, 60, 190)}%; background:${(ldl&&ldl>=100)?'#b91c1c':'#15803d'};"></div></div>
      </div>
    </div>
    ${ratio !== null ? `
      <div style="margin-top: 1.5mm; padding-top: 1.5mm; border-top: 1px dashed #cbd5e1; display:flex; justify-content:space-between; align-items:center; font-size:8.5px;">
        <span>Cardiovascular Risk Ratio (Chol / HDL): <strong style="font-family:'IBM Plex Mono'; font-size:10px; color:${ratio>=4.5?'#b91c1c':'#15803d'};">${ratio}</strong> (Desirable < 4.5)</span>
        <span style="color:#64748b;">NCEP ATP III / ACC Guidelines</span>
      </div>
    ` : ''}
  </div>`;
}

export function renderLiverVisualsHtml(params: TestParameter[]): string {
  const alt = getNum(params, ['alt', 'sgpt']);
  const ast = getNum(params, ['ast', 'sgot']);
  const tb = getNum(params, ['total bilirubin', 't. bili']);
  const alb = getNum(params, ['albumin']);
  const deRitis = (alt && ast) ? +(ast / alt).toFixed(2) : null;

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Hepatic Biomarkers & Hepatocellular Integrity Evaluation (LFTs)</span>
      <span class="rt-diag-badge info">De Ritis Ratio (AST/ALT): <strong>${deRitis ?? '—'}</strong></span>
    </h3>
    <div class="rt-diag-grid-4">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>ALT / SGPT</span><span class="rt-diag-sub">Up to 45 U/L</span></div>
        <div class="rt-diag-val" style="color:${(alt && alt > 45)?'#b91c1c':'#0f172a'};">${alt !== null ? `${alt} U/L` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:65%;"></div><div class="rt-gauge-seg high" style="width:35%;"></div><div class="rt-gauge-pin" style="left:${calcPos(alt, 10, 80)}%; background:${(alt&&alt>45)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>AST / SGOT</span><span class="rt-diag-sub">Up to 40 U/L</span></div>
        <div class="rt-diag-val" style="color:${(ast && ast > 40)?'#b91c1c':'#0f172a'};">${ast !== null ? `${ast} U/L` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:65%;"></div><div class="rt-gauge-seg high" style="width:35%;"></div><div class="rt-gauge-pin" style="left:${calcPos(ast, 10, 80)}%; background:${(ast&&ast>40)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Total Bilirubin</span><span class="rt-diag-sub">0.2 - 1.2 mg/dL</span></div>
        <div class="rt-diag-val" style="color:${(tb && tb > 1.2)?'#b91c1c':'#0f172a'};">${tb !== null ? `${tb} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:65%;"></div><div class="rt-gauge-seg high" style="width:35%;"></div><div class="rt-gauge-pin" style="left:${calcPos(tb, 0.2, 2.0)}%; background:${(tb&&tb>1.2)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Serum Albumin</span><span class="rt-diag-sub">3.5 - 5.0 g/dL</span></div>
        <div class="rt-diag-val" style="color:${(alb && alb < 3.5)?'#b91c1c':'#0f172a'};">${alb !== null ? `${alb} g/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low" style="width:30%;"></div><div class="rt-gauge-seg norm" style="width:70%;"></div><div class="rt-gauge-pin" style="left:${calcPos(alb, 2.5, 5.5)}%; background:${(alb&&alb<3.5)?'#b91c1c':'#15803d'};"></div></div>
      </div>
    </div>
  </div>`;
}

export function renderKidneyVisualsHtml(params: TestParameter[], patient?: { age?: number; gender?: string }): string {
  const cr = getNum(params, ['creatinine', 'serum creatinine']);
  const urea = getNum(params, ['urea', 'blood urea']);
  const bun = getNum(params, ['bun']);
  const ua = getNum(params, ['uric acid']);

  let egfr: number | null = null;
  if (cr && patient?.age) {
    const age = patient.age;
    const isFemale = (patient.gender || '').toLowerCase().includes('f') || (patient.gender || '').includes('أنثى');
    const factor = isFemale ? 0.85 : 1.0;
    egfr = Math.round((((140 - age) * 72) / (72 * cr)) * factor);
  }

  const ckdStage = egfr === null ? '' :
    egfr >= 90 ? 'G1 (Normal / High)' :
    egfr >= 60 ? 'G2 (Mild Decrease)' :
    egfr >= 30 ? 'G3 (Moderate Decrease)' :
    egfr >= 15 ? 'G4 (Severe Decrease)' : 'G5 (Kidney Failure)';

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Renal Function Biomarkers & Glomerular Clearance (KFT)</span>
      <span class="rt-diag-badge ${egfr !== null && egfr < 60 ? 'alert' : 'opt'}">${egfr !== null ? `Estimated eGFR: ${egfr} mL/min/1.73m² (${ckdStage})` : 'Renal Profile'}</span>
    </h3>
    <div class="rt-diag-grid-3">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Serum Creatinine</span><span class="rt-diag-sub">0.6 - 1.2 mg/dL</span></div>
        <div class="rt-diag-val" style="color:${(cr && cr > 1.2)?'#b91c1c':'#0f172a'};">${cr !== null ? `${cr} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:65%;"></div><div class="rt-gauge-seg high" style="width:35%;"></div><div class="rt-gauge-pin" style="left:${calcPos(cr, 0.4, 2.0)}%; background:${(cr&&cr>1.2)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Blood Urea / BUN</span><span class="rt-diag-sub">15 - 45 mg/dL</span></div>
        <div class="rt-diag-val" style="color:${(urea && urea > 45)?'#b91c1c':'#0f172a'};">${urea !== null ? `${urea} mg/dL` : (bun !== null ? `${bun} mg/dL (BUN)` : '—')}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:65%;"></div><div class="rt-gauge-seg high" style="width:35%;"></div><div class="rt-gauge-pin" style="left:${calcPos(urea || (bun ? bun * 2.14 : null), 15, 65)}%; background:${((urea&&urea>45)||(bun&&bun>25))?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Uric Acid</span><span class="rt-diag-sub">3.5 - 7.2 mg/dL</span></div>
        <div class="rt-diag-val" style="color:${(ua && ua > 7.2)?'#b91c1c':'#0f172a'};">${ua !== null ? `${ua} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:65%;"></div><div class="rt-gauge-seg high" style="width:35%;"></div><div class="rt-gauge-pin" style="left:${calcPos(ua, 2.5, 9.5)}%; background:${(ua&&ua>7.2)?'#b91c1c':'#15803d'};"></div></div>
      </div>
    </div>
  </div>`;
}

export function renderDiabetesVisualsHtml(params: TestParameter[]): string {
  const fbs = getNum(params, ['fasting blood sugar', 'fasting glucose', 'fbs']);
  const pps = getNum(params, ['2 hours post', 'post prandial', 'ppbs', 'rbs', 'random blood']);
  const a1c = getNum(params, ['hba1c', 'glycated hemoglobin', 'a1c']);
  const eag = a1c ? Math.round(28.7 * a1c - 46.7) : null;

  const a1cStatus = !a1c ? '' :
    a1c < 5.7 ? 'Normal Glycemia' :
    a1c <= 6.4 ? 'Pre-diabetes (Impaired Glucose)' :
    a1c <= 7.0 ? 'Diabetes: Well Controlled' :
    a1c <= 8.0 ? 'Diabetes: Fair Control' : 'Diabetes: Uncontrolled';

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Glycemic Target Spectrum & Diabetes Control Index</span>
      <span class="rt-diag-badge ${a1c && a1c >= 6.5 ? 'alert' : (a1c && a1c >= 5.7 ? 'warn' : 'opt')}">${a1c ? a1cStatus : 'Diabetes Profile'}</span>
    </h3>
    <div class="rt-diag-grid-3">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Fasting Plasma Glucose</span><span class="rt-diag-sub">70 - 100 mg/dL</span></div>
        <div class="rt-diag-val" style="color:${(fbs && fbs >= 100)?'#b91c1c':'#0f172a'};">${fbs !== null ? `${fbs} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:55%;"></div><div class="rt-gauge-seg high" style="width:45%;"></div><div class="rt-gauge-pin" style="left:${calcPos(fbs, 60, 160)}%; background:${(fbs&&fbs>=100)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Post-Prandial / Random</span><span class="rt-diag-sub">< 140 mg/dL</span></div>
        <div class="rt-diag-val" style="color:${(pps && pps >= 140)?'#b91c1c':'#0f172a'};">${pps !== null ? `${pps} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:60%;"></div><div class="rt-gauge-seg high" style="width:40%;"></div><div class="rt-gauge-pin" style="left:${calcPos(pps, 70, 220)}%; background:${(pps&&pps>=140)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>HbA1c (Glycated Hb)</span><span class="rt-diag-sub">Normal < 5.7 %</span></div>
        <div class="rt-diag-val" style="color:${(a1c && a1c >= 5.7)?'#b91c1c':'#0f172a'};">${a1c !== null ? `${a1c} %` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:45%;"></div><div class="rt-gauge-seg high" style="width:55%;"></div><div class="rt-gauge-pin" style="left:${calcPos(a1c, 4.0, 11.0)}%; background:${(a1c&&a1c>=5.7)?'#b91c1c':'#15803d'};"></div></div>
      </div>
    </div>
    ${eag !== null ? `
      <div style="margin-top: 1.5mm; padding-top: 1.5mm; border-top: 1px dashed #cbd5e1; display:flex; justify-content:space-between; align-items:center; font-size:8.5px;">
        <span>Estimated Average Glucose (eAG): <strong style="font-family:'IBM Plex Mono'; font-size:10px; color:${eag>154?'#b91c1c':'#15803d'};">${eag} mg/dL</strong></span>
        <span style="color:#64748b;">American Diabetes Association (ADA) Consensus</span>
      </div>
    ` : ''}
  </div>`;
}

export function renderThyroidVisualsHtml(params: TestParameter[]): string {
  const tsh = getNum(params, ['tsh', 'thyroid stimulating']);
  const ft4 = getNum(params, ['free t4', 'ft4']);
  const ft3 = getNum(params, ['free t3', 'ft3']);

  const status = (!tsh) ? 'Thyroid Hormonal Axis' :
    (tsh > 4.5 && ft4 && ft4 < 0.8) ? 'Primary Hypothyroidism' :
    (tsh > 4.5) ? 'Subclinical Hypothyroidism' :
    (tsh < 0.4 && ft4 && ft4 > 1.8) ? 'Primary Hyperthyroidism' :
    (tsh < 0.4) ? 'Subclinical Hyperthyroidism' : 'Euthyroid State (Normal Function)';

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Thyroid Hormonal Axis & Pituitary Feedback (TSH, FT3, FT4)</span>
      <span class="rt-diag-badge ${tsh && (tsh > 4.5 || tsh < 0.4) ? 'warn' : 'opt'}">${status}</span>
    </h3>
    <div class="rt-diag-grid-3">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>TSH (Thyrotropin)</span><span class="rt-diag-sub">0.4 - 4.5 µIU/mL</span></div>
        <div class="rt-diag-val">${tsh !== null ? `${tsh} µIU/mL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(tsh, 0.4, 4.5)}%; background:${calcColor(tsh, 0.4, 4.5)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Free T4</span><span class="rt-diag-sub">0.8 - 1.8 ng/dL</span></div>
        <div class="rt-diag-val">${ft4 !== null ? `${ft4} ng/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(ft4, 0.8, 1.8)}%; background:${calcColor(ft4, 0.8, 1.8)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Free T3</span><span class="rt-diag-sub">2.0 - 4.4 pg/mL</span></div>
        <div class="rt-diag-val">${ft3 !== null ? `${ft3} pg/mL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(ft3, 2.0, 4.4)}%; background:${calcColor(ft3, 2.0, 4.4)};"></div></div>
      </div>
    </div>
  </div>`;
}

export function renderElectrolytesVisualsHtml(params: TestParameter[]): string {
  const na = getNum(params, ['sodium', 'na']);
  const k = getNum(params, ['potassium', 'k']);
  const cl = getNum(params, ['chloride', 'cl']);
  const ca = getNum(params, ['calcium', 'ca']);

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Serum Electrolytes & Mineral Homeostasis Scale</span>
      <span class="rt-diag-badge ${k && (k < 3.5 || k > 5.1) ? 'alert' : 'opt'}">Ion Balance</span>
    </h3>
    <div class="rt-diag-grid-4">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Sodium (Na+)</span><span class="rt-diag-sub">135 - 145 mmol/L</span></div>
        <div class="rt-diag-val">${na !== null ? `${na} mmol/L` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(na, 135, 145)}%; background:${calcColor(na, 135, 145)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Potassium (K+)</span><span class="rt-diag-sub">3.5 - 5.1 mmol/L</span></div>
        <div class="rt-diag-val">${k !== null ? `${k} mmol/L` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(k, 3.5, 5.1)}%; background:${calcColor(k, 3.5, 5.1)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Chloride (Cl-)</span><span class="rt-diag-sub">98 - 107 mmol/L</span></div>
        <div class="rt-diag-val">${cl !== null ? `${cl} mmol/L` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(cl, 98, 107)}%; background:${calcColor(cl, 98, 107)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Total Calcium (Ca++)</span><span class="rt-diag-sub">8.5 - 10.5 mg/dL</span></div>
        <div class="rt-diag-val">${ca !== null ? `${ca} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(ca, 8.5, 10.5)}%; background:${calcColor(ca, 8.5, 10.5)};"></div></div>
      </div>
    </div>
  </div>`;
}

export function renderCoagulationVisualsHtml(params: TestParameter[]): string {
  const pt = getNum(params, ['prothrombin time', 'pt']);
  const inr = getNum(params, ['inr']);
  const ptt = getNum(params, ['ptt', 'aptt']);

  const inrStatus = inr === null ? '' :
    inr < 0.8 ? 'Hypercoagulable Risk' :
    inr <= 1.2 ? 'Normal (Non-Anticoagulated)' :
    inr <= 3.0 ? 'Therapeutic Window (Warfarin Target)' :
    inr <= 3.5 ? 'Mechanical Valve Target' : 'High Bleeding Risk (Action Advised)';

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Coagulation Cascade & Anticoagulant Monitoring (PT / INR)</span>
      <span class="rt-diag-badge ${inr && inr > 3.5 ? 'alert' : 'opt'}">${inr ? inrStatus : 'Coagulation Profile'}</span>
    </h3>
    <div class="rt-diag-grid-3">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>INR (Ratio)</span><span class="rt-diag-sub">0.8 - 1.2 (Norm)</span></div>
        <div class="rt-diag-val">${inr !== null ? inr : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:40%;"></div><div class="rt-gauge-seg low" style="width:35%; background:#a7f3d0;" title="Warfarin 2-3"></div><div class="rt-gauge-seg high" style="width:25%;"></div><div class="rt-gauge-pin" style="left:${calcPos(inr, 0.8, 3.5)}%; background:${(inr&&inr>3.5)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>PT (Prothrombin Time)</span><span class="rt-diag-sub">11.0 - 14.5 sec</span></div>
        <div class="rt-diag-val">${pt !== null ? `${pt} sec` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(pt, 11.0, 14.5)}%; background:${calcColor(pt, 11.0, 14.5)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>aPTT / PTT</span><span class="rt-diag-sub">25.0 - 38.0 sec</span></div>
        <div class="rt-diag-val">${ptt !== null ? `${ptt} sec` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(ptt, 25.0, 38.0)}%; background:${calcColor(ptt, 25.0, 38.0)};"></div></div>
      </div>
    </div>
  </div>`;
}

export function renderCardiacVisualsHtml(params: TestParameter[]): string {
  const trop = getNum(params, ['troponin', 'trop']);
  const ckmb = getNum(params, ['ck-mb', 'ckmb']);
  const ck = getNum(params, ['total ck', 'cpk']);

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Cardiac Biomarkers & Myocardial Necrosis Surveillance</span>
      <span class="rt-diag-badge ${trop && trop > 0.04 ? 'panic' : 'opt'}">${trop && trop > 0.04 ? 'Critical: Myocardial Injury Detected' : 'Cardiac Baseline'}</span>
    </h3>
    <div class="rt-diag-grid-3">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Troponin I / T</span><span class="rt-diag-sub">< 0.04 ng/mL</span></div>
        <div class="rt-diag-val" style="color:${(trop && trop > 0.04)?'#b91c1c':'#0f172a'};">${trop !== null ? `${trop} ng/mL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:70%;"></div><div class="rt-gauge-seg high" style="width:30%;"></div><div class="rt-gauge-pin" style="left:${calcPos(trop, 0, 0.1)}%; background:${(trop&&trop>0.04)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>CK-MB</span><span class="rt-diag-sub">< 25 U/L</span></div>
        <div class="rt-diag-val" style="color:${(ckmb && ckmb > 25)?'#b91c1c':'#0f172a'};">${ckmb !== null ? `${ckmb} U/L` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:70%;"></div><div class="rt-gauge-seg high" style="width:30%;"></div><div class="rt-gauge-pin" style="left:${calcPos(ckmb, 0, 50)}%; background:${(ckmb&&ckmb>25)?'#b91c1c':'#15803d'};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Total CK</span><span class="rt-diag-sub">24 - 195 U/L</span></div>
        <div class="rt-diag-val">${ck !== null ? `${ck} U/L` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg norm" style="width:70%;"></div><div class="rt-gauge-seg high" style="width:30%;"></div><div class="rt-gauge-pin" style="left:${calcPos(ck, 24, 195)}%; background:${calcColor(ck, 24, 195)};"></div></div>
      </div>
    </div>
  </div>`;
}

export function renderIronVisualsHtml(params: TestParameter[]): string {
  const fe = getNum(params, ['serum iron', 'iron']);
  const ferr = getNum(params, ['ferritin']);
  const tibc = getNum(params, ['tibc', 'total iron']);
  const sat = (fe && tibc) ? Math.round((fe / tibc) * 100) : null;

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Iron Metabolism & Storage Capacity Scale</span>
      <span class="rt-diag-badge ${sat && sat < 15 ? 'alert' : 'opt'}">${sat !== null ? `Transferrin Saturation: ${sat}%` : 'Iron Studies'}</span>
    </h3>
    <div class="rt-diag-grid-4">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Serum Iron</span><span class="rt-diag-sub">60 - 170 µg/dL</span></div>
        <div class="rt-diag-val">${fe !== null ? `${fe} µg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(fe, 60, 170)}%; background:${calcColor(fe, 60, 170)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Serum Ferritin</span><span class="rt-diag-sub">20 - 250 ng/mL</span></div>
        <div class="rt-diag-val">${ferr !== null ? `${ferr} ng/mL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(ferr, 20, 250)}%; background:${calcColor(ferr, 20, 250)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>T.I.B.C</span><span class="rt-diag-sub">240 - 450 µg/dL</span></div>
        <div class="rt-diag-val">${tibc !== null ? `${tibc} µg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(tibc, 240, 450)}%; background:${calcColor(tibc, 240, 450)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Iron Saturation</span><span class="rt-diag-sub">20 - 50 %</span></div>
        <div class="rt-diag-val">${sat !== null ? `${sat} %` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(sat, 20, 50)}%; background:${calcColor(sat, 20, 50)};"></div></div>
      </div>
    </div>
  </div>`;
}

export function renderVitaminsVisualsHtml(params: TestParameter[]): string {
  const vitD = getNum(params, ['vitamin d', '25-oh', 'vit d']);
  const vitB12 = getNum(params, ['vitamin b12', 'vit b12', 'b12']);
  const folate = getNum(params, ['folic', 'folate', 'b9']);
  const ca = getNum(params, ['total serum calcium', 'calcium (ca)', 'calcium']);
  const mg = getNum(params, ['magnesium']);
  const zn = getNum(params, ['zinc']);
  const ferritin = getNum(params, ['ferritin']);
  const hasMinerals = ca !== null || mg !== null || zn !== null || ferritin !== null ||
    params.some(p => /calcium|magnesium|zinc|phosphorus|copper|iron|ferritin/i.test(p.name || ''));

  const dStatus = vitD === null ? '' :
    vitD < 10 ? 'Severe Deficiency' :
    vitD < 20 ? 'Deficiency' :
    vitD < 30 ? 'Insufficiency' : 'Optimal Sufficiency (30-100 ng/mL)';

  if (hasMinerals) {
    return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Vitamins & Essential Minerals Bioavailability Scale</span>
      <span class="rt-diag-badge ${vitD && vitD < 20 ? 'alert' : 'opt'}">${vitD ? dStatus : 'Vitamins & Minerals Profile'}</span>
    </h3>
    <div class="rt-diag-grid-4">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Vitamin D (25-OH)</span><span class="rt-diag-sub">30 - 100 ng/mL</span></div>
        <div class="rt-diag-val" style="color:${(vitD !== null && vitD < 30)?'#b45309':'#15803d'};">${vitD !== null ? `${vitD} ng/mL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low" style="width:30%;"></div><div class="rt-gauge-seg high" style="width:20%; background:#fef3c7;"></div><div class="rt-gauge-seg norm" style="width:50%;"></div><div class="rt-gauge-pin" style="left:${calcPos(vitD, 10, 80)}%; background:${(vitD!==null&&vitD<20)?'#b91c1c':((vitD!==null&&vitD<30)?'#b45309':'#15803d')};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Vitamin B12</span><span class="rt-diag-sub">211 - 911 pg/mL</span></div>
        <div class="rt-diag-val">${vitB12 !== null ? `${vitB12} pg/mL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(vitB12, 211, 911)}%; background:${calcColor(vitB12, 211, 911)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Folic Acid (B9)</span><span class="rt-diag-sub">3.9 - 26.8 ng/mL</span></div>
        <div class="rt-diag-val">${folate !== null ? `${folate} ng/mL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(folate, 3.89, 26.8)}%; background:${calcColor(folate, 3.89, 26.8)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Total Calcium</span><span class="rt-diag-sub">8.5 - 10.5 mg/dL</span></div>
        <div class="rt-diag-val">${ca !== null ? `${ca} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(ca, 8.5, 10.5)}%; background:${calcColor(ca, 8.5, 10.5)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Magnesium (Mg)</span><span class="rt-diag-sub">1.7 - 2.6 mg/dL</span></div>
        <div class="rt-diag-val">${mg !== null ? `${mg} mg/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(mg, 1.7, 2.6)}%; background:${calcColor(mg, 1.7, 2.6)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Serum Zinc (Zn)</span><span class="rt-diag-sub">70 - 120 ug/dL</span></div>
        <div class="rt-diag-val">${zn !== null ? `${zn} ug/dL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(zn, 70, 120)}%; background:${calcColor(zn, 70, 120)};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Serum Ferritin</span><span class="rt-diag-sub">30 - 300 ng/mL</span></div>
        <div class="rt-diag-val">${ferritin !== null ? `${ferritin} ng/mL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(ferritin, 30, 300)}%; background:${calcColor(ferritin, 30, 300)};"></div></div>
      </div>
    </div>
  </div>`;
  }

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Vitamin Bioavailability & Nutritional Sufficiency Scale</span>
      <span class="rt-diag-badge ${vitD && vitD < 20 ? 'alert' : 'opt'}">${vitD ? dStatus : 'Vitamins Profile'}</span>
    </h3>
    <div class="rt-diag-grid-2">
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Vitamin D (25-OH D3)</span><span class="rt-diag-sub">30 - 100 ng/mL (Optimal)</span></div>
        <div class="rt-diag-val" style="color:${(vitD && vitD < 30)?'#b45309':'#15803d'};">${vitD !== null ? `${vitD} ng/mL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low" style="width:30%;"></div><div class="rt-gauge-seg high" style="width:20%; background:#fef3c7;"></div><div class="rt-gauge-seg norm" style="width:50%;"></div><div class="rt-gauge-pin" style="left:${calcPos(vitD, 10, 80)}%; background:${(vitD&&vitD<20)?'#b91c1c':((vitD&&vitD<30)?'#b45309':'#15803d')};"></div></div>
      </div>
      <div class="rt-diag-card">
        <div class="rt-diag-card-head"><span>Vitamin B12</span><span class="rt-diag-sub">200 - 900 pg/mL</span></div>
        <div class="rt-diag-val">${vitB12 !== null ? `${vitB12} pg/mL` : '—'}</div>
        <div class="rt-gauge-track"><div class="rt-gauge-seg low"></div><div class="rt-gauge-seg norm"></div><div class="rt-gauge-seg high"></div><div class="rt-gauge-pin" style="left:${calcPos(vitB12, 200, 900)}%; background:${calcColor(vitB12, 200, 900)};"></div></div>
      </div>
    </div>
  </div>`;
}

export function renderGenericProfileDistributionChart(profile: TestProfile): string {
  const numericParams = profile.parameters.filter(p => {
    if (!p.result) return false;
    const n = parseFloat(String(p.result).replace(/[^0-9.-]/g, ''));
    return !isNaN(n) && (p.minNormal !== undefined || p.maxNormal !== undefined);
  });

  if (numericParams.length === 0) return '';

  return `
  <div class="rt-diag-panel">
    <h3>
      <span>📊 Analytical Result Distribution & Normal Corridor Gauge (${esc(latin(profile.titleEn, profile.titleAr))})</span>
      <span style="font-size: 8.5px; color: #2563eb; font-weight: 700;">Quantitative Reference Scale</span>
    </h3>
    <div style="display: flex; flex-direction: column; gap: 3px; margin-top: 1.5mm;">
      ${numericParams.slice(0, 10).map(p => {
        const n = parseFloat(String(p.result).replace(/[^0-9.-]/g, ''));
        const min = p.minNormal ?? (n * 0.5);
        const max = p.maxNormal ?? (n * 1.5);
        const pos = calcPos(n, min, max);
        const col = calcColor(n, min, max);
        const k = flagKind(p);
        const badgeCls = k === 'H' || k === 'CH' ? 'alert' : k === 'L' || k === 'CL' ? 'low' : 'opt';
        return `
          <div class="rt-multi-bar-row">
            <div class="rt-multi-bar-label" title="${esc(p.name)}">${esc(cleanInvestigationName(p.name))}</div>
            <div class="rt-multi-bar-track-wrap">
              <span style="font-size: 7.5px; color: #64748b; width: 14px; text-align: right;">L</span>
              <div class="rt-gauge-track" style="flex: 1; height: 7px;">
                <div class="rt-gauge-seg low"></div>
                <div class="rt-gauge-seg norm"></div>
                <div class="rt-gauge-seg high"></div>
                <div class="rt-gauge-pin" style="left: ${pos}%; background: ${col};"></div>
              </div>
              <span style="font-size: 7.5px; color: #64748b; width: 14px;">H</span>
            </div>
            <div class="rt-multi-bar-val">
              <span style="color: ${col}; font-weight: 900;">${esc(p.result)}</span>
              <span style="font-size: 7.5px; color: #64748b; font-weight: 600;">${esc(latin(p.unit, ''))}</span>
              <span class="rt-diag-badge ${badgeCls}" style="margin-left: 3px;">${k || 'NOR'}</span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  </div>`;
}

export function renderProfileDiagnosticChartHtml(profile: TestProfile, patient: any): string {
  if (isCbcProfile(profile)) {
    return renderCbcVisualsHtml(profile.parameters);
  }
  if (isLipidProfile(profile)) {
    return renderLipidVisualsHtml(profile.parameters);
  }
  if (isLiverProfile(profile)) {
    return renderLiverVisualsHtml(profile.parameters);
  }
  if (isKidneyProfile(profile)) {
    return renderKidneyVisualsHtml(profile.parameters, patient);
  }
  if (isDiabetesProfile(profile)) {
    return renderDiabetesVisualsHtml(profile.parameters);
  }
  if (isThyroidProfile(profile)) {
    return renderThyroidVisualsHtml(profile.parameters);
  }
  if (isElectrolytesProfile(profile)) {
    return renderElectrolytesVisualsHtml(profile.parameters);
  }
  if (isCoagulationProfile(profile)) {
    return renderCoagulationVisualsHtml(profile.parameters);
  }
  if (isCardiacProfile(profile)) {
    return renderCardiacVisualsHtml(profile.parameters);
  }
  if (isIronProfile(profile)) {
    return renderIronVisualsHtml(profile.parameters);
  }
  if (isVitaminProfile(profile)) {
    return renderVitaminsVisualsHtml(profile.parameters);
  }
  if (isDfiProfile(profile)) {
    return '';
  }
  return renderGenericProfileDistributionChart(profile);
}

function rowHtml(p: TestParameter, showVisualChart: boolean = true): string {
  const k = flagKind(p);
  const cls = k === 'H' ? 'h' : k === 'L' ? 'l' : k === 'CH' || k === 'CL' ? 'c' : k === 'A' ? 'h' : '';
  const ref = latin(formatReferenceDisplay(p), '—');
  const cleanName = cleanInvestigationName(p.name);
  return `<tr>
    <td class="test">
      ${esc(cleanName)}
      ${p.method ? `<small>Method: ${esc(latin(p.method))}</small>` : ''}
    </td>
    <td class="result ${cls}">${esc(p.result || '—')}</td>
    <td class="unit">${esc(latin(p.unit, '—'))}</td>
    <td class="flag">${flagCell(k)}</td>
    <td class="ref">${esc(ref)}</td>
    ${showVisualChart ? `<td class="gauge-col">${renderRowGaugeHtml(p)}</td>` : ''}
  </tr>`;
}

function pageHtml(report: LabReport, profile: TestProfile, idx: number, total: number, lab: LabInfo | undefined, showVisualChart: boolean = true): string {
  const p = report.patient;
  const labName = latin(lab?.labNameEn, 'RT Diagnostic Laboratories');
  const supervision = latin(lab?.supervisionEn, 'Kasr Al Ainy Faculty of Medicine Consultants');
  const address = resolveLockedMainAddress(lab?.mainAddress);
  const phone = [lab?.phone, lab?.hotline].filter(Boolean).join('  |  ');
  const doctor =
    p.referringDoctorTitle === 'Herself' || p.referringDoctorTitle === 'Himself'
      ? 'Self request'
      : latin(`${p.referringDoctorTitle || ''} ${p.referringDoctorName || ''}`, 'Self request');

  const diagnosis = latin(p.clinicalDiagnosis || p.clinicalHistory || '');

  // Gather multiple clinical interpretations
  const allInterpretations: string[] = [];
  if (profile.interpretation && profile.interpretation.trim()) {
    allInterpretations.push(profile.interpretation.trim());
  }
  if (profile.interpretations && Array.isArray(profile.interpretations)) {
    profile.interpretations.forEach(t => {
      if (t && t.trim() && !allInterpretations.includes(t.trim())) {
        allInterpretations.push(t.trim());
      }
    });
  }

  // Gather multiple technical comments
  const allComments: string[] = [];
  if (profile.comment && profile.comment.trim()) {
    allComments.push(profile.comment.trim());
  }
  if (profile.comments && Array.isArray(profile.comments)) {
    profile.comments.forEach(t => {
      if (t && t.trim() && !allComments.includes(t.trim())) {
        allComments.push(t.trim());
      }
    });
  }

  const general = idx === total - 1 ? latin(report.generalComment) : '';
  const bf = profile.bloodFilmFindings;

  // Attached medical atlas / infographic
  const illustration = profile.attachedIllustration || 
    (profile.selectedIllustrationId ? DISEASE_ILLUSTRATIONS.find(d => d.id === profile.selectedIllustrationId) : undefined);

  // Recommended follow-up tests
  const recommendedTests = (profile.recommendedTests || []).filter(t => Boolean(t && t.trim()));

  const film = bf
    ? `<div class="rt-film">
        ${bf.rbcMorphology ? `<div><b>RBC Morphology:</b> ${esc(latin(bf.rbcMorphology))}</div>` : ''}
        ${bf.wbcMorphology ? `<div><b>WBC Morphology:</b> ${esc(latin(bf.wbcMorphology))}</div>` : ''}
        ${bf.plateletMorphology ? `<div><b>Platelets:</b> ${esc(latin(bf.plateletMorphology))}</div>` : ''}
        ${bf.reticulocytesPercent ? `<div><b>Reticulocytes:</b> ${esc(latin(bf.reticulocytesPercent))}</div>` : ''}
      </div>`
    : '';

  // Render interpretations HTML (supports multiple clinical interpretations cleanly in Mayo Clinic style)
  const interpretationsHtml = allInterpretations
    .map((interp, i) => `
      <div class="rt-note">
        <h4>
          <span>Clinical Interpretation${allInterpretations.length > 1 ? ` ${i + 1} of ${allInterpretations.length}` : ''}</span>
          <span style="font-size:7.6px;color:#627d98;font-weight:600;letter-spacing:0.06em;">INTERPRETIVE COMMENT</span>
        </h4>
        <p>${esc(latin(interp))}</p>
      </div>
    `)
    .join('');

  // Render comments HTML
  const commentsHtml = allComments
    .map((comm, i) => `
      <div class="rt-note plain">
        <h4>Technical Note ${allComments.length > 1 ? `#${i + 1}` : ''}</h4>
        <p>${esc(latin(comm))}</p>
      </div>
    `)
    .join('');

  // Render infographic HTML if attached
  const atlasHtml = illustration
    ? `<div class="rt-atlas">
        <div class="rt-atlas-img">
          <img src="${illustration.imageUrl || ''}" alt="${esc(illustration.titleEn)}" />
        </div>
        <div class="rt-atlas-content">
          <div class="rt-atlas-title">${esc(illustration.titleEn)}</div>
          <div class="rt-atlas-desc">${esc(illustration.pathologySummaryEn)}</div>
          ${illustration.keyDiagnosticPoints && illustration.keyDiagnosticPoints.length > 0 
            ? `<div class="rt-atlas-points">• ${esc(illustration.keyDiagnosticPoints.slice(0, 2).join(' • '))}</div>` 
            : ''}
        </div>
      </div>`
    : '';

  // Render recommended tests HTML
  const recommendationsHtml = recommendedTests.length > 0
    ? `<div class="rt-rec">
        <h4>Recommended Follow-up Investigations</h4>
        <div class="rt-rec-tags">
          ${recommendedTests.map(t => { const clean = t.replace(/\s*\([\u0600-\u06FF\s-]+\)/g, '').trim(); return `<span class="rt-rec-badge">${esc(clean || t)}</span>`; }).join('')}
        </div>
        <div class="rt-rec-disclaimer">Suggested according to analytical profiles. Please correlate clinically with treating physician.</div>
      </div>`
    : '';

  // OGTT Dynamic Curve and Protocol (GLUCOSE 75g, 8h fasting, 3-hour curve)
  const isOgtt = isOgttProfile(profile);
  let ogttBlockHtml = '';
  if (isOgtt) {
    const ogttEval = extractOgttData(profile.parameters);
    const svgChart = generateOgttSvgChart(ogttEval, 680, 215);
    const protocolHtml = generateOgttProtocolHtml();
    ogttBlockHtml = `
      <div class="rt-ogtt-wrapper avoid-break-inside" style="margin-top: 3mm; margin-bottom: 2mm; page-break-inside: avoid; break-inside: avoid;">
        ${protocolHtml}
        
        <div style="margin-top: 2.5mm; margin-bottom: 2.5mm;">
          ${svgChart}
        </div>

        <div style="background: ${ogttEval.badgeBg}; border: 1.5px solid ${ogttEval.statusColor}33; border-radius: 6px; padding: 2.5mm 3.5mm; display: flex; align-items: center; justify-content: space-between; gap: 4mm;">
          <div>
            <div style="font-weight: 800; font-size: 10px; color: ${ogttEval.statusColor}; display: flex; align-items: center; gap: 6px;">
              <span>📈 DIAGNOSTIC EVALUATION (التقييم التشخيصي للمنحنى):</span>
              <span style="background: ${ogttEval.statusColor}; color: #ffffff; padding: 1.5px 6.5px; border-radius: 3px; font-size: 9px; font-weight: 800;">
                ${esc(ogttEval.statusEn)}
              </span>
            </div>
            <div style="font-size: 8.5px; color: #1e293b; margin-top: 1mm; line-height: 1.45;">
              ${esc(ogttEval.clinicalSummaryEn)} • <b>${esc(ogttEval.clinicalSummaryAr)}</b>
            </div>
          </div>
          <div style="text-align: right; font-family: 'IBM Plex Mono', monospace; font-size: 8.5px; flex-shrink: 0; color: #334155;">
            <div>Fasting: <b>${ogttEval.fastingVal !== null ? `${ogttEval.fastingVal} mg/dL` : '—'}</b></div>
            <div>2-Hour: <b>${ogttEval.twoHourVal !== null ? `${ogttEval.twoHourVal} mg/dL` : '—'}</b></div>
            <div>Peak: <b>${ogttEval.peakVal !== null ? `${ogttEval.peakVal} mg/dL` : '—'}</b></div>
          </div>
        </div>
      </div>
    `;
  }

  // Sperm DNA Fragmentation Index (DFI — Manual SCD & Automated SCSA · LifeLabs / Cleveland Clinic / Mayo Clinic)
  const isDfi = isDfiProfile(profile);
  let dfiBlockHtml = '';
  if (isDfi) {
    const dfiEval = extractDfiData(profile);
    const dfiSvg = generateDfiSvgChart(dfiEval, 680, 266);
    const dfiProtocolHtml = generateDfiProtocolHtml(dfiEval);
    dfiBlockHtml = `
      <div class="rt-dfi-wrapper avoid-break-inside" style="margin-top: 2.5mm; margin-bottom: 2mm; page-break-inside: avoid; break-inside: avoid;">
        ${dfiProtocolHtml}

        <div style="margin-top: 2mm; margin-bottom: 2mm;">
          ${dfiSvg}
        </div>

        <div style="background: ${dfiEval.badgeBg}; border: 1.5px solid ${dfiEval.statusColor}44; border-radius: 6px; padding: 2.5mm 3.5mm; display: flex; align-items: center; justify-content: space-between; gap: 4mm;">
          <div style="flex: 1;">
            <div style="font-weight: 800; font-size: 9.5px; color: ${dfiEval.statusColor}; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
              <span>🧬 DFI DIAGNOSTIC INTERPRETATION (${esc(dfiEval.labSpec.shortName)}):</span>
              <span style="background: ${dfiEval.statusColor}; color: #ffffff; padding: 1.5px 6.5px; border-radius: 3px; font-size: 8.5px; font-weight: 800;">
                ${esc(dfiEval.tierLabelEn)}
              </span>
            </div>
            <div style="font-size: 8px; color: #1e293b; margin-top: 1mm; line-height: 1.45;">
              ${esc(dfiEval.clinicalSummaryEn)}
            </div>
          </div>
          <div style="text-align: right; font-family: 'IBM Plex Mono', monospace; font-size: 8.5px; flex-shrink: 0; color: #0f172a; border-left: 1px solid ${dfiEval.statusColor}33; padding-left: 3mm;">
            <div>DFI: <b style="color: ${dfiEval.statusColor};">${dfiEval.dfiPercent !== null ? `${dfiEval.dfiPercent.toFixed(1)}%` : '—'}</b></div>
            <div>Intact DNA: <b>${dfiEval.intactPercent !== null ? `${dfiEval.intactPercent.toFixed(1)}%` : '—'}</b></div>
            ${dfiEval.hdsPercent !== null ? `<div>HDS: <b>${dfiEval.hdsPercent.toFixed(1)}%</b></div>` : `<div>Cells: <b>${dfiEval.totalAnalyzed || 500}</b></div>`}
          </div>
        </div>
      </div>
    `;
  }

  // Diagnostic Visual Dashboard (CBC, Lipid, Liver, Kidney, Diabetes, Thyroid, Electrolytes, Coagulation, Cardiac, Iron, Vitamins, or Generic Distribution Chart)
  const profileDashboardHtml = showVisualChart
    ? renderProfileDiagnosticChartHtml(profile, p)
    : '';

  // Compute density tier so a single test or large profile (CBC/comprehensive) always fits 1 A4 page
  const paramLinesEstimate = profile.parameters.reduce((sum, param) => {
    const refLines = Math.max(1, formatReferenceDisplay(param).split('\n').length);
    return sum + Math.max(1, Math.ceil(refLines * 0.65));
  }, 0);
  const extraUnits =
    (profileDashboardHtml ? 4 : 0) +
    (film ? 2 : 0) +
    (ogttBlockHtml ? 5 : 0) +
    (dfiBlockHtml ? 7 : 0) +
    (atlasHtml ? 3 : 0) +
    (recommendationsHtml ? 2 : 0) +
    (allInterpretations.length + allComments.length) * 2 +
    (general ? 2 : 0);
  const effectiveLoad = paramLinesEstimate + extraUnits;
  const densityClass = effectiveLoad > 20 ? 'rt-dense-2' : effectiveLoad > 11 ? 'rt-dense-1' : '';

  return `
  <section class="rt-page report-page-container ${densityClass}">
    <div class="rt-topbar"></div>
    <div class="rt-page-inner">
    <header class="rt-head">
      <div class="rt-brand">
        ${rtLogoSvg(56, lab?.logoDataUrl)}
        <div>
          <h1>${esc(labName)}</h1>
          <div class="sub">${esc(supervision)}</div>
          <div class="accred">Clinical Pathology & Diagnostic Laboratory Services</div>
        </div>
      </div>
      <div class="rt-contact">
        <div dir="rtl" style="font-family:'IBM Plex Sans Arabic','Cairo',sans-serif;font-weight:700;color:#0f172a;font-size:10px;">${esc(address)}</div>
        ${phone ? `<div><strong>Emergency Tel:</strong> ${esc(phone)}</div>` : ''}
        <div><strong>Accreditation:</strong> ISO 15189 Aligned</div>
      </div>
    </header>

    <div class="rt-patient">
      <div class="f wide"><label>Patient Name</label><span class="v name" dir="auto">${esc(p.fullName || 'Patient')}</span></div>
      <div class="f"><label>Lab / Reg No.</label><span class="v font-mono">${esc(p.labNumber)}</span></div>
      <div class="f"><label>Age / Gender</label><span class="v">${esc(ageText(p.age, p.ageUnit))} / ${esc(formatGenderEn(p.gender))}</span></div>
      <div class="f"><label>Collected</label><span class="v">${esc(fmtDate(p.sampleDate || report.createdAt || new Date().toISOString()))}</span></div>
      <div class="f"><label>Reported</label><span class="v">${esc(fmtDate(p.reportingDate || new Date().toISOString()))}</span></div>
      <div class="f wide"><label>Referred By</label><span class="v" dir="auto">${esc(doctor)}</span></div>
      ${(() => {
        const persistedS = getPersistedGlobalStaffSignatures();
        const labS = (lab as any)?.staffSignatures || {};
        const repS = report.staff || {};
        const phlebVal = String(
          p.phlebotomist || repS.phlebotomist || labS.phlebotomist || persistedS.phlebotomist || DEFAULT_STAFF.phlebotomist || ''
        ).trim();
        const secretaryVal = String(
          p.receptionistName || p.branchRepresentative || p.visitSpecialist || repS.visitCoordinator || labS.visitCoordinator || persistedS.visitCoordinator || DEFAULT_STAFF.visitCoordinator || ''
        ).trim();
        return `${phlebVal ? `<div class="f f-ar" dir="rtl"><label>مسؤول السحب</label><span class="v" dir="auto">${esc(phlebVal)}</span></div>` : ''}
                ${secretaryVal ? `<div class="f f-ar" dir="rtl"><label>السكرتارية الطبية / الاستقبال</label><span class="v" dir="auto">${esc(secretaryVal)}</span></div>` : ''}`;
      })()}
      ${diagnosis ? `<div class="f wide" style="grid-column: span 2;"><label>Clinical Diagnosis / Indication</label><span class="v" style="color: ${BRAND.red}; font-weight: 700;">${esc(diagnosis)}</span></div>` : ''}
    </div>

    <div class="rt-title">
      <h2>${esc(latin(profile.titleEn, profile.titleAr || 'Laboratory Diagnostic Report'))}</h2>
      <div class="meta">Specimen: ${esc(latin(profile.sampleType, 'Serum / Whole Blood'))}</div>
    </div>

    <!-- STRICT COLUMN ORDER: Investigation | Result | Unit | Flags | References | (Visual Gauge) -->
    <table class="rt-table ${showVisualChart ? 'has-chart' : ''}">
      <thead>
        <tr>
          <th class="c-test">Test Name</th>
          <th class="c-result">Result</th>
          <th class="c-unit">Unit</th>
          <th class="c-flag">Flag</th>
          <th class="c-ref">Reference Interval</th>
          ${showVisualChart ? '<th class="c-chart">Visual Gauge</th>' : ''}
        </tr>
      </thead>
      <tbody>
        ${profile.parameters.map(param => rowHtml(param, showVisualChart)).join('')}
      </tbody>
    </table>

    ${profileDashboardHtml}
    ${film}
    ${ogttBlockHtml}
    ${dfiBlockHtml}

    ${interpretationsHtml}
    ${commentsHtml}

    ${atlasHtml}
    ${recommendationsHtml}

    ${general ? `<div class="rt-note plain"><h4>Clinical Diagnostic Note</h4><p>${esc(general)}</p></div>` : ''}

    <div class="rt-spacer"></div>

    ${isLastClinicalPage(idx, total, report) ? signatureBlock(report, lab) : ''}

    <div style="margin-top: 2.5mm; padding-top: 1.5mm; border-top: 1px dashed #cbd5e1; font-size: 8px; color: #64748b; display: flex; justify-content: space-between; align-items: center;">
      <span>• The analytical results relate solely to the specimen received and tested. Clinical correlation is recommended.</span>
      <span style="font-family: 'IBM Plex Mono', monospace; font-weight: 700; color: #1e3a8a;">RT LAB VERIFIED REPORT</span>
    </div>

    <footer class="rt-foot">
      <span>Lab ID: ${esc(report.reportNumber)} • Sample Barcode: ${esc(p.barcode || p.labNumber)} • Page ${idx + 1} of ${total}</span>
      <span class="end">${idx === total - 1 ? '— END OF LABORATORY REPORT —' : 'CONTINUED ON NEXT PAGE'}</span>
    </footer>
    </div>
  </section>`;
}

function isLastClinicalPage(idx: number, total: number, report: LabReport): boolean {
  const hasInvoice = report.attachInvoiceToReport !== false;
  return hasInvoice ? idx === total - 2 : idx === total - 1;
}

/**
 * Proportionally fits each A4 report page container so ALL sections
 * (header, patient details, table, visuals, notes, signatures, footer)
 * remain cleanly inside 1 single A4 sheet without spilling onto a second page.
 */
export function fitReportPagesToSingleA4(root: ParentNode = document): void {
  const pages = Array.from(root.querySelectorAll<HTMLElement>('.rt-page'));
  pages.forEach(page => {
    const inner = page.querySelector<HTMLElement>('.rt-page-inner');
    if (!inner) return;
    inner.style.width = '';
    inner.style.height = 'auto';
    inner.style.minHeight = '';
    inner.style.transform = '';
    inner.style.transformOrigin = 'top left';

    const cs = getComputedStyle(page);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const availH = page.clientHeight - padY;
    if (availH <= 0) return;

    const naturalH = inner.scrollHeight;
    if (naturalH <= availH + 1) {
      inner.style.height = '100%';
      return;
    }

    let scale = Math.max(0.45, (availH - 2) / naturalH);
    inner.style.width = `${(100 / scale).toFixed(4)}%`;
    inner.style.transform = `scale(${scale.toFixed(4)})`;

    const scaledH = inner.scrollHeight * scale;
    if (scaledH > availH) {
      scale = Math.max(0.4, scale * ((availH - 2) / scaledH));
      inner.style.width = `${(100 / scale).toFixed(4)}%`;
      inner.style.transform = `scale(${scale.toFixed(4)})`;
    }
    inner.style.minHeight = `${Math.floor(availH / scale)}px`;
  });
}

const INLINE_FIT_SCRIPT = `
function fitRtPagesToA4(){
  var pages=document.querySelectorAll('.rt-page');
  for(var i=0;i<pages.length;i++){
    var page=pages[i];
    var inner=page.querySelector('.rt-page-inner');
    if(!inner)continue;
    inner.style.width='';
    inner.style.height='auto';
    inner.style.minHeight='';
    inner.style.transform='';
    inner.style.transformOrigin='top left';
    var cs=window.getComputedStyle(page);
    var padY=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0);
    var availH=page.clientHeight-padY;
    if(availH<=0)continue;
    var naturalH=inner.scrollHeight;
    if(naturalH<=availH+1){
      inner.style.height='100%';
      continue;
    }
    var scale=Math.max(0.45,(availH-2)/naturalH);
    inner.style.width=(100/scale).toFixed(4)+'%';
    inner.style.transform='scale('+scale.toFixed(4)+')';
    var scaledH=inner.scrollHeight*scale;
    if(scaledH>availH){
      scale=Math.max(0.40,scale*((availH-2)/scaledH));
      inner.style.width=(100/scale).toFixed(4)+'%';
      inner.style.transform='scale('+scale.toFixed(4)+')';
    }
    inner.style.minHeight=Math.floor(availH/scale)+'px';
  }
}
`;

function invoicePageHtml(
  report: LabReport,
  idx: number,
  total: number,
  lab?: LabInfo,
  options?: ReportRenderOptions
): string {
  const payload = buildReportInvoicePayload(report, lab, options);
  const invoiceMarkup = buildInvoiceMarkup(payload);
  const p = report.patient;
  return `
  <section class="rt-page report-page-container rt-invoice-page">
    <div class="rt-topbar"></div>
    <div class="rt-page-inner">
      <div class="rt-invoice-wrap">${invoiceMarkup}</div>
      <footer class="rt-foot">
        <span>Lab ID: ${esc(report.reportNumber)} • Invoice: ${esc(payload.invoiceNumber)} • Sample Barcode: ${esc(p.barcode || p.labNumber)} • Page ${idx + 1} of ${total}</span>
        <span class="end">— END OF REPORT &amp; OFFICIAL INVOICE —</span>
      </footer>
    </div>
  </section>`;
}

function renderProfileSectionBlock(
  profile: TestProfile,
  report: LabReport,
  showVisualChart: boolean
): string {
  const isOgtt = isOgttProfile(profile);
  const isDfi = isDfiProfile(profile);
  const allInterpretations: string[] = [];
  if (profile.interpretations && Array.isArray(profile.interpretations)) {
    profile.interpretations.forEach(t => {
      if (t && t.trim() && !allInterpretations.includes(t.trim())) {
        allInterpretations.push(t.trim());
      }
    });
  }
  if (profile.interpretation && profile.interpretation.trim() && !allInterpretations.includes(profile.interpretation.trim())) {
    allInterpretations.unshift(profile.interpretation.trim());
  }
  const allComments: string[] = [];
  if (profile.comments && Array.isArray(profile.comments)) {
    profile.comments.forEach(t => {
      if (t && t.trim() && !allComments.includes(t.trim())) {
        allComments.push(t.trim());
      }
    });
  }
  if (profile.comment && profile.comment.trim() && !allComments.includes(profile.comment.trim())) {
    allComments.unshift(profile.comment.trim());
  }
  const chartHtml = showVisualChart && !isOgtt && !isDfi ? renderProfileDiagnosticChartHtml(profile, report.patient) : '';
  const notesHtml = allInterpretations
    .map((interp, i) => `<div class="rt-note" style="margin-top:2mm;padding:2mm 3mm;"><h4><span>Clinical Interpretation${allInterpretations.length > 1 ? ` ${i + 1} of ${allInterpretations.length}` : ''}</span><span style="font-size:7px;color:#627d98;font-weight:600;">INTERPRETIVE COMMENT</span></h4><p>${esc(latin(interp))}</p></div>`)
    .join('') +
    allComments
      .map((comm, i) => `<div class="rt-note plain" style="margin-top:2mm;padding:2mm 3mm;"><h4>Technical Note${allComments.length > 1 ? ` #${i + 1}` : ''}</h4><p>${esc(latin(comm))}</p></div>`)
      .join('');

  return `
    <div style="margin-bottom: 3.5mm; page-break-inside: avoid; break-inside: avoid;">
      <div class="rt-title" style="margin-top: 1.5mm; margin-bottom: 1.5mm;">
        <h2>${esc(latin(profile.titleEn, profile.titleAr || 'Laboratory Diagnostic Report'))}</h2>
        <div class="meta">Specimen: ${esc(latin(profile.sampleType, 'Serum / Whole Blood'))}</div>
      </div>
      <table class="rt-table ${showVisualChart ? 'has-chart' : ''}">
        <thead>
          <tr>
            <th class="c-test">Test Name</th>
            <th class="c-result">Result</th>
            <th class="c-unit">Unit</th>
            <th class="c-flag">Flag</th>
            <th class="c-ref">Reference Interval</th>
            ${showVisualChart ? '<th class="c-chart">Visual Gauge</th>' : ''}
          </tr>
        </thead>
        <tbody>
          ${profile.parameters.map(param => rowHtml(param, showVisualChart)).join('')}
        </tbody>
      </table>
      ${chartHtml}
      ${notesHtml}
    </div>
  `;
}

function estimateProfileLoad(profile: TestProfile, showVisualChart: boolean): number {
  const paramCount = (profile.parameters || []).reduce((sum, param) => {
    const refLines = Math.max(1, formatReferenceDisplay(param).split('\n').length);
    return sum + Math.max(1, Math.ceil(refLines * 0.6));
  }, 0);
  const interpCount = Math.max(
    profile.interpretation?.trim() ? 1 : 0,
    (profile.interpretations || []).filter(t => t && t.trim()).length
  );
  const noteUnits = interpCount * 1.8 + (profile.comment ? 1.5 : 0);
  const chartUnits = showVisualChart ? 2.5 : 0;
  return paramCount + noteUnits + chartUnits + 2.5;
}

function buildCombinedPackagePageHtml(
  report: LabReport,
  groupProfiles: TestProfile[],
  idx: number,
  total: number,
  lab: LabInfo | undefined,
  showVisualChart: boolean,
  isLastClinical: boolean
): string {
  const p = report.patient;
  const labName = latin(lab?.labNameEn, 'RT DIAGNOSTIC LABORATORIES');
  const supervision = latin(lab?.supervisionEn, 'Kasr Al Ainy Faculty of Medicine Consultants');
  const address = resolveLockedMainAddress(lab?.mainAddress);
  const phone = lab?.hotline || lab?.phone || '';
  const doctor =
    p.referringDoctorTitle === 'Herself' || p.referringDoctorTitle === 'Himself'
      ? 'Self-Request'
      : latin(`${p.referringDoctorTitle || ''} ${p.referringDoctorName || ''}`.trim(), 'General Request');
  const diagnosis = latin(p.clinicalDiagnosis, '');
  const general = isLastClinical ? latin(report.generalComment, '') : '';
  const persistedS = getPersistedGlobalStaffSignatures();
  const labS = (lab as any)?.staffSignatures || {};
  const repS = report.staff || {};
  const phlebVal = String(
    p.phlebotomist || repS.phlebotomist || labS.phlebotomist || persistedS.phlebotomist || DEFAULT_STAFF.phlebotomist || ''
  ).trim();
  const secretaryVal = String(
    p.receptionistName || p.branchRepresentative || p.visitSpecialist || repS.visitCoordinator || labS.visitCoordinator || persistedS.visitCoordinator || DEFAULT_STAFF.visitCoordinator || ''
  ).trim();

  const totalLoad = groupProfiles.reduce((s, pr) => s + estimateProfileLoad(pr, showVisualChart), 0);
  const densityClass = totalLoad > 20 ? 'rt-dense-2' : totalLoad > 12 ? 'rt-dense-1' : '';

  const pkgBanner = report.packageApplied?.titleAr
    ? `<div style="margin: 0 0 2.5mm; padding: 1.5mm 3mm; background: #fff1f2; border: 1px solid #fecdd3; border-radius: 5px; font-size: 10px; font-weight: 800; color: #881337; direction: rtl; text-align: right;">
        باقة التحاليل الشاملة: ${esc(report.packageApplied.titleAr)}
      </div>`
    : '';

  return `
  <section class="rt-page report-page-container ${densityClass}">
    <div class="rt-topbar"></div>
    <div class="rt-page-inner">
      <header class="rt-head">
        <div class="rt-brand">
          ${rtLogoSvg(54, lab?.logoDataUrl)}
          <div>
            <h1>${esc(labName)}</h1>
            <div class="sub">${esc(supervision)}</div>
            <div class="accred">Clinical Pathology &amp; Diagnostic Laboratory Services</div>
          </div>
        </div>
        <div class="rt-contact">
          <div dir="rtl" style="font-family:'IBM Plex Sans Arabic','Cairo',sans-serif;font-weight:700;color:#0f172a;font-size:10px;">${esc(address)}</div>
          ${phone ? `<div><strong>Emergency Tel:</strong> ${esc(phone)}</div>` : ''}
          <div><strong>Accreditation:</strong> ISO 15189 Aligned</div>
        </div>
      </header>

      <div class="rt-patient">
        <div class="f wide"><label>Patient Name</label><span class="v name" dir="auto">${esc(p.fullName || 'Patient')}</span></div>
        <div class="f"><label>Lab / Reg No.</label><span class="v font-mono">${esc(p.labNumber)}</span></div>
        <div class="f"><label>Age / Gender</label><span class="v">${esc(ageText(p.age, p.ageUnit))} / ${esc(formatGenderEn(p.gender))}</span></div>
        <div class="f"><label>Collected</label><span class="v">${esc(fmtDate(p.sampleDate || report.createdAt || new Date().toISOString()))}</span></div>
        <div class="f"><label>Reported</label><span class="v">${esc(fmtDate(p.reportingDate || new Date().toISOString()))}</span></div>
        <div class="f wide"><label>Referred By</label><span class="v" dir="auto">${esc(doctor)}</span></div>
        ${phlebVal ? `<div class="f f-ar" dir="rtl"><label>مسؤول السحب</label><span class="v" dir="auto">${esc(phlebVal)}</span></div>` : ''}
        ${secretaryVal ? `<div class="f f-ar" dir="rtl"><label>السكرتارية الطبية / الاستقبال</label><span class="v" dir="auto">${esc(secretaryVal)}</span></div>` : ''}
        ${diagnosis ? `<div class="f wide" style="grid-column: span 2;"><label>Clinical Diagnosis / Indication</label><span class="v" style="color: ${BRAND.red}; font-weight: 700;">${esc(diagnosis)}</span></div>` : ''}
      </div>

      ${pkgBanner}

      ${groupProfiles.map(pr => renderProfileSectionBlock(pr, report, showVisualChart)).join('')}

      ${general ? `<div class="rt-note plain"><h4>Clinical Diagnostic Note</h4><p>${esc(general)}</p></div>` : ''}

      <div class="rt-spacer"></div>

      ${isLastClinical ? signatureBlock(report, lab) : ''}

      <div style="margin-top: 2mm; padding-top: 1.5mm; border-top: 1px dashed #cbd5e1; font-size: 8px; color: #64748b; display: flex; justify-content: space-between; align-items: center;">
        <span>• The analytical results relate solely to the specimen received and tested. Clinical correlation is recommended.</span>
        <span style="font-family: 'IBM Plex Mono', monospace; font-weight: 700; color: #1e3a8a;">RT LAB VERIFIED REPORT</span>
      </div>

      <footer class="rt-foot">
        <span>Lab ID: ${esc(report.reportNumber)} • Sample Barcode: ${esc(p.barcode || p.labNumber)} • Page ${idx + 1} of ${total}</span>
        <span class="end">${idx === total - 1 ? '— END OF LABORATORY REPORT —' : 'CONTINUED ON NEXT PAGE'}</span>
      </footer>
    </div>
  </section>`;
}

/** The report pages only (for embedding in the in-app preview). Wrap in <div class="rt-root">. */
export function buildReportPages(
  report: LabReport,
  lab?: LabInfo,
  showVisualChart: boolean = true,
  options?: ReportRenderOptions
): string {
  const shouldIncludeInvoice = options?.includeInvoice ?? (report.attachInvoiceToReport !== false);
  const profiles = report.profiles || [];

  // When a package is applied or multiple profiles exist, pack profiles sequentially
  // one below another across 1 or more A4 pages; repeat patient header on every page
  // and place signatures on the LAST clinical report page ONLY.
  const hasSpecialProtocol = (pr: TestProfile) => isOgttProfile(pr) || isDfiProfile(pr);
  const useSequentialFlow = Boolean(report.packageApplied) || (profiles.length > 1 && profiles.every(pr => !hasSpecialProtocol(pr)));

  if (useSequentialFlow && profiles.length > 0) {
    const MAX_PAGE_LOAD = 24;
    const groups: TestProfile[][] = [];
    let currentGroup: TestProfile[] = [];
    let currentLoad = 0;

    profiles.forEach(pr => {
      const load = estimateProfileLoad(pr, showVisualChart);
      if (currentGroup.length > 0 && currentLoad + load > MAX_PAGE_LOAD) {
        groups.push(currentGroup);
        currentGroup = [pr];
        currentLoad = load;
      } else {
        currentGroup.push(pr);
        currentLoad += load;
      }
    });
    if (currentGroup.length > 0) groups.push(currentGroup);

    const total = groups.length + (shouldIncludeInvoice ? 1 : 0);
    const clinicalPages = groups
      .map((grp, i) =>
        buildCombinedPackagePageHtml(
          report,
          grp,
          i,
          total,
          lab,
          showVisualChart,
          i === groups.length - 1
        )
      )
      .join('');
    if (!shouldIncludeInvoice) return clinicalPages;
    return clinicalPages + invoicePageHtml(report, groups.length, total, lab, options);
  }

  const total = profiles.length + (shouldIncludeInvoice ? 1 : 0);
  const profilePages = profiles
    .map((pr, i) => pageHtml({ ...report, attachInvoiceToReport: shouldIncludeInvoice }, pr, i, total, lab, showVisualChart))
    .join('');
  if (!shouldIncludeInvoice) return profilePages;
  return profilePages + invoicePageHtml(report, profiles.length, total, lab, options);
}

export const REPORT_FONT_LINK =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&family=Cairo:wght@500;600;700;800&display=swap';

/** Clean case name for PDF filename & print document title (supports Arabic and English). */
export function reportCaseFileTitle(report: LabReport): string {
  const raw = String(report.patient?.fullName || '')
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+|\.+$/g, '');
  const fallback = String(report.patient?.labNumber || report.reportNumber || 'Patient')
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+|\.+$/g, '');
  return raw || fallback || 'Patient';
}

/** Full standalone HTML document (print window, PDF render, email attachment). */
export function buildReportDocument(
  report: LabReport,
  lab?: LabInfo,
  autoPrint = false,
  showVisualChart: boolean = true,
  options?: ReportRenderOptions
): string {
  const title = esc(reportCaseFileTitle(report));
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${REPORT_FONT_LINK}" rel="stylesheet">
<style>
  body { margin: 0; background: #e2e8f0; font-family: 'IBM Plex Sans', 'IBM Plex Sans Arabic', sans-serif; }
  .rt-page { box-shadow: 0 4px 20px rgba(0,0,0,.15); margin: 16px auto; }
  .bar { position: fixed; top: 12px; right: 12px; z-index: 99; display: flex; gap: 8px; }
  .bar button {
    background: #003b71;
    color: #ffffff;
    border: 0;
    padding: 10px 18px;
    border-radius: 6px;
    font: 600 13px 'IBM Plex Sans', 'IBM Plex Sans Arabic', sans-serif;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0,59,113,0.28);
  }
  ${REPORT_CSS}
  @media print {
    body { background: #ffffff !important; font-family: 'IBM Plex Sans', 'IBM Plex Sans Arabic', sans-serif !important; }
    .bar { display: none !important; }
    .rt-page {
      box-shadow: none !important;
      margin: 0 !important;
      width: 210mm !important;
      height: 297mm !important;
      min-height: 297mm !important;
      max-height: 297mm !important;
      overflow: hidden !important;
    }
  }
</style>
</head>
<body>
<div class="bar">
  <button onclick="fitRtPagesToA4(); window.print()">Print / Save as PDF</button>
</div>
<div class="rt-root">
  ${buildReportPages(report, lab, showVisualChart, options)}
</div>
<script>
${INLINE_FIT_SCRIPT}
window.addEventListener('beforeprint', fitRtPagesToA4);
window.onload = function() {
  var runFit = function() {
    fitRtPagesToA4();
    ${autoPrint ? 'setTimeout(function(){ fitRtPagesToA4(); window.print(); }, 450);' : ''}
  };
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(runFit).catch(runFit);
  } else {
    runFit();
  }
};
</script>
</body>
</html>`;
}
