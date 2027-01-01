import { LabReport, LabInfo } from '../types/lab';
import type { LoyaltyConfig, LoyaltyTier, PatientLoyaltyProfile } from '../types';
import { nextTierProgress, pointsCashValue, redemptionSummaryText, resolveProfileTier, tierDiscountRate } from './loyaltyEngine';

export const BRANCH_MAIN_ADDRESS = 'ميدان المساحة شارع الملك فيصل - الجيزة';
export const LAB_NAME_AR = 'معامل RT للتحاليل الطبية والتشخيصية';
export const LAB_PHONE = '01100874444';
export const LAB_PHONE_SECONDARY = '01013242777';
export const LAB_PHONES_DISPLAY = '01100874444 — 01013242777';
export const LAB_WHATSAPP = '01100046841';
export const INSTAPAY_IPA = '01100874444 @instapay';
export const WALLET_VODAFONE = '01124485444';
export const GOOGLE_MAPS_BRANCH_URL = 'https://maps.google.com/?q=El-Mesaha+Square+King+Faisal+Street+Giza+Egypt';

/** Formats Egyptian local numbers to standard international format (201xxxxxxxxx) */
export function formatEgyptianPhoneForWhatsApp(phone: string): string {
  let cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('002')) cleaned = cleaned.substring(3);
  if (cleaned.startsWith('+2')) cleaned = cleaned.substring(2);
  if (cleaned.startsWith('01') && cleaned.length === 11) {
    cleaned = '20' + cleaned.substring(1);
  } else if (!cleaned.startsWith('20') && cleaned.length === 10 && cleaned.startsWith('1')) {
    cleaned = '20' + cleaned;
  }
  return cleaned;
}

