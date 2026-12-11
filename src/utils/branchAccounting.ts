import { ExpenseRecord, IncomeRecord, LabFacility, LabReport } from '../types';

export const SPECIALTY_PRESETS: string[] = [
  'تحاليل الدم والمناعة',
  'الكيمياء الحيوية الإكلينيكية',
  'الهرمونات والغدد الصماء',
  'دلالات الأورام والفيروسات',
  'الميكروبيولوجي والمزارع الطبية',
  'تحاليل ما قبل الزواج والخصوبة',
  'أمراض الذكورة وتفتت الحمض النووي (DFI)',
  'الأمراض الوراثية والجزيئية (PCR)',
  'متابعة الحمل والسكر التراكمي',
  'السحب المنزلي والطوارئ 24/7'
];

export function getBranchDisplaySpecialties(branch: LabFacility): string[] {
  const specs = Array.isArray(branch.specialties) && branch.specialties.length > 0
    ? branch.specialties
    : (branch.availableServices || []);
  return specs.filter(s => typeof s === 'string' && s.trim().length > 0);
}

export function resolvePrimaryBranch(facilities: LabFacility[]): LabFacility | undefined {
  return facilities.find(f => f.isMainBranch && f.isActive !== false) || facilities[0];
}

export function matchesRecordBranch(
  branch: LabFacility,
  record: { branchId?: string; branchName?: string; branch?: string; patient?: { branchId?: string; branchName?: string; branchAddress?: string } }
): boolean {
  const recBranchId = (record.branchId || record.patient?.branchId || '').trim();
  if (recBranchId && recBranchId === branch.id) return true;

  const recBranchName = (record.branchName || record.branch || record.patient?.branchName || '').trim();
  if (!recBranchId && recBranchName) {
    const normalizedRec = recBranchName.toLowerCase();
    const normalizedAr = (branch.nameAr || '').trim().toLowerCase();
    const normalizedEn = (branch.nameEn || '').trim().toLowerCase();
    const normalizedCode = (branch.branchCode || '').trim().toLowerCase();
    if (
      (normalizedAr && normalizedRec.includes(normalizedAr)) ||
      (normalizedEn && normalizedRec.includes(normalizedEn)) ||
      (normalizedCode && normalizedRec === normalizedCode)
    ) {
      return true;
    }
  }

  return false;
}

export function matchesBranchFilter(
  branchFilter: string,
  facilities: LabFacility[],
  record: { branchId?: string; branchName?: string; branch?: string; patient?: { branchId?: string; branchName?: string; branchAddress?: string } }
): boolean {
  if (!branchFilter || branchFilter === 'all') return true;
  if (branchFilter === 'unassigned') {
    return !facilities.some(b => matchesRecordBranch(b, record));
  }
  const branch = facilities.find(f => f.id === branchFilter);
  if (!branch) return true;
  if (matchesRecordBranch(branch, record)) return true;

  // Legacy fallback: if record has no branchId or branchName at all, count under main branch when filtering by main
  const hasAnyBranch = Boolean(
    (record.branchId || record.patient?.branchId || '').trim() ||
    (record.branchName || record.branch || record.patient?.branchName || '').trim()
  );
  if (!hasAnyBranch && branch.isMainBranch) {
    return true;
  }
  return false;
}

export interface BranchFinancialSummary {
  branchId: string;
  branchNameAr: string;
  branchCode: string;
  city: string;
  isMainBranch: boolean;
  isActive: boolean;
  specialties: string[];
  casesCount: number;
  verifiedCount: number;
  pendingCount: number;
  invoicesCount: number;
  totalBilled: number;
  totalCollected: number;
  cashCollected: number;
  visaCollected: number;
  electronicCollected: number;
  totalRemaining: number;
  totalExpenses: number;
  netProfit: number;
}

