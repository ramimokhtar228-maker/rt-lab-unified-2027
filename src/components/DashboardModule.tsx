import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatGenderAr } from '../utils/calculator';
import {
  TrendingUp,
  FlaskConical,
  AlertTriangle,
  PlusCircle,
  Printer,
  CreditCard,
  Wallet,
  CheckCircle2,
  Clock,
  Search,
  FileText,
  Building2,
  RefreshCw,
  Edit,
  Trash2,
  Tag,
  MessageCircle,
  Check,
  Sparkles,
  Calendar
} from 'lucide-react';
import { RTLogo } from './RTLogo';
import { realtimeSyncManager, SyncStatus } from '../utils/realtimeMultiDeviceSync';
import { formatWhatsAppMessage, openWhatsApp } from '../utils/whatsapp';
import { openPrintReportWindow } from '../utils/printReportWindow';
import { PWAInstallButton } from './PWAInstallButton';
import { computeBranchFinancialSummaries, matchesBranchFilter } from '../utils/branchAccounting';

export const DashboardModule: React.FC = () => {
  const {
    incomeRecords,
    expenses,
    reports,
    loyaltyProfiles,
    labInfo,
    facilities,
    setActiveTab,
    setSelectedReportId,
    setIsPatientFormOpen,
    deletePatientCompletely,
    syncAllDevicesNow,
    profitConfig
  } = useApp();

  const [timeRange, setTimeRange] = useState<'today' | 'month' | 'all'>('month');
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [casesFilter, setCasesFilter] = useState<'all' | 'today' | 'pending' | 'verified'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(realtimeSyncManager.getStatus());
  const [manualSyncing, setManualSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ reportId: string; name: string } | null>(null);

  useEffect(() => {
    const unsub = realtimeSyncManager.subscribeStatus((st) => {
      setSyncStatus(st);
    });
    return unsub;
  }, []);

  const nowLocal = new Date();
  const todayStr = `${nowLocal.getFullYear()}-${String(nowLocal.getMonth() + 1).padStart(2, '0')}-${String(nowLocal.getDate()).padStart(2, '0')}`;
  const currentMonthStr = todayStr.substring(0, 7);

  // Branch + Time Range Filtered Datasets
  const filteredIncome = useMemo(() => {
    return incomeRecords.filter(r => {
      if (!matchesBranchFilter(branchFilter, facilities, r)) return false;
      if (timeRange === 'today') return r.createdAt.startsWith(todayStr);
      if (timeRange === 'month') return r.createdAt.startsWith(currentMonthStr);
      return true;
    });
  }, [incomeRecords, branchFilter, facilities, timeRange, todayStr, currentMonthStr]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      if (!matchesBranchFilter(branchFilter, facilities, e)) return false;
      if (timeRange === 'today') return e.date === todayStr;
      if (timeRange === 'month') return e.date.startsWith(currentMonthStr);
      return true;
    });
  }, [expenses, branchFilter, facilities, timeRange, todayStr, currentMonthStr]);

  const filteredReports = useMemo(() => {
    return reports.filter(r => {
      if (!matchesBranchFilter(branchFilter, facilities, r)) return false;
      if (timeRange === 'today') return r.createdAt.startsWith(todayStr);
      if (timeRange === 'month') return r.createdAt.startsWith(currentMonthStr);
      return true;
    });
  }, [reports, branchFilter, facilities, timeRange, todayStr, currentMonthStr]);

  // Per-Branch Summary Cards (uses active timeRange filter)
  const branchSummaries = useMemo(() => {
    const timeReports = reports.filter(r =>
      timeRange === 'today' ? r.createdAt.startsWith(todayStr) : timeRange === 'month' ? r.createdAt.startsWith(currentMonthStr) : true
    );
    const timeIncome = incomeRecords.filter(r =>
      timeRange === 'today' ? r.createdAt.startsWith(todayStr) : timeRange === 'month' ? r.createdAt.startsWith(currentMonthStr) : true
    );
    const timeExpenses = expenses.filter(e =>
      timeRange === 'today' ? e.date === todayStr : timeRange === 'month' ? e.date.startsWith(currentMonthStr) : true
    );
    return computeBranchFinancialSummaries(facilities, timeReports, timeIncome, timeExpenses);
  }, [facilities, reports, incomeRecords, expenses, timeRange, todayStr, currentMonthStr]);

  // Financial Metrics
  const totalGrossIncome = filteredIncome.reduce((sum, r) => sum + (r.netAmount || 0), 0);
  const totalCollectedIncome = filteredIncome.reduce((sum, r) => sum + (r.paidAmount || 0), 0);
  const totalPaidCash = filteredIncome.filter(r => r.paymentMethod === 'cash').reduce((sum, r) => sum + (r.paidAmount || 0), 0);
  const totalPaidElectronic = filteredIncome
    .filter(r => ['visa', 'card', 'bank_transfer', 'instapay', 'vodafone_cash', 'wallet'].includes(r.paymentMethod))
    .reduce((sum, r) => sum + (r.paidAmount || 0), 0);
  const totalRemainingDebt = filteredIncome.reduce((sum, r) => sum + (r.remainingAmount || 0), 0);
  const totalExpensesAmount = filteredExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const netOperatingProfit = totalCollectedIncome - totalExpensesAmount;

  // Diagnostic Metrics
  const totalTestsConducted = filteredReports.reduce(
    (sum, r) => sum + (r.profiles || []).reduce((pSum, p) => pSum + (p.parameters || []).length, 0),
    0
  );
  const verifiedReportsCount = filteredReports.filter(r => r.status === 'verified' || r.status === 'released').length;
  const pendingReportsCount = filteredReports.filter(
    r => r.status === 'draft' || r.status === 'in_progress' || r.status === 'medical_review'
  ).length;

  // Critical / Panic Alerts
  const panicAlerts = useMemo(() => {
    const list: { reportId: string; patientName: string; labNumber: string; paramName: string; result: string; unit: string; flag: string }[] = [];
    reports
      .filter(r => matchesBranchFilter(branchFilter, facilities, r))
      .forEach(rep => {
        (rep.profiles || []).forEach(prof => {
          (prof.parameters || []).forEach(p => {
            if (p.flag === 'PANIC_HIGH' || p.flag === 'PANIC_LOW') {
              list.push({
                reportId: rep.id,
                patientName: rep.patient.fullName,
                labNumber: rep.reportNumber,
                paramName: p.name,
                result: p.result,
                unit: p.unit || '',
                flag: p.flag
              });
            }
          });
        });
      });
    return list;
  }, [reports, branchFilter, facilities]);

  // Displayed Patients Table (Alphabetical Arabic Order)
  const displayedPatients = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const list = reports.filter(rep => {
      if (!matchesBranchFilter(branchFilter, facilities, rep)) return false;

      const name = (rep.patient?.fullName || '').toLowerCase();
      const num = (rep.reportNumber || rep.patient?.labNumber || '').toLowerCase();
      const phone = rep.patient?.phone || '';
      const barcode = (rep.patient?.barcode || '').toLowerCase();

      const matchSearch =
        !term || name.includes(term) || num.includes(term) || phone.includes(term) || barcode.includes(term);
      if (!matchSearch) return false;

      if (casesFilter === 'today') return (rep.createdAt || '').startsWith(todayStr);
      if (casesFilter === 'pending')
        return rep.status === 'draft' || rep.status === 'in_progress' || rep.status === 'medical_review';
      if (casesFilter === 'verified') return rep.status === 'verified' || rep.status === 'released';
      return true;
    });

    return list.sort((a, b) => {
      const nameA = (a.patient?.fullName || '').trim();
      const nameB = (b.patient?.fullName || '').trim();
      const comp = nameA.localeCompare(nameB, 'ar', { sensitivity: 'base' });
      if (comp !== 0) return comp;
      const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return timeB - timeA;
    });
  }, [reports, branchFilter, facilities, searchTerm, casesFilter, todayStr]);

  const handleManualSyncNow = async () => {
    setManualSyncing(true);
    setSyncFeedback(null);
    try {
      const res = await syncAllDevicesNow();
      setSyncFeedback(res.message);
      setTimeout(() => setSyncFeedback(null), 5000);
    } catch {
      setSyncFeedback('فشلت المزامنة السحابية — يرجى التحقق من اتصال الإنترنت.');
    } finally {
      setManualSyncing(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-slate-50" aria-hidden />

      <PWAInstallButton variant="banner" />

      {/* 1. Executive Hero Header */}
      <section className="relative overflow-hidden rounded-3xl text-white shadow-xl bg-gradient-to-br from-slate-950 via-[#4c0519] to-[#172554] border border-rose-900/30">
        <div className="relative p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-center gap-4">
            <RTLogo size="lg" variant="badge" showSlogan={false} />
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-wider text-amber-300 font-black">
                <Sparkles className="w-3.5 h-3.5" />
                <span>RT Diagnostic Laboratories · إصدار 2027 الموحد</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight mt-0.5">
                {labInfo.labNameAr || 'معامل RT للتحاليل الطبية والتشخيصية'}
              </h1>
              <p className="text-xs sm:text-sm text-rose-100/85 mt-0.5">
                {labInfo.supervisionAr} · {facilities.length} فروع معتمدة
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsPatientFormOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white text-rose-950 font-black text-xs sm:text-sm shadow-lg hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-rose-800" />
              <span>تسجيل مريض وحجز جديد</span>
            </button>
            <button
              onClick={() => setActiveTab('worklist')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <FlaskConical className="w-4 h-4" />
              <span>قائمة العمل</span>
            </button>
            <button
              onClick={() => setActiveTab('lab_info')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>إدارة الفروع ({facilities.length})</span>
            </button>
          </div>
        </div>

        {/* Clean Sync Strip */}
        <div className="border-t border-white/10 bg-black/25 px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-2 text-emerald-300 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            <span>المزامنة السحابية مفعلة —</span>
            <span className="font-mono text-[11px] text-white/75">{syncStatus.statusText}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleManualSyncNow}
              disabled={manualSyncing || syncStatus.isSyncing}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-bold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${(manualSyncing || syncStatus.isSyncing) ? 'animate-spin' : ''}`} />
              <span>{manualSyncing ? 'جاري المزامنة...' : 'مزامنة سريعة'}</span>
            </button>
          </div>
        </div>
        {syncFeedback && (
          <div className="px-6 py-2 bg-emerald-950/70 text-emerald-100 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{syncFeedback}</span>
          </div>
        )}
      </section>

      {/* 2. Dashboard Controls Bar (Branch Selector + Time Filter) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-slate-900">لوحة المتابعة التنفيذية والحسابات</h2>
          <p className="text-xs text-slate-500">تصفية لحظية للإيرادات والعينات والأرباح حسب الفترة الزمنية أو الفرع</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Branch Selector */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <Building2 className="w-4 h-4 text-rose-800 shrink-0" />
            <select
              value={branchFilter}
              onChange={e => setBranchFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
            >
              <option value="all">جميع فروع المعمل ({facilities.length})</option>
              {facilities.map(f => (
                <option key={f.id} value={f.id}>
                  {f.nameAr}
                </option>
              ))}
            </select>
          </div>

          {/* Time Range Selector */}
          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            {([
              { id: 'today', label: 'اليوم' },
              { id: 'month', label: 'هذا الشهر' },
              { id: 'all', label: 'الإجمالي العام' }
            ] as const).map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTimeRange(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  timeRange === opt.id ? 'bg-white text-rose-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Primary KPI Cards (Clean 4-Column Hierarchy) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2.5 hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">الإيرادات المحصلة</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-emerald-800 font-mono">
              {totalCollectedIncome.toLocaleString('en-US')}
            </span>
            <span className="text-xs font-bold text-slate-500">ج.م</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <span>فواتير: <strong className="font-mono text-slate-800">{totalGrossIncome.toLocaleString('en-US')}</strong></span>
            <span>متبقي: <strong className="font-mono text-amber-700">{totalRemainingDebt.toLocaleString('en-US')}</strong></span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2.5 hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">المصروفات وصافي الدخل</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-700">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-2xl font-black font-mono ${netOperatingProfit >= 0 ? 'text-blue-900' : 'text-rose-700'}`}>
              {netOperatingProfit.toLocaleString('en-US')}
            </span>
            <span className="text-xs font-bold text-slate-500">ج.م</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <span>مصروفات: <strong className="font-mono text-rose-700">{totalExpensesAmount.toLocaleString('en-US')}</strong></span>
            <span>نقدي/إلكتروني: <strong className="font-mono text-slate-700">{totalPaidCash.toLocaleString('en-US')} / {totalPaidElectronic.toLocaleString('en-US')}</strong></span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2.5 hover:border-rose-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">العينات والفحوصات</span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-700">
              <FlaskConical className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900 font-mono">{filteredReports.length}</span>
            <span className="text-xs font-bold text-slate-500">حالة ({totalTestsConducted} فحص)</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <span>معتمدة: <strong className="font-mono text-emerald-700">{verifiedReportsCount}</strong></span>
            <span>قيد العمل: <strong className="font-mono text-amber-700">{pendingReportsCount}</strong></span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2.5 hover:border-purple-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">كروت الولاء ونظام الأرباح</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900 font-mono">{loyaltyProfiles.length}</span>
            <span className="text-xs font-bold text-slate-500">كارت نشط</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <span>حصة {profitConfig.ceoPercentage}%: <strong className="font-mono text-purple-800">{Math.max(0, Math.round(netOperatingProfit * (profitConfig.ceoPercentage / 100))).toLocaleString('en-US')}</strong></span>
            <button onClick={() => setActiveTab('loyalty')} className="text-purple-700 font-bold hover:underline cursor-pointer">
              إدارة الكروت
            </button>
          </div>
        </div>
      </div>

      {/* 4. Per-Branch Live Accounting Cards (حسابات كل فرع على حدا) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-rose-800" />
            <div>
              <h3 className="text-sm font-black text-slate-900">ملخص حسابات وأداء كل فرع على حدة</h3>
              <p className="text-[11px] text-slate-500">اضغط على أي فرع لتصفية لوحة التحكم بحالاته وإيراداته مباشرة</p>
            </div>
          </div>
          {branchFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setBranchFilter('all')}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
            >
              عرض كل الفروع
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
          {branchSummaries.map(b => {
            const active = branchFilter === b.branchId;
            return (
              <button
                key={b.branchId}
                type="button"
                onClick={() => setBranchFilter(active ? 'all' : b.branchId)}
                className={`text-right p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                  active
                    ? 'bg-rose-50/70 border-rose-400 ring-2 ring-rose-200'
                    : 'bg-slate-50/60 border-slate-200 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-xs text-slate-900">{b.branchNameAr}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-white">{b.branchCode}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                  <div>
                    <span className="text-slate-500 block">الحالات</span>
                    <strong className="font-mono text-slate-900 font-black">{b.casesCount}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">المحصل</span>
                    <strong className="font-mono text-emerald-700 font-black">{b.totalCollected.toLocaleString('en-US')}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">الصافي</span>
                    <strong className={`font-mono font-black ${b.netProfit >= 0 ? 'text-blue-900' : 'text-rose-700'}`}>
                      {b.netProfit.toLocaleString('en-US')}
                    </strong>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Quick Navigation Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          onClick={() => setIsPatientFormOpen(true)}
          className="p-4 rounded-2xl bg-gradient-to-br from-rose-900 to-slate-900 text-white text-right space-y-1 shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
        >
          <PlusCircle className="w-5 h-5 text-rose-200 mb-1.5" />
          <div className="font-black text-xs">تسجيل مريض جديد</div>
          <div className="text-[11px] text-rose-200">قائمة سريعة + باركود</div>
        </button>

        <button
          onClick={() => setActiveTab('diagnostic_editor')}
          className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-900 text-right space-y-1 hover:border-rose-400 transition-colors cursor-pointer"
        >
          <FileText className="w-5 h-5 text-blue-700 mb-1.5" />
          <div className="font-black text-xs">إدخال النتائج</div>
          <div className="text-[11px] text-slate-500">محرر التقارير المعتمد</div>
        </button>

        <button
          onClick={() => setActiveTab('worklist')}
          className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-900 text-right space-y-1 hover:border-rose-400 transition-colors cursor-pointer"
        >
          <FlaskConical className="w-5 h-5 text-rose-700 mb-1.5" />
          <div className="font-black text-xs">قائمة عمل المعمل</div>
          <div className="text-[11px] text-slate-500">إدارة العينات اليومية</div>
        </button>

        <button
          onClick={() => setActiveTab('financial_income')}
          className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-900 text-right space-y-1 hover:border-rose-400 transition-colors cursor-pointer"
        >
          <Wallet className="w-5 h-5 text-emerald-700 mb-1.5" />
          <div className="font-black text-xs">الخزينة والفوترة</div>
          <div className="text-[11px] text-slate-500">حسابات كل فرع</div>
        </button>

        <button
          onClick={() => setActiveTab('catalog')}
          className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-900 text-right space-y-1 hover:border-rose-400 transition-colors cursor-pointer"
        >
          <Tag className="w-5 h-5 text-amber-700 mb-1.5" />
          <div className="font-black text-xs">دليل التحاليل والباقات</div>
          <div className="text-[11px] text-slate-500">الأسعار والفحوصات</div>
        </button>

        <button
          onClick={() => setActiveTab('lab_info')}
          className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-900 text-right space-y-1 hover:border-rose-400 transition-colors cursor-pointer"
        >
          <Building2 className="w-5 h-5 text-purple-700 mb-1.5" />
          <div className="font-black text-xs">بيانات المعمل والفروع</div>
          <div className="text-[11px] text-slate-500">الفروع والتخصصات والشعار</div>
        </button>
      </div>

      {/* 6. Critical Panic Values Alert Box */}
      {panicAlerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-red-900 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span>تنبيه نتائج حرجة (Critical / Panic Values) تتطلب مراجعة فورية</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {panicAlerts.map((a, idx) => (
              <div key={idx} className="bg-white p-3 rounded-xl border border-red-100 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900 block">{a.patientName} ({a.labNumber})</span>
                  <span className="text-slate-500">{a.paramName}: <strong className="text-red-700 font-mono">{a.result} {a.unit}</strong></span>
                </div>
                <button
                  onClick={() => {
                    setSelectedReportId(a.reportId);
                    setActiveTab('diagnostic_editor');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-red-700 hover:bg-red-800 text-white font-bold text-[11px] cursor-pointer"
                >
                  فتح
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Active Cases Table or Clean New-Year Empty State */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-black text-slate-900 text-base flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-rose-700" />
              <span>سجل الحالات النشطة</span>
              <span className="bg-rose-100 text-rose-800 text-[11px] px-2.5 py-0.5 rounded-full font-mono font-bold">
                {displayedPatients.length} حالة
              </span>
            </h2>
            <p className="text-xs text-slate-500">عرض الحالات المسجلة مرتبة أبجدياً مع إجراءات الطباعة والنتائج والحذف الكامل</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              {([
                { id: 'all', label: 'الكل' },
                { id: 'today', label: 'اليوم' },
                { id: 'pending', label: 'قيد الفحص' },
                { id: 'verified', label: 'معتمد' }
              ] as const).map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCasesFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    casesFilter === f.id ? 'bg-white text-rose-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="بحث بالاسم، كود المعمل، الهاتف..."
                className="w-full pr-9 pl-4 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-rose-700 outline-none"
              />
            </div>
          </div>
        </div>

        {reports.length === 0 ? (
          <div className="py-14 px-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-800 flex items-center justify-center mx-auto">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-base font-black text-slate-900">بداية عام تشخيصي جديد — قاعدة الحالات مصفّرة وجاهزة</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              جميع التحاليل (218 فحصاً) والباقات والبروفايلات والفروع جاهزة ومفعلة بالكامل. ابدأ بتسجيل أول حالة لهذا العام الآن.
            </p>
            <button
              type="button"
              onClick={() => setIsPatientFormOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-900 hover:bg-rose-950 text-white font-bold text-xs shadow-sm cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>تسجيل أول حالة الآن</span>
            </button>
          </div>
        ) : displayedPatients.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs space-y-2">
            <FlaskConical className="w-8 h-8 mx-auto text-slate-300" />
            <div>لا توجد عينات تطابق التصفية المحددة</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <th className="py-3 px-3">رقم المعمل / الفرع</th>
                  <th className="py-3 px-3">اسم المريض</th>
                  <th className="py-3 px-3">السن / النوع</th>
                  <th className="py-3 px-3">التحاليل المطلوبة</th>
                  <th className="py-3 px-3">الحالة</th>
                  <th className="py-3 px-3 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedPatients.map(rep => {
                  const testsCount = rep.profiles.reduce((sum, p) => sum + p.parameters.length, 0);
                  const isVerified = rep.status === 'verified' || rep.status === 'released';

                  return (
                    <tr key={rep.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-mono font-bold text-slate-900 block">{rep.reportNumber}</span>
                        <span className="text-[10px] text-rose-800 font-bold block">
                          {rep.branchName || rep.patient.branchName || 'الفرع الرئيسي'}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900 block">{rep.patient.fullName}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{rep.patient.phone}</span>
                      </td>

                      <td className="py-3 px-3 text-slate-600">
                        {rep.patient.age} سنة · {formatGenderAr(rep.patient.gender)}
                      </td>

                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">
                          {rep.profiles.map(p => p.titleAr || p.titleEn).join(' · ')}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">({testsCount} فحص)</span>
                      </td>

                      <td className="py-3 px-3">
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>معتمد</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-bold text-[11px] bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            <Clock className="w-3.5 h-3.5" />
                            <span>قيد الفحص</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openPrintReportWindow(rep, labInfo)}
                            title="طباعة التقرير"
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-800 hover:bg-rose-100 cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => {
                              setSelectedReportId(rep.id);
                              setActiveTab('diagnostic_editor');
                            }}
                            title="إدخال النتائج"
                            className="p-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => {
                              const msg = formatWhatsAppMessage(rep, labInfo);
                              openWhatsApp(rep.patient.phone, msg);
                            }}
                            title="واتساب"
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => setDeleteTarget({ reportId: rep.id, name: rep.patient.fullName })}
                            title="حذف كامل للمريض والفاتورة"
                            className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* In-App Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center gap-2 text-rose-900 font-black text-sm">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>حذف كامل لملف المريض</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              هل أنت متأكد من الحذف الكامل للمريض <strong>"{deleteTarget.name}"</strong> بما يشمل التقرير الطبي والفاتورة المرتبطة نهائياً؟
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                تراجع
              </button>
              <button
                type="button"
                onClick={() => {
                  deletePatientCompletely(deleteTarget.reportId);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer"
              >
                تأكيد الحذف الكامل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