/** Opens WhatsApp Web or App with target phone and pre-filled message */
export function openWhatsApp(phone: string, message: string): void {
  const intlPhone = formatEgyptianPhoneForWhatsApp(phone);
  const encoded = encodeURIComponent(message);
  const url = `https://api.whatsapp.com/send?phone=${intlPhone}&text=${encoded}`;
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/** شروط واحتياطات التحاليل: تُبنى تلقائياً باللغة العربية فقط وحسب تحاليل كل حجز على حدة */
export function buildTestPrecautions(
  tests: { nameAr?: string; nameEn?: string; code?: string; fastingInstructions?: string }[] = [],
  fastingHours = 0,
  isHomeVisit = false
): string[] {
  const haystack = tests.map(t => `${t.nameAr || ''} ${t.nameEn || ''} ${t.code || ''}`).join(' | ');
  const tips: string[] = [];
  const add = (...items: string[]) => items.forEach(item => { if (item && !tips.includes(item)) tips.push(item); });

  const rules: { pattern: RegExp; tips: string[] }[] = [
    { pattern: /سكر صائم|fasting blood sugar|fasting glucose|\bfbs\b|ogtt|\bgtt\b/i, tips: ['تحليل السكر الصائم أو منحنى السكر: الصيام من ٨ إلى ١٢ ساعة قبل السحب (شرب الماء مسموح فقط).'] },
    { pattern: /فاطر|بعد الأكل|postprandial|\bppbs\b|2hpp|2-hour/i, tips: ['تحليل السكر الفاطر بعد الأكل: يتم السحب بعد ساعتين بالضبط من بداية تناول وجبة كاملة.'] },
    { pattern: /سكر عشوائي|random blood sugar|\brbs\b/i, tips: ['تحليل السكر العشوائي: لا يشترط الصيام.'] },
    { pattern: /سكر تراكمي|hba1c|glycated/i, tips: ['تحليل السكر التراكمي: لا يشترط الصيام ويمكن سحب العينة في أي وقت.'] },
    { pattern: /دهون|كوليسترول|triglycer|lipid|chol|\bldl\b|\bhdl\b|\bvldl\b/i, tips: ['تحليل الدهون والكوليسترول: الصيام من ١٢ إلى ١٤ ساعة مع تجنب الوجبات الدسمة في اليوم السابق.'] },
    { pattern: /وظائف كبد|\blft\b|liver|\balt\b|\bast\b|\bsgot\b|\bsgpt\b|bilirubin|\balp\b|\bggt\b/i, tips: ['تحليل وظائف الكبد: يُفضل الصيام من ٤ إلى ٦ ساعات قبل سحب العينة.'] },
    { pattern: /وظائف كلى|\bkft\b|kidney|creatinine|urea|uric/i, tips: ['تحليل وظائف الكلى وحمض البوليك: شرب كمية كافية من الماء وتجنب اللحوم الحمراء والمجهود الشاق في اليوم السابق.'] },
    { pattern: /صورة دم|دم كاملة|\bcbc\b|\besr\b|\bcrp\b|هيموجلوبين|hemoglobin/i, tips: ['تحليل صورة الدم الكاملة ومؤشرات الالتهاب: لا يشترط الصيام.'] },
    { pattern: /غدة درقية|\btsh\b|\bft3\b|\bft4\b|\bt3\b|\bt4\b|thyroid/i, tips: ['تحاليل الغدة الدرقية: التوقف عن الفيتامينات المحتوية على البيوتين قبل السحب بـ ٤٨ ساعة، والسحب قبل جرعة دواء الغدة الصباحية.'] },
    { pattern: /هرمون|hormone|prolactin|testosterone|estradiol|\be2\b|\bfsh\b|\blh\b|cortisol|\bamh\b/i, tips: ['التحاليل الهرمونية (مثل هرمون اللبن والكورتيزول): يُفضل السحب صباحاً بين ٨ و١٠ صباحاً بعد راحة تامة من ١٥ إلى ٣٠ دقيقة.'] },
    { pattern: /فيتامين د|vitamin d|vit d|كالسيوم|calcium/i, tips: ['تحليل فيتامين دال والكالسيوم: لا يشترط الصيام.'] },
    { pattern: /حديد|ferritin|\biron\b|transferrin|\btibc\b/i, tips: ['تحاليل الحديد ومخزون الحديد: يُفضل السحب صباحاً بعد صيام ٤ إلى ٦ ساعات وقبل تناول مكملات الحديد.'] },
    { pattern: /سيولة|\bpt\b|\binr\b|\baptt\b|d.?dimer|fibrinogen/i, tips: ['تحاليل سيولة الدم: يرجى إبلاغ فريق السحب إذا كنت تتناول أدوية سيولة مثل الأسبرين أو الماريفان وتوقيت آخر جرعة.'] },
    { pattern: /مزرعة|culture|حساسية|sensitivity/i, tips: ['تحليل المزرعة والحساسية: التوقف عن المضادات الحيوية قبل تجميع العينة من ٤٨ إلى ٧٢ ساعة أو إبلاغ المعمل.'] },
    { pattern: /جرثومة|هيليكوباكتر|h\.?\s*pylori/i, tips: ['تحليل جرثومة المعدة: يُفضل التوقف عن المضادات الحيوية وأدوية المعدة والحموضة لمدة ١٤ يوماً قبل الفحص إن أمكن.'] },
    { pattern: /بول|urine|microalbumin/i, tips: ['تحليل البول: عينة بول وسطى في عبوة معقمة (يُفضل أول بول صباحاً).'] },
    { pattern: /براز|stool|parasite/i, tips: ['تحليل البراز: عينة طازجة في عبوة معقمة نظيفة وجافة دون اختلاط بالماء.'] },
    { pattern: /حمل|pregnancy|hcg|beta/i, tips: ['تحليل الحمل: لا يشترط الصيام ويمكن إجراؤه في أي وقت.'] },
    { pattern: /\bpsa\b|prostate/i, tips: ['تحليل دلالات البروستاتا: الامتناع عن الجماع أو القسطرة أو ركوب الدراجات لمدة ٤٨ ساعة قبل السحب.'] },
    { pattern: /dfi|dna\s*fragment|تكسير.*حمض|تفتت.*حمض|halosperm|scsa/i, tips: ['تحليل تكسير الحمض النووي للحيوانات المنوية: الامتناع عن القذف لمدة يومين إلى ٥ أيام فقط قبل العينة، وتجنب الحرارة المرتفعة والتدخين، وتوصيل العينة للمعمل خلال ٣٠ دقيقة.'] },
    { pattern: /سائل منوي|semen|sperm/i, tips: ['تحليل السائل المنوي: الامتناع من ٣ إلى ٥ أيام قبل العينة وتسليمها بالمعمل خلال ٢٠ دقيقة.'] }
  ];
  rules.forEach(rule => { if (rule.pattern.test(haystack)) add(...rule.tips); });

  tests.forEach(t => {
    const inst = (t.fastingInstructions || '').trim();
    const hasArabic = /[\u0600-\u06FF]/.test(inst);
    if (inst && hasArabic && inst !== 'لا يتطلب صيام' && inst !== 'لا يشترط الصيام') {
      const cleanName = (t.nameAr || 'تحليل طبي').replace(/[A-Za-z0-9_()\/\-]+/g, ' ').replace(/\s+/g, ' ').trim() || 'تحليل طبي';
      add(`${cleanName}: ${inst}`);
    }
  });

  if (fastingHours > 0) add(`الصيام لمدة ${fastingHours} ساعة قبل سحب العينة (شرب الماء مسموح فقط).`);
  add(
    isHomeVisit
      ? 'يرجى تجهيز بطاقة الرقم القومي أو روشتة الطبيب (إن وجدت) قبل وصول مسؤول السحب بـ ١٠ دقائق.'
      : 'يرجى الحضور إلى الفرع قبل الموعد بـ ١٠ دقائق لاستكمال إجراءات الاستقبال والسحب.'
  );
  add('يرجى إبلاغ فريق السحب بأي أدوية مزمنة أو أدوية سيولة أو حمل حالي.');
  return tips.slice(0, 12);
}

/** استخراج اسم التحليل باللغة العربية فقط لرسائل الحجز للمرضى */
export function formatArabicTestNameOnly(t: { nameAr?: string; nameEn?: string; code?: string }): string {
  const ar = (t.nameAr || '').trim();
  if (ar && /[\u0600-\u06FF]/.test(ar)) {
    return ar
      .replace(/\([A-Za-z0-9\s\-\/+\.&,]+\)/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  const combined = `${t.nameEn || ''} ${t.code || ''}`.toLowerCase();
  if (/cbc|complete blood/.test(combined)) return 'صورة دم كاملة';
  if (/lipid|chol|trigly/.test(combined)) return 'صورة دهون وكوليسترول';
  if (/liver|lft|alt|ast|bilirubin/.test(combined)) return 'وظائف كبد';
  if (/kidney|kft|renal|creatinine|urea/.test(combined)) return 'وظائف كلى';
  if (/thyroid|tft|tsh|ft3|ft4/.test(combined)) return 'وظائف الغدة الدرقية';
  if (/hba1c|glycated/.test(combined)) return 'سكر تراكمي';
  if (/fasting.*glucose|fasting.*sugar|\bfbs\b/.test(combined)) return 'سكر صائم';
  if (/postprandial|\bppbs\b|2hpp/.test(combined)) return 'سكر فاطر بعد ساعتين';
  if (/random.*glucose|\brbs\b/.test(combined)) return 'سكر عشوائي';
  if (/urine/.test(combined)) return 'تحليل بول كامل';
  if (/stool/.test(combined)) return 'تحليل براز كامل';
  if (/ferritin|iron/.test(combined)) return 'تحليل حديد ومخزون حديد';
  if (/vitamin d|vit d/.test(combined)) return 'تحليل فيتامين دال';
  if (/vitamin b12|vit b12/.test(combined)) return 'تحليل فيتامين ب١٢';
  if (/calcium/.test(combined)) return 'تحليل كالسيوم';
  if (/uric acid/.test(combined)) return 'تحليل حمض البوليك';
  if (/esr/.test(combined)) return 'سرعة ترسيب';
  if (/crp/.test(combined)) return 'تحليل التهاب بالدم';
  if (/pt|inr|aptt/.test(combined)) return 'تحاليل سيولة الدم';
  if (/culture/.test(combined)) return 'تحليل مزرعة وحساسية';
  if (/h\.?\s*pylori/.test(combined)) return 'تحليل جرثومة المعدة';
  if (/psa/.test(combined)) return 'تحليل دلالات البروستاتا';
  if (/hcg|pregnancy/.test(combined)) return 'تحليل حمل';
  if (/dfi|dna\s*fragment/.test(combined)) return 'تحليل تكسير الحمض النووي للحيوانات المنوية';
  if (/semen/.test(combined)) return 'تحليل سائل منوي';
  return 'فحص مخبري طبي';
}

const ABBREVIATION_RULES: { pattern: RegExp; abbr: string }[] = [
  { pattern: /dfi_auto|automated.*scsa|scsa.*flow|dfi.*automated|تكسير.*آلي/i, abbr: 'DFI (Automated)' },
  { pattern: /dfi_manual|manual.*scd|halosperm|dfi.*manual|تكسير.*يدوي/i, abbr: 'DFI (Manual)' },
  { pattern: /\bdfi\b|\bsdfi\b|dna\s*fragment|fragmentation index|تكسير.*حمض|تفتت.*حمض|تجزؤ.*حمض/i, abbr: 'DFI' },
  { pattern: /\bcbc\b|complete blood count|صورة دم|دم كاملة/i, abbr: 'CBC' },
  { pattern: /\bhba1c\b|سكر تراكمي|glycated/i, abbr: 'HbA1c' },
  { pattern: /\bfbs\b|سكر صائم|fasting (blood )?(glucose|sugar)/i, abbr: 'FBS' },
  { pattern: /\bppbs\b|\b2hpp\b|فاطر|بعد الأكل|postprandial/i, abbr: '2h-PPBS' },
  { pattern: /\brbs\b|سكر عشوائي|random (blood )?(glucose|sugar)/i, abbr: 'RBS' },
  { pattern: /\bogtt\b|منحنى سكر|glucose tolerance/i, abbr: 'OGTT' },
  { pattern: /\bhoma.?ir\b|مقاومة انسولين|insulin resistance/i, abbr: 'HOMA-IR' },
  { pattern: /fasting insulin|serum insulin|أنسولين/i, abbr: 'Insulin' },
  { pattern: /c.?peptide/i, abbr: 'C-Peptide' },
  { pattern: /lipid profile|صورة دهون/i, abbr: 'Lipid Profile' },
  { pattern: /\btg\b|triglycer|دهون ثلاثية/i, abbr: 'TG' },
  { pattern: /total cholesterol|كوليسترول كلي/i, abbr: 'Chol' },
  { pattern: /\bhdl\b/i, abbr: 'HDL-C' },
  { pattern: /\bldl\b/i, abbr: 'LDL-C' },
  { pattern: /liver function|\blft\b|وظائف كبد/i, abbr: 'LFT' },
  { pattern: /\bsgpt\b|\balt\b/i, abbr: 'ALT' },
  { pattern: /\bsgot\b|\bast\b/i, abbr: 'AST' },
  { pattern: /\balp\b|alkaline phosphatase/i, abbr: 'ALP' },
  { pattern: /\bggt\b/i, abbr: 'GGT' },
  { pattern: /bilirubin|صفراء/i, abbr: 'Bilirubin (T/D)' },
  { pattern: /albumin.*creatinine|\bacr\b|microalbumin/i, abbr: 'ACR' },
  { pattern: /kidney function|\bkft\b|\brft\b|renal.*function|وظائف كلى/i, abbr: 'KFT' },
  { pattern: /creatinine|كرياتينين/i, abbr: 'Creat' },
  { pattern: /\burea\b|\bbun\b|بولينا/i, abbr: 'Urea / BUN' },
  { pattern: /uric acid|حمض البوليك|نقرس/i, abbr: 'Uric Acid' },
  { pattern: /thyroid profile|\btft\b|thyroid.*panel|غدة درقية/i, abbr: 'TFT (TSH/FT3/FT4)' },
  { pattern: /\btsh\b/i, abbr: 'TSH' },
  { pattern: /\bft3\b|free t3/i, abbr: 'FT3' },
  { pattern: /\bft4\b|free t4/i, abbr: 'FT4' },
  { pattern: /\bt3\b/i, abbr: 'T3' },
  { pattern: /\bt4\b/i, abbr: 'T4' },
  { pattern: /\bpth\b|parathyroid/i, abbr: 'PTH' },
  { pattern: /\besr\b|سرعة ترسيب/i, abbr: 'ESR' },
  { pattern: /hs.?crp/i, abbr: 'hs-CRP' },
  { pattern: /\bcrp\b/i, abbr: 'CRP' },
  { pattern: /pt\s*\/?\s*inr|\binr\b|prothrombin|سيولة/i, abbr: 'PT / INR' },
  { pattern: /\baptt\b|\bptt\b/i, abbr: 'APTT' },
  { pattern: /d.?dimer/i, abbr: 'D-Dimer' },
  { pattern: /ferritin|مخزون حديد/i, abbr: 'Ferritin' },
  { pattern: /serum iron|\biron\b|حديد/i, abbr: 'Fe (Iron)' },
  { pattern: /\btibc\b/i, abbr: 'TIBC' },
  { pattern: /vitamin d|vit\.?\s*d|25-oh|فيتامين د/i, abbr: 'Vit D' },
  { pattern: /vitamin b12|vit\.?\s*b12|cobalamin|فيتامين ب12/i, abbr: 'Vit B12' },
  { pattern: /folate|folic/i, abbr: 'Folate (B9)' },
  { pattern: /calcium|\bca\b|كالسيوم/i, abbr: 'Ca' },
  { pattern: /magnesium|\bmg\b|ماغنسيوم/i, abbr: 'Mg' },
  { pattern: /zinc|\bzn\b|زنك/i, abbr: 'Zn' },
  { pattern: /electrolytes|أملاح دم/i, abbr: 'Na / K / Cl' },
  { pattern: /urine.*culture|مزرعة بول/i, abbr: 'Urine C&S' },
  { pattern: /stool.*culture|مزرعة براز/i, abbr: 'Stool C&S' },
  { pattern: /culture|مزرعة/i, abbr: 'Culture & Sens.' },
  { pattern: /urine analysis|urinalysis|تحليل بول/i, abbr: 'Urine' },
  { pattern: /stool analysis|تحليل براز/i, abbr: 'Stool' },
  { pattern: /calprotectin/i, abbr: 'Calprotectin' },
  { pattern: /occult blood|ifobt/i, abbr: 'FOBT' },
  { pattern: /h\.?\s*pylori.*(stool|ag)|جرثومة المعدة بالبراز/i, abbr: 'H. Pylori Ag' },
  { pattern: /hbv.*dna|viral load/i, abbr: 'HBV DNA PCR' },
  { pattern: /hbsag|فيروس ب/i, abbr: 'HBsAg' },
  { pattern: /hcv|فيروس سي/i, abbr: 'HCV Ab' },
  { pattern: /\bhiv\b/i, abbr: 'HIV 1/2' },
  { pattern: /free psa/i, abbr: 'Free PSA' },
  { pattern: /total psa|\bpsa\b|بروستاتا/i, abbr: 'Total PSA' },
  { pattern: /\bafp\b|alpha.?fetoprotein/i, abbr: 'AFP' },
  { pattern: /\bcea\b|carcinoembryonic/i, abbr: 'CEA' },
  { pattern: /ca\s*125/i, abbr: 'CA-125' },
  { pattern: /ca\s*19.?9/i, abbr: 'CA 19-9' },
  { pattern: /ca\s*15.?3/i, abbr: 'CA 15-3' },
  { pattern: /beta.?hcg|\bhcg\b|حمل رقمي/i, abbr: 'β-hCG' },
  { pattern: /prolactin|هرمون اللبن/i, abbr: 'PRL' },
  { pattern: /\bfsh\b/i, abbr: 'FSH' },
  { pattern: /\blh\b/i, abbr: 'LH' },
  { pattern: /estradiol|\be2\b/i, abbr: 'E2' },
  { pattern: /progesterone/i, abbr: 'Progesterone' },
  { pattern: /free testosterone/i, abbr: 'Free Testo' },
  { pattern: /testosterone|تستوستيرون/i, abbr: 'Testosterone' },
  { pattern: /dhea.?s/i, abbr: 'DHEA-S' },
  { pattern: /cortisol|كورتيزول/i, abbr: 'Cortisol' },
  { pattern: /\bamh\b|مخزون مبيض/i, abbr: 'AMH' },
  { pattern: /semen|سائل منوي/i, abbr: 'Semen' },
  { pattern: /troponin i/i, abbr: 'cTnI' },
  { pattern: /troponin t/i, abbr: 'cTnT' },
  { pattern: /ck.?mb/i, abbr: 'CK-MB' },
  { pattern: /\bcpk\b|\bck\b/i, abbr: 'CPK' },
  { pattern: /\basot\b|ميكروب سبحي/i, abbr: 'ASOT' },
  { pattern: /rheumatoid factor|\brf\b|روماتويد/i, abbr: 'RF' },
  { pattern: /anti.?ccp/i, abbr: 'Anti-CCP' },
  { pattern: /anti.?dsdna/i, abbr: 'Anti-dsDNA' },
  { pattern: /\bana\b|antinuclear/i, abbr: 'ANA' },
  { pattern: /\bg6pd\b/i, abbr: 'G6PD' },
  { pattern: /reticulocyte/i, abbr: 'Retics' },
  // Common single-parameter abbreviations (CBC, Chemistry, Electrolytes)
  { pattern: /hemoglobin|haemoglobin|\bhgb\b|\bhb\b/i, abbr: 'Hb' },
  { pattern: /hematocrit|haematocrit|\bhct\b|\bpcv\b/i, abbr: 'HCT' },
  { pattern: /\brbc\b|red blood cells/i, abbr: 'RBCs' },
  { pattern: /\bmcv\b/i, abbr: 'MCV' },
  { pattern: /\bmchc\b/i, abbr: 'MCHC' },
  { pattern: /\bmch\b/i, abbr: 'MCH' },
  { pattern: /\brdw\b/i, abbr: 'RDW' },
  { pattern: /\bwbc\b|white blood cells|total leucocyt|tlc/i, abbr: 'WBC' },
  { pattern: /neutrophil|\bneut\b/i, abbr: 'Neut' },
  { pattern: /lymphocyt|\blymph\b/i, abbr: 'Lymph' },
  { pattern: /monocyt|\bmono\b/i, abbr: 'Mono' },
  { pattern: /eosinophil|\beos\b/i, abbr: 'Eos' },
  { pattern: /basophil|\bbaso\b/i, abbr: 'Baso' },
  { pattern: /platelet|\bplt\b/i, abbr: 'PLT' },
  { pattern: /\bmpv\b/i, abbr: 'MPV' },
  { pattern: /total bilirubin|t\.?\s*bilirubin/i, abbr: 'T.Bil' },
  { pattern: /direct bilirubin|d\.?\s*bilirubin/i, abbr: 'D.Bil' },
  { pattern: /indirect bilirubin/i, abbr: 'I.Bil' },
  { pattern: /albumin|\balb\b/i, abbr: 'Alb' },
  { pattern: /total protein/i, abbr: 'T.Prot' },
  { pattern: /sodium|\bna\+?\b/i, abbr: 'Na' },
  { pattern: /potassium|\bk\+?\b/i, abbr: 'K' },
  { pattern: /chloride|\bcl-?\b/i, abbr: 'Cl' },
  { pattern: /phosphorus|\bpo4\b/i, abbr: 'PO4' }
];

export function formatTestAbbreviation(t: { nameAr?: string; nameEn?: string; code?: string }): string {
  const code = (t.code || '').trim();
  const en = (t.nameEn || '').trim();
  const ar = (t.nameAr || '').trim();
  const combined = `${en} ${ar} ${code}`.trim();

  // 1. Check comprehensive clinical abbreviation dictionary FIRST
  for (const rule of ABBREVIATION_RULES) {
    if (rule.pattern.test(combined)) {
      return rule.abbr;
    }
  }

  // 2. Clean short medical code (ignore internal IDs like IND_*, PROF_*, TEST_*, or underscored slugs)
  const genericCodes = new Set(['TEST', 'INDIVIDUAL', 'PROFILE', 'LAB', 'PKG', 'CUSTOM', '']);
  if (
    code &&
    !genericCodes.has(code.toUpperCase()) &&
    !/^(IND|PROF|TEST|LAB|PKG)[-_]/i.test(code) &&
    !code.includes('_') &&
    code.length <= 12
  ) {
    return code.toUpperCase();
  }

  // 3. Extract parenthesized medical acronym from English name e.g. "Anti-Müllerian Hormone (AMH)" -> "AMH"
  const parenMatch = en.match(/\(([A-Za-z0-9\-\/+\s]{2,14})\)/);
  if (parenMatch && parenMatch[1]) {
    const inner = parenMatch[1].trim();
    if (!/^(serum|plasma|blood|urine|stool|whole|total|manual|auto)$/i.test(inner)) {
      return inner;
    }
  }

  if (en && en.length <= 20) return en;
  if (en) {
    const words = en.replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      const initials = words
        .filter(w => !/^(of|and|in|the|for|with|total|serum|blood)$/i.test(w))
        .map(w => w[0]?.toUpperCase() || '')
        .join('')
        .slice(0, 6);
      if (initials.length >= 2) return initials;
    }
    return en.slice(0, 20);
  }
  return ar || 'LAB';
}

/** Executive RT Medical Booking Confirmation Message */
export function formatBookingConfirmationWhatsAppMessage(params: {
  patientName: string;
  labNumber: string;
  barcode?: string;
  phone?: string;
  date: string;
  time: string;
  isHomeVisit: boolean;
  address?: string;
  deliveryNotes?: string;
  visitSpecialist?: string;
  branchRepresentative?: string;
  branchName?: string;
  branchSpecialties?: string[];
  branchAddress?: string;
  branchPhone?: string;
  branchGoogleMapsUrl?: string;
  testsList?: string;
  testsDetails?: { nameAr: string; nameEn?: string; code?: string; price?: number }[];
  packageName?: string;
  packagePrice?: number;
  packageOriginalPrice?: number;
  extraTestsDetails?: { nameAr: string; nameEn?: string; code?: string; price?: number }[];
  subtotal: number;
  testsSubtotal?: number;
  grossTotal?: number;
  discountAmount: number;
  discountLabel: string;
  visitFee?: number;
  netAmount: number;
  paidAmount?: number;
  remainingAmount?: number;
  paymentMethod: string;
  fastingHours?: number;
  customLabInfo?: LabInfo;
}): string {
  const labTitle = (params.customLabInfo?.labNameAr || 'معامل آر تي للتحاليل الطبية والتشخيصية').replace(/\bRT\b/gi, 'آر تي');
  const supervision = (params.customLabInfo?.supervisionAr || 'تحت إشراف الأستاذ الدكتور رامي مختار — استشاري الباثولوجيا الإكلينيكية بطب قصر العيني').replace(/\bCEO\b/gi, '');
  const branchAddr = params.branchAddress || params.customLabInfo?.mainAddress || BRANCH_MAIN_ADDRESS;
  const contactPhone = params.branchPhone || params.customLabInfo?.phone || params.customLabInfo?.hotline || LAB_PHONE;
  const whatsappLine = params.customLabInfo?.whatsapp || LAB_WHATSAPP;
  const instapay = (params.customLabInfo?.instapay || INSTAPAY_IPA).replace(/@instapay/gi, '').trim();
  const vodafoneCash = params.customLabInfo?.vodafoneCash || WALLET_VODAFONE;
  const mapsLink = params.branchGoogleMapsUrl || GOOGLE_MAPS_BRANCH_URL;

  // 1. أسماء التحاليل باللغة العربية فقط وخاصة بكل حجز
  let testsBlock = '';
  const uniqueArabicNames = (list: { nameAr?: string; nameEn?: string; code?: string }[]) => {
    const seen = new Set<string>();
    const out: string[] = [];
    list.forEach(item => {
      const arName = formatArabicTestNameOnly(item);
      if (arName && !seen.has(arName)) {
        seen.add(arName);
        out.push(arName);
      }
    });
    return out;
  };

  if (params.packageName) {
    const cleanPkgName = params.packageName.replace(/\([A-Za-z0-9\s\-\/]+\)/g, '').trim();
    testsBlock += `• *الباقة المختارة:* ${cleanPkgName}\n`;
    if (params.testsDetails && params.testsDetails.length > 0) {
      const included = uniqueArabicNames(params.testsDetails).join(' — ');
      testsBlock += `• *التحاليل المشمولة بالباقة:* ${included}\n`;
    }
    if (params.extraTestsDetails && params.extraTestsDetails.length > 0) {
      const extras = uniqueArabicNames(params.extraTestsDetails).join(' — ');
      testsBlock += `• *تحاليل إضافية:* ${extras}\n`;
    }
  } else if (params.testsDetails && params.testsDetails.length > 0) {
    const arList = uniqueArabicNames(params.testsDetails);
    testsBlock += `• *التحاليل المحجوزة:* ${arList.join(' — ')}\n`;
  } else if (params.testsList) {
    const parsedItems = params.testsList
      .split(/[\n,،+|·]+/)
      .map(l => l.replace(/\(?\d[\d.,]*\s*(?:ج\.?م|EGP)\)?/gi, '').replace(/^•\s*/, '').trim())
      .filter(Boolean);
    const arNames = uniqueArabicNames(parsedItems.map(item => ({ nameEn: item, nameAr: item })));
    testsBlock += `• *التحاليل المحجوزة:* ${(arNames.length > 0 ? arNames : parsedItems).join(' — ')}\n`;
  } else {
    testsBlock += '• فحوصات مخبرية طبية\n';
  }

  // 2. Branch / Visit Metadata
  const homeVisitSpecialist = (params.visitSpecialist || '').trim() || 'أخصائي السحب المنزلي المعتمد';
  const branchRep = (params.branchRepresentative || '').trim() || 'فريق الاستقبال وخدمة العملاء';
  const branchSpecsText = params.branchSpecialties && params.branchSpecialties.length > 0
    ? `\n• *تخصصات الفرع:* ${params.branchSpecialties.join(' · ')}`
    : '';

  const introLine = params.isHomeVisit
    ? 'يسعدنا تأكيد حجز موعد *الزيارة المنزلية لسحب العينات الطبية* بنجاح ✅'
    : 'يسعدنا تأكيد حجز موعدكم *للحضور وإجراء التحاليل الطبية بالفرع* بنجاح ✅';

  const locBlock = params.isHomeVisit
    ? [
        '• *نوع الخدمة:* سحب منزلي خاص بأدوات معقمة 🏠',
        `• *الفرع المنفذ:* ${params.branchName || 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة'}${branchSpecsText}`,
        `• *العنوان:* ${params.address || 'مسجل لدى فريق الزيارات'}${params.deliveryNotes ? ` (${params.deliveryNotes})` : ''}`,
        `• *أخصائي الزيارة:* *${homeVisitSpecialist}*`
      ].join('\n')
    : [
        '• *نوع الخدمة:* استقبال بالفرع بدون انتظار 🏥',
        `• *الفرع:* *${params.branchName || 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة'}*${branchSpecsText}`,
        `• *العنوان:* ${branchAddr}`,
        `• *الموقع على الخريطة:* ${mapsLink}`,
        `• *مسؤول الاستقبال:* *${branchRep}*`
      ].join('\n');

  const visitSpecificNote = params.isHomeVisit
    ? 'سيصلكم أخصائي السحب في الموعد المحدد بكامل الأدوات المعقمة والمغلقة للاستخدام الفردي.'
    : 'عند الوصول للفرع يرجى التوجه للاستقبال وإبراز رقم الملف لسرعة السحب مباشرة.';

  // 3. Financial Summary
  const visitFee = params.isHomeVisit ? Math.max(0, Math.round(Number(params.visitFee) || 0)) : 0;
  const discount = Math.max(0, Math.round(Number(params.discountAmount) || 0));
  const netAfterDiscount = Math.max(0, Math.round(Number(params.netAmount) || 0));

  let rawTestsSubtotal = 0;
  if (params.testsSubtotal !== undefined && params.testsSubtotal > 0) {
    rawTestsSubtotal = Math.round(Number(params.testsSubtotal));
  } else if (params.packageName && params.packagePrice !== undefined) {
    const extraCost = (params.extraTestsDetails || []).reduce((s, t) => s + (Number(t.price) || 0), 0);
    rawTestsSubtotal = Math.round(Number(params.packagePrice) + extraCost);
  } else if (params.grossTotal !== undefined && params.grossTotal > 0) {
    rawTestsSubtotal = Math.max(0, Math.round(Number(params.grossTotal) - visitFee));
  } else {
    rawTestsSubtotal = Math.max(0, Math.round(Number(params.subtotal) || 0));
  }

  let testsAfterDiscount = Math.max(0, netAfterDiscount - visitFee);
  if (rawTestsSubtotal > 0 && discount >= 0) {
    const computedTestsAfterDiscount = Math.max(0, rawTestsSubtotal - discount);
    if (Math.abs((computedTestsAfterDiscount + visitFee) - netAfterDiscount) <= 2 || netAfterDiscount === 0) {
      testsAfterDiscount = computedTestsAfterDiscount;
    }
  }
  const finalTotal = Math.max(0, netAfterDiscount || (testsAfterDiscount + visitFee));
  const paidNum = params.paidAmount !== undefined ? Math.max(0, Math.round(Number(params.paidAmount))) : undefined;
  const remNum = params.remainingAmount !== undefined ? Math.max(0, Math.round(Number(params.remainingAmount))) : undefined;

  const precautions = buildTestPrecautions(
    [...(params.testsDetails || []), ...(params.extraTestsDetails || [])],
    params.fastingHours || 0,
    params.isHomeVisit
  );

  const financialLines: string[] = [];
  if (rawTestsSubtotal > testsAfterDiscount) {
    financialLines.push(`• إجمالي التحاليل قبل الخصم: ${rawTestsSubtotal} ج.م`);
  }
  if (discount > 0) {
    financialLines.push(`• الخصم المطبق${params.discountLabel ? ` (${params.discountLabel})` : ''}: -${discount} ج.م`);
  }
  financialLines.push(`• صافي التحاليل: *${testsAfterDiscount} ج.م*`);
  financialLines.push(
    params.isHomeVisit
      ? `• رسوم الزيارة المنزلية: *${visitFee > 0 ? `${visitFee} ج.م` : 'مجانية (0 ج.م)'}*`
      : '• رسوم الزيارة: *0 ج.م (سحب بالفرع)*'
  );
  financialLines.push(`• *الإجمالي المستحق:* *${finalTotal} ج.م*`);
  if (paidNum !== undefined && paidNum > 0) {
    financialLines.push(
      `• المدفوع: *${paidNum} ج.م*${remNum && remNum > 0 ? ` | المتبقي: *${remNum} ج.م*` : ' (مسدد بالكامل ✓)'}`
    );
  }

  return `🏥 *${labTitle}*
_${supervision}_
━━━━━━━━━━━━━━━━━━━━
أهلاً بحضرتك أ/ *${params.patientName.trim()}*
${introLine}

📌 *ملخص الحجز والملف الطبي*
• *رقم الملف الطبي:* #${params.labNumber}${params.barcode ? ` | رقم الباركود: *${params.barcode}*` : ''}
• *الموعد المحدد:* *${params.date}* — الساعة *${params.time}*
${params.phone ? `• *رقم الهاتف:* ${params.phone}\n` : ''}${locBlock}

🧪 *التحاليل المطلوبة لهذا الحجز*
${testsBlock.trimEnd()}

💳 *البيان المالي*
${financialLines.join('\n')}
• *الدفع الإلكتروني (اختياري):* تطبيق إنستاباي (${instapay}) | محفظة فودافون كاش (${vodafoneCash})

⚠️ *شروط وإرشادات التحضير الخاصة بهذا الحجز فقط*
• ${visitSpecificNote}
${precautions.map(tip => `• ${tip}`).join('\n')}
• يرجى إبلاغنا مسبقاً في حال الرغبة في تأجيل أو تعديل الموعد.

━━━━━━━━━━━━━━━━━━━━
📞 *خدمة العملاء والحجز:* ${contactPhone || LAB_PHONES_DISPLAY}
💬 *واتساب النتائج والاستفسارات:* ${whatsappLine}
*معامل آر تي — دقة نتائجك تبدأ من الثقة*`;
}

/** رسالة واتساب مبسطة باللغة العربية لتأكيد موعد الزيارة المنزلية أو الحضور للفرع */
export function formatAppointmentScheduleWhatsAppMessage(params: {
  patientName: string;
  appointmentNumber: string;
  visitType: 'home_visit' | 'branch_visit';
  scheduledDay: string;
  scheduledDate: string;
  scheduledTime: string;
  branchName: string;
  address?: string;
  requestedTests?: string;
  labNameAr?: string;
  branchPhone?: string;
}): string {
  const labTitle = (params.labNameAr || 'معامل آر تي للتحاليل الطبية').replace(/\bRT\b/gi, 'آر تي');
  const typeText = params.visitType === 'home_visit' ? 'زيارة منزلية لسحب العينات' : 'حضور للفرع الرئيسي';
  const locationLine =
    params.visitType === 'home_visit'
      ? `• *العنوان:* ${params.address || 'سيتم التأكيد عند التواصل'}`
      : `• *المكان:* ${params.branchName || 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة'}`;

  return `🏥 *${labTitle}*
أهلاً بحضرتك أ/ *${params.patientName.trim()}*

تم تحديد موعدكم المبدئي لإجراء التحاليل الطبية كالتالي:
• *رقم الطلب:* ${params.appointmentNumber}
• *نوع الخدمة:* ${typeText}
• *اليوم:* ${params.scheduledDay}
• *التاريخ:* ${params.scheduledDate}
• *الساعة:* ${params.scheduledTime}
${locationLine}
${params.requestedTests ? `• *التحاليل المطلوبة:* ${params.requestedTests}\n` : ''}
⏳ *يرجى الرد بكلمة (موافق / تأكيد) لتفعيل وإتمام الحجز بشكل نهائي.*
📞 للاستفسار أو تعديل الموعد: ${params.branchPhone || LAB_PHONE}

مع تمنياتنا لحضرتك بدوام الصحة والعافية.`;
}

/** Professional Results Notification Message */
export function formatWhatsAppMessage(report: LabReport, customLabInfo?: LabInfo): string {
  const p = report.patient;
  const profilesList = report.profiles.map(pr => `  • ${pr.titleEn} (${pr.titleAr})`).join('\n');
  const dateFormatted = p.sampleDate ? new Date(p.sampleDate).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB');
  const referringDr = p.referringDoctorTitle === 'Herself' || p.referringDoctorTitle === 'Himself'
    ? 'طلب فحص ذاتي (Self-Request)'
    : `${p.referringDoctorTitle} ${p.referringDoctorName}`.trim();
  const phoneDisplay = [customLabInfo?.hotline || LAB_PHONE, customLabInfo?.phone || LAB_PHONE_SECONDARY].filter(Boolean).join(' / ');
  const waDisplay = customLabInfo?.whatsapp || LAB_WHATSAPP;
  const addressDisplay = customLabInfo?.mainAddress || BRANCH_MAIN_ADDRESS;
  const labTitle = customLabInfo?.labNameAr || LAB_NAME_AR;

  return `🔬 *${labTitle}*
*${customLabInfo?.supervisionAr || 'أطباء واستشاريو كلية طب قصر العيني'}*
━━━━━━━━━━━━━━━━━━━━━
السيد/ة الفاضل/ة: *${p.fullName}* 🌸
يسعدنا إبلاغكم بجاهزية نتائج تحاليلكم الطبية واعتمادها رسمياً ✅

📋 *بيانات التقرير الطبي:*
• *رقم الملف / الباركود:* #${p.labNumber}
• *تاريخ سحب العينة:* ${dateFormatted}
• *الطبيب المعالج:* ${referringDr}

🧪 *الفحوصات الطبية المنجزة:*
${profilesList}

🩺 *حالة التقرير:* معتمد ومدقق رسمياً
• إشراف: *${report.staff?.pathologist || "أ.د. رامي مختار"}*
• تدقيق الجودة: ${report.staff?.verifiedBy || "د. مصطفى العوضي"}

📎 *استلام التقرير:*
يمكنكم استلام النسخة الورقية المعتمدة والمختومة من فرع المعمل، أو طلب إرسال النسخة الرقمية الرسمية (PDF) المعتمدة مباشرة عبر هذه المحادثة.

مع تمنيات أسرة *${labTitle}* لكم بموفور الصحة والعافية والشفاء التام 🌸
📞 الخط الساخن والهاتف: ${phoneDisplay} | واتساب: ${waDisplay}
📍 العنوان: ${addressDisplay}`;
}

/** Professional Sample Received / Post-Draw Notification */
export function formatPostSampleWhatsAppMessage(params: {
  patientName: string;
  labNumber: string;
  notes?: string;
  expectedTime?: string;
  loyaltyCardCode?: string;
  discountPercentage?: number;
  customLabInfo?: LabInfo;
}): string {
  const labTitle = params.customLabInfo?.labNameAr || LAB_NAME_AR;
  const loyaltyPart = params.loyaltyCardCode ? `
💳 *تم تفعيل كارت الولاء RT الخاص بكم بنجاح:*
• *رقم الكارت:* ${params.loyaltyCardCode}
• *نسبة الخصم الدائمة:* ${params.discountPercentage || 15}%
يمكنكم إبراز الكارت في زياراتكم القادمة للحصول على الخصم الفوري والنقاط التراكمية.` : '';

  return `🔬 *${labTitle}*
*معامل أ.د. رامي مختار — استشاريو الباثولوجيا الإكلينيكية (طب قصر العيني)*
━━━━━━━━━━━━━━━━━━━━━
عزيزنا المريض/ة: *${params.patientName}* 🌸
✅ *تم سحب واستلام عيناتكم الطبية بنجاح وفي انتظار التحليل المعملي.*

📋 *بيانات الإيصال:*
• *رقم الملف:* #${params.labNumber}
• *تاريخ ووقت السحب:* ${new Date().toLocaleDateString('en-GB')} — ${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
${params.notes ? `• *ملاحظات الفحص:* ${params.notes}\n` : ''}• *الموعد المتوقع لصدور النتيجة المعتمدة:* ${params.expectedTime || 'خلال ساعات قليلة اليوم بإذن الله'}

نعمل بأعلى معايير الدقة المعملية الدولية والأجهزة الآلية المتطورة. سيصلكم إشعار بالنتيجة فور اعتمادها.${loyaltyPart}

⭐ *خدمتكم شرف لنا وتمنياتنا لكم بالشفاء العاجل دائماً!* 🌹`;
}

const TIER_NAMES_AR: Record<LoyaltyTier, string> = {
  Silver: 'المستوى الفضي (Silver)',
  Gold: 'المستوى الذهبي (Gold)',
  Platinum: 'المستوى البلاتيني (Platinum)',
  VIP: 'نخبة الماس (Diamond VIP)'
};

/** رسالة شرح كارت الولاء ونظام النقاط والاستبدال والترقية التراكمية لإرسالها عبر الواتساب مع الكارت */
export function formatLoyaltyCardWhatsAppMessage(params: {
  profile: PatientLoyaltyProfile;
  config: LoyaltyConfig;
  labInfo?: LabInfo;
}): string {
  const { profile, config, labInfo } = params;
  const tier = resolveProfileTier(profile, config);
  const discountPct = tierDiscountRate(tier, config);
  const cashInfo = pointsCashValue(profile.totalPoints || 0, config);
  const progress = nextTierProgress(profile, config);
  const labName = labInfo?.labNameAr || LAB_NAME_AR;
  const supervision = labInfo?.supervisionAr || 'أطباء واستشاريو كلية طب قصر العيني';
  const hotline = labInfo?.hotline || LAB_PHONE;
  const phone = labInfo?.phone || LAB_PHONE_SECONDARY;
  const whatsapp = labInfo?.whatsapp || LAB_WHATSAPP;
  const address = labInfo?.mainAddress || BRANCH_MAIN_ADDRESS;
  const ruleLine = redemptionSummaryText(config);

  const upgradeLine = progress.nextTier
    ? `• متبقي *${progress.pointsNeeded.toLocaleString()} نقطة* للترقية التلقائية إلى *${TIER_NAMES_AR[progress.nextTier]}* (خصم *%${tierDiscountRate(progress.nextTier, config)}* دائماً).`
    : '• تهانينا! وصلتم إلى أعلى فئة عضوية (*نخبة الماس VIP*) بأقصى خصم ومميزات.';

  return `💳 *${labName}*
_${supervision}_
━━━━━━━━━━━━━━━━━━━━━━
أهلاً بحضرتك أ/ *${profile.patientName}* 🌸
يسعدنا إرسال *كارت الولاء الطبي الذكي* الخاص بكم (مرفق صورة الكارت أعلاه 📎):

🪪 *بيانات الكارت:*
• *رقم الكارت:* \`${profile.cardNumber || profile.barcode}\`
• *فئة العضوية:* *${TIER_NAMES_AR[tier]}*
• *الخصم الفوري الدائم:* *%${discountPct}* على كافة التحاليل بالمعمل والزيارات المنزلية
• *رصيد النقاط التراكمي:* *${Number(profile.totalPoints || 0).toLocaleString()} نقطة*
• *قيمة النقاط بالجنيه المصري:* *${cashInfo.exactEGP} ج.م* (خصم نقدي جاهز للاستبدال: *${cashInfo.redeemableEGP} ج.م*)

📖 *شرح نظام النقاط والاستبدال والترقية التلقائية:*
• *${ruleLine}*
• تُضاف النقاط *تراكمياً وبشكل تلقائي* مع كل حجز أو تحليل جديد بنفس رقم الهاتف (على قيمة التحاليل المدفوعة فقط).
• يمكنك استبدال نقاطك بخصم نقدي فوري على أي فاتورة، أو جمعها لترقية فئة الكارت تلقائياً إلى خصم أعلى:
  - 🥈 الفضي: من ${config.tiers.Silver.minPoints} نقطة (خصم %${config.tiers.Silver.discountRate})
  - 🥇 الذهبي: من ${config.tiers.Gold.minPoints} نقطة (خصم %${config.tiers.Gold.discountRate})
  - 💎 البلاتيني: من ${config.tiers.Platinum.minPoints} نقطة (خصم %${config.tiers.Platinum.discountRate})
  - 👑 الماس VIP: من ${config.tiers.VIP.minPoints} نقطة (خصم %${config.tiers.VIP.discountRate})
${upgradeLine}

📞 *للحجز والاستفسار:*
• الخط الساخن: ${hotline} | هاتف: ${phone}
• واتساب خدمة العملاء: ${whatsapp}
📍 *العنوان:* ${address}
نتمنى لكم دوام الصحة والعافية! 🌹`;
}

/** رسالة فاتورة شاملة وتفاصيل كارت الولاء والرصيد للواتساب */
export function formatInvoiceWhatsAppMessage(params: {
  invoiceNumber: string;
  labNumber: string;
  barcode?: string;
  patientName: string;
  sampleDate: string;
  reportingDate?: string;
  branchName?: string;
  items: { titleAr: string; titleEn?: string; price: number }[];
  testsSubtotal: number;
  visitFee?: number;
  discount: number;
  netTotal: number;
  paidAmount: number;
  remainingAmount: number;
  paymentMethodLabel?: string;
  loyaltyProfile?: PatientLoyaltyProfile;
  loyaltyConfig?: LoyaltyConfig;
  invoiceEarnedPoints?: number;
  labInfo?: LabInfo;
  displayMode?: 'detailed' | 'grouped';
  groupedTitleAr?: string;
}): string {
  const { labInfo, loyaltyProfile, loyaltyConfig } = params;
  const labName = labInfo?.labNameAr || LAB_NAME_AR;
  const supervision = labInfo?.supervisionAr || 'أطباء واستشاريو كلية طب قصر العيني';
  const hotline = labInfo?.hotline || LAB_PHONE;
  const phone = labInfo?.phone || LAB_PHONE_SECONDARY;
  const whatsapp = labInfo?.whatsapp || LAB_WHATSAPP;
  const address = labInfo?.mainAddress || BRANCH_MAIN_ADDRESS;
  const instapay = labInfo?.instapay || INSTAPAY_IPA;
  const vodafoneCash = labInfo?.vodafoneCash || WALLET_VODAFONE;

  let loyaltySection = '';
  if (loyaltyProfile && loyaltyConfig) {
    const tier = resolveProfileTier(loyaltyProfile, loyaltyConfig);
    const pct = tierDiscountRate(tier, loyaltyConfig);
    const cash = pointsCashValue(loyaltyProfile.totalPoints || 0, loyaltyConfig);
    loyaltySection = `\n\n💳 *كارت الولاء ونقاطك المرفقة بالفاتورة:*
• رقم الكارت: *${loyaltyProfile.cardNumber || loyaltyProfile.barcode}* (${TIER_NAMES_AR[tier]})
• نسبة الخصم الدائمة: *%${pct}*${params.invoiceEarnedPoints ? `\n• نقاط مكتسبة من هذه الفاتورة: *+${params.invoiceEarnedPoints} نقطة*` : ''}
• رصيدك الحالي: *${Number(loyaltyProfile.totalPoints || 0).toLocaleString()} نقطة* (= *${cash.exactEGP} ج.م*)
• نظام الاستبدال: كل 100 نقطة = ${cash.egpPer100} ج.م خصم`;
  }

  const testsTextBlock = params.displayMode === 'grouped'
    ? `• *${params.groupedTitleAr?.trim() || `مجموعة الفحوصات الطبية (${params.items.length} تحاليل)`}* — *${params.testsSubtotal.toFixed(0)} ج.م*\n_(${params.items.map(it => it.titleAr).join(' · ')})_`
    : params.items.map((it, idx) => `${idx + 1}. ${it.titleAr}${it.titleEn ? ` (${it.titleEn})` : ''} — *${Number(it.price).toFixed(0)} ج.م*`).join('\n');

  return `🧾 *${labName}*
_${supervision}_
━━━━━━━━━━━━━━━━━━━━━━
📋 *فاتورة فحص طبي وإيصال سداد*
• رقم الفاتورة: *${params.invoiceNumber}*
• رقم المعمل: *${params.labNumber}*${params.barcode ? ` | باركود: *${params.barcode}*` : ''}
• اسم المريض: *${params.patientName}*
• تاريخ السحب: ${params.sampleDate}${params.reportingDate ? `\n• موعد الاستلام: ${params.reportingDate}` : ''}${params.branchName ? `\n• الفرع: ${params.branchName}` : ''}

🔬 *تفاصيل الفحوصات (${params.items.length}):*
${testsTextBlock}

💰 *البيان المالي:*
• إجمالي التحاليل: *${params.testsSubtotal.toFixed(0)} ج.م*${params.visitFee && params.visitFee > 0 ? `\n• رسوم الزيارة: *+${params.visitFee.toFixed(0)} ج.م*` : ''}${params.discount > 0 ? `\n• الخصم المطبق: *-${params.discount.toFixed(0)} ج.م*` : ''}
• *الصافي المطلوب:* *${params.netTotal.toFixed(0)} ج.م*
• *المدفوع:* *${params.paidAmount.toFixed(0)} ج.م*${params.paymentMethodLabel ? ` (${params.paymentMethodLabel})` : ''}
• *المتبقي:* *${params.remainingAmount > 0 ? `${params.remainingAmount.toFixed(0)} ج.م` : 'مسدد بالكامل ✓'}*${loyaltySection}

💳 *بيانات التحويل الإلكتروني (عند الحاجة):*
• إنستاباي: ${instapay}
• فودافون كاش: ${vodafoneCash}

📞 الخط الساخن: ${hotline} | الهاتف: ${phone} | واتساب: ${whatsapp}
📍 ${address}
_(مرفق نسخة الفاتورة المعتمدة بكامل تفاصيل الكارت)_ 🌸`;
}