export function computeBranchFinancialSummaries(
  facilities: LabFacility[],
  reports: LabReport[],
  incomeRecords: IncomeRecord[],
  expenses: ExpenseRecord[]
): BranchFinancialSummary[] {
  const assignedIncomeIds = new Set<string>();
  const assignedExpenseIds = new Set<string>();
  const assignedReportIds = new Set<string>();

  const summaries: BranchFinancialSummary[] = facilities.map(branch => {
    const bReports = reports.filter(r => {
      const m = matchesRecordBranch(branch, r);
      if (m) assignedReportIds.add(r.id);
      return m;
    });
    const bIncome = incomeRecords.filter(i => {
      const m = matchesRecordBranch(branch, i);
      if (m) assignedIncomeIds.add(i.id);
      return m;
    });
    const bExpenses = expenses.filter(e => {
      const m = matchesRecordBranch(branch, e);
      if (m) assignedExpenseIds.add(e.id);
      return m;
    });

    const totalBilled = bIncome.reduce((s, i) => s + (i.netAmount || 0), 0);
    const totalCollected = bIncome.reduce((s, i) => s + (i.paidAmount || 0), 0);
    const cashCollected = bIncome.filter(i => i.paymentMethod === 'cash').reduce((s, i) => s + (i.paidAmount || 0), 0);
    const visaCollected = bIncome.filter(i => i.paymentMethod === 'visa' || i.paymentMethod === 'card').reduce((s, i) => s + (i.paidAmount || 0), 0);
    const electronicCollected = bIncome.filter(i => ['instapay', 'vodafone_cash', 'bank_transfer', 'wallet'].includes(i.paymentMethod)).reduce((s, i) => s + (i.paidAmount || 0), 0);
    const totalRemaining = bIncome.reduce((s, i) => s + (i.remainingAmount || 0), 0);
    const totalExpenses = bExpenses.reduce((s, e) => s + (e.amount || 0), 0);

    return {
      branchId: branch.id,
      branchNameAr: branch.nameAr,
      branchCode: branch.branchCode,
      city: branch.city,
      isMainBranch: branch.isMainBranch,
      isActive: branch.isActive,
      specialties: getBranchDisplaySpecialties(branch),
      casesCount: bReports.length,
      verifiedCount: bReports.filter(r => r.status === 'verified' || r.status === 'released').length,
      pendingCount: bReports.filter(r => r.status === 'draft' || r.status === 'in_progress' || r.status === 'medical_review').length,
      invoicesCount: bIncome.length,
      totalBilled,
      totalCollected,
      cashCollected,
      visaCollected,
      electronicCollected,
      totalRemaining,
      totalExpenses,
      netProfit: totalCollected - totalExpenses
    };
  });

  // Roll any unassigned historical records into the primary branch so totals reconcile 100%
  const primaryIdx = Math.max(0, summaries.findIndex(s => s.isMainBranch));
  if (summaries[primaryIdx]) {
    const unassignedReports = reports.filter(r => !assignedReportIds.has(r.id));
    const unassignedIncome = incomeRecords.filter(i => !assignedIncomeIds.has(i.id));
    const unassignedExpenses = expenses.filter(e => !assignedExpenseIds.has(e.id));

    const target = summaries[primaryIdx];
    target.casesCount += unassignedReports.length;
    target.verifiedCount += unassignedReports.filter(r => r.status === 'verified' || r.status === 'released').length;
    target.pendingCount += unassignedReports.filter(r => r.status === 'draft' || r.status === 'in_progress' || r.status === 'medical_review').length;

    target.invoicesCount += unassignedIncome.length;
    target.totalBilled += unassignedIncome.reduce((s, i) => s + (i.netAmount || 0), 0);
    const extraCollected = unassignedIncome.reduce((s, i) => s + (i.paidAmount || 0), 0);
    target.totalCollected += extraCollected;
    target.cashCollected += unassignedIncome.filter(i => i.paymentMethod === 'cash').reduce((s, i) => s + (i.paidAmount || 0), 0);
    target.visaCollected += unassignedIncome.filter(i => i.paymentMethod === 'visa' || i.paymentMethod === 'card').reduce((s, i) => s + (i.paidAmount || 0), 0);
    target.electronicCollected += unassignedIncome.filter(i => ['instapay', 'vodafone_cash', 'bank_transfer', 'wallet'].includes(i.paymentMethod)).reduce((s, i) => s + (i.paidAmount || 0), 0);
    target.totalRemaining += unassignedIncome.reduce((s, i) => s + (i.remainingAmount || 0), 0);

    const extraExpenses = unassignedExpenses.reduce((s, e) => s + (e.amount || 0), 0);
    target.totalExpenses += extraExpenses;
    target.netProfit = target.totalCollected - target.totalExpenses;
  }

  return summaries;
}
