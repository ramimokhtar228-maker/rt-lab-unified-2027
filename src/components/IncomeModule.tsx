import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Wallet,
  Search,
  Filter,
  Printer,
  Calendar,
  CreditCard,
  Building,
  CheckCircle2,
  Clock,
  AlertCircle,
  PlusCircle,
  Trash2,
  Edit2,
  Eye,
  FileText,
  DollarSign,
  ArrowRight,
  TrendingUp,
  Receipt,
  RefreshCw,
  ListChecks,
  PieChart
} from 'lucide-react';
import { IncomeRecord, PaymentStatus, PaymentMethod } from '../types';
import { InvoicePrintModal } from './InvoicePrintModal';
import { computeBranchFinancialSummaries, matchesBranchFilter } from '../utils/branchAccounting';

export const IncomeModule: React.FC = () => {
  const {
    incomeRecords,
    expenses,
    facilities,
    addIncomeRecord,
    updateIncomeRecord,
    deleteIncomeRecord,
    currentUser,
    setIsPatientFormOpen,
    setActiveTab,
    setSelectedReportId,
    reports
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'partial' | 'unpaid'>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'daily_breakdown' | 'monthly_statement'>('list');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState<IncomeRecord | null>(null);
  const [invoiceToDelete, setInvoiceToDelete] = useState<IncomeRecord | null>(null);

  const branchSummaries = useMemo(
    () => computeBranchFinancialSummaries(facilities, reports, incomeRecords, expenses),
    [facilities, reports, incomeRecords, expenses]
  );

  // Filtered Invoices (Sorted Alphabetically by Patient Name)
  const filteredInvoices = useMemo(() => {
    return incomeRecords
      .filter(inv => {
        if (!matchesBranchFilter(branchFilter, facilities, inv)) return false;

        const matchesSearch =
          inv.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inv.barcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (inv.patientPhone || '').includes(searchTerm) ||
          inv.labNumber.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' ? true : inv.paymentStatus === statusFilter;
        const matchesMethod = methodFilter === 'all' ? true : inv.paymentMethod === methodFilter;

        return matchesSearch && matchesStatus && matchesMethod;
      })
      .sort((a, b) => (a.patientName || '').localeCompare(b.patientName || '', 'ar', { sensitivity: 'base' }));
  }, [incomeRecords, branchFilter, facilities, searchTerm, statusFilter, methodFilter]);

  // Daily Breakdown Groups (each day has alphabetical cases)
  const dailyGroups = useMemo(() => {
    const map = new Map<string, IncomeRecord[]>();
    filteredInvoices.forEach(inv => {
      const dayKey = (inv.createdAt || '').substring(0, 10) || 'غير محدد';
      if (!map.has(dayKey)) map.set(dayKey, []);
      map.get(dayKey)!.push(inv);
    });
    return Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([day, list]) => {
        const sortedList = [...list].sort((a, b) =>
          (a.patientName || '').localeCompare(b.patientName || '', 'ar', { sensitivity: 'base' })
        );
        const totalNet = sortedList.reduce((s, i) => s + i.netAmount, 0);
        const totalPaid = sortedList.reduce((s, i) => s + i.paidAmount, 0);
        const totalRem = sortedList.reduce((s, i) => s + i.remainingAmount, 0);
        const totalCash = sortedList.filter(i => i.paymentMethod === 'cash').reduce((s, i) => s + i.paidAmount, 0);
        const totalVisaOrElec = sortedList.filter(i => i.paymentMethod !== 'cash' && i.paymentMethod !== 'deferred').reduce((s, i) => s + i.paidAmount, 0);
        return { day, list: sortedList, totalNet, totalPaid, totalRem, totalCash, totalVisaOrElec };
      });
  }, [filteredInvoices]);

  // Monthly Financial Statement (Paid vs Remaining Cases)
  const monthlyStatement = useMemo(() => {
    const monthList = incomeRecords
      .filter(inv => matchesBranchFilter(branchFilter, facilities, inv) && (inv.createdAt || '').startsWith(selectedMonth))
      .sort((a, b) => (a.patientName || '').localeCompare(b.patientName || '', 'ar', { sensitivity: 'base' }));
    const paidCases = monthList.filter(i => i.remainingAmount <= 0 || i.paymentStatus === 'paid');
    const remainingCases = monthList.filter(i => i.remainingAmount > 0);
    const grossBilled = monthList.reduce((s, i) => s + i.netAmount, 0);
    const totalCollectedAmt = monthList.reduce((s, i) => s + i.paidAmount, 0);
    const totalRemainingAmt = monthList.reduce((s, i) => s + i.remainingAmount, 0);
    const cashSum = monthList.filter(i => i.paymentMethod === 'cash').reduce((s, i) => s + i.paidAmount, 0);
    const visaSum = monthList.filter(i => i.paymentMethod === 'visa').reduce((s, i) => s + i.paidAmount, 0);
    const elecSum = monthList.filter(i => ['instapay', 'vodafone_cash', 'bank_transfer'].includes(i.paymentMethod)).reduce((s, i) => s + i.paidAmount, 0);
    return {
      monthList,
      paidCases,
      remainingCases,
      grossBilled,
      totalCollectedAmt,
      totalRemainingAmt,
      cashSum,
      visaSum,
      elecSum
    };
  }, [incomeRecords, branchFilter, facilities, selectedMonth]);

  // Aggregate Metrics
  const totalBilled = filteredInvoices.reduce((sum, i) => sum + i.netAmount, 0);
  const totalCollected = filteredInvoices.reduce((sum, i) => sum + i.paidAmount, 0);
  const totalRemaining = filteredInvoices.reduce((sum, i) => sum + i.remainingAmount, 0);

  const handleMarkAsPaid = (inv: IncomeRecord) => {
    updateIncomeRecord(inv.id, {
      paidAmount: inv.netAmount,
      remainingAmount: 0,
      paymentStatus: 'paid'
    });
  };

  const handleOpenDiagnosticReport = (labNumber: string) => {
    const report = reports.find(r => r.reportNumber === labNumber || r.patient.barcode === labNumber);
    if (report) {
      setSelectedReportId(report.id);
      setActiveTab('diagnostic_editor');
    }
  };

  const [isSyncingInvoices, setIsSyncingInvoices] = useState(false);
  const [syncFeedbackMsg, setSyncFeedbackMsg] = useState<string | null>(null);

  const { syncAllDevicesNow } = useApp();

  const handleSyncInvoices = async () => {
    setIsSyncingInvoices(true);
    setSyncFeedbackMsg(null);
    try {
      const res = await syncAllDevicesNow();
      setSyncFeedbackMsg(res.message);
      setTimeout(() => setSyncFeedbackMsg(null), 5000);
    } catch {
      setSyncFeedbackMsg('تعذر مزامنة الفواتير — تحقق من اتصال الإنترنت.');
    } finally {
      setIsSyncingInvoices(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-rose-900/40">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-600/30 rounded-xl border border-rose-500/40 text-rose-300">
                <Wallet className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight">إدارة الخزينة والفوترة والتحصيل (Treasury & Income)</h1>
                <p className="text-slate-300 text-xs sm:text-sm font-medium">
                  سجل فواتير المرضى، التحصيلات النقدية والإلكترونية، ومتابعة المديونيات المعلقة
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleSyncInvoices}
              disabled={isSyncingInvoices}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-100 border border-slate-700 hover:border-emerald-500/50 font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
              title="مزامنة فورية لكافة الفواتير والحسابات بين الموبايل والكمبيوتر والمعمل"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncingInvoices ? 'animate-spin text-rose-400' : 'text-emerald-400'}`} />
              <span>{isSyncingInvoices ? 'جاري مزامنة الفواتير...' : 'مزامنة الفواتير مع الأجهزة'}</span>
            </button>

            <button
              onClick={() => setIsPatientFormOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>تسجيل مريض وفاتورة جديدة</span>
            </button>
          </div>
        </div>

        {syncFeedbackMsg && (
          <div className="mt-4 p-3 bg-emerald-950/80 border border-emerald-500/60 rounded-xl text-emerald-200 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncFeedbackMsg}</span>
          </div>
        )}
      </div>

      {/* Aggregate Financial Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500">إجمالي الفواتير الصادرة</span>
          <div className="text-2xl font-black text-slate-900 font-mono">
            {totalBilled.toLocaleString('en-US')} <span className="text-xs font-normal">ج.م</span>
          </div>
          <span className="text-[11px] text-slate-400 block">{filteredInvoices.length} فاتورة مسجلة</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-emerald-700">المحصل فعلياً بالخزينة</span>
          <div className="text-2xl font-black text-emerald-700 font-mono">
            {totalCollected.toLocaleString('en-US')} <span className="text-xs font-normal">ج.م</span>
          </div>
          <span className="text-[11px] text-slate-400 block">نسبة التحصيل: {totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 100}%</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-amber-700">المديونيات والمتبقي المعلق</span>
          <div className="text-2xl font-black text-amber-700 font-mono">
            {totalRemaining.toLocaleString('en-US')} <span className="text-xs font-normal">ج.م</span>
          </div>
          <span className="text-[11px] text-slate-400 block">{filteredInvoices.filter(i => i.remainingAmount > 0).length} فاتورة غير مكتملة السداد</span>
        </div>
      </div>

      {/* Per-Branch Accounting Breakdown (حسابات كل فرع على حدا) */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-black text-slate-900">
            <Building className="w-4 h-4 text-rose-800" />
            <span>حسابات الخزينة لكل فرع على حدة (اضغط على الفرع لتصفية فواتيره):</span>
          </div>
          {branchFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setBranchFilter('all')}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              عرض كل الفروع
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 tabular-nums">
          {branchSummaries.map(b => {
            const isSelected = branchFilter === b.branchId;
            return (
              <button
                key={b.branchId}
                type="button"
                onClick={() => setBranchFilter(isSelected ? 'all' : b.branchId)}
                className={`text-right p-3.5 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                  isSelected
                    ? 'bg-rose-50 border-rose-400 ring-2 ring-rose-200'
                    : 'bg-slate-50/70 border-slate-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-xs text-slate-900">{b.branchNameAr}</span>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-900 text-white">{b.invoicesCount} فاتورة</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] pt-1 border-t border-slate-200/70">
                  <div>
                    <span className="text-slate-500 block">المحصل</span>
                    <strong className="font-mono text-emerald-700 font-black">{b.totalCollected.toLocaleString('en-US')}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">متبقي</span>
                    <strong className="font-mono text-amber-700 font-bold">{b.totalRemaining.toLocaleString('en-US')}</strong>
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

      {/* View Mode Switcher Tabs */}
      <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all cursor-pointer ${
              viewMode === 'list' ? 'bg-rose-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>سجل الفواتير (أ - ي)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('daily_breakdown')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all cursor-pointer ${
              viewMode === 'daily_breakdown' ? 'bg-rose-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>تفصيل كل يوم على حدة ({dailyGroups.length} يوم)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('monthly_statement')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all cursor-pointer ${
              viewMode === 'monthly_statement' ? 'bg-rose-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>البيان المالي الشهري (المدفوع والمتبقي)</span>
          </button>
        </div>

        {viewMode === 'monthly_statement' && (
          <div className="flex items-center gap-2">
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-xs font-mono font-bold px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50"
            />
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة البيان</span>
            </button>
          </div>
        )}
      </div>

      {/* Filters & Search */}
      {viewMode !== 'monthly_statement' && (
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث برقم الفاتورة، اسم المريض، رقم المعمل، أو الباركود..."
            className="w-full text-xs pr-9 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                statusFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              الكل
            </button>
            <button
              onClick={() => setStatusFilter('paid')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                statusFilter === 'paid' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              مسدد بالكامل
            </button>
            <button
              onClick={() => setStatusFilter('unpaid')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                statusFilter === 'unpaid' ? 'bg-white text-amber-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              متبقي مديونية
            </button>
          </div>

          {/* Branch Filter */}
          <select
            value={branchFilter}
            onChange={e => setBranchFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">جميع الفروع ({facilities.length})</option>
            {facilities.map(f => (
              <option key={f.id} value={f.id}>{f.nameAr}</option>
            ))}
          </select>

          {/* Payment Method Filter */}
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">كل طرق الدفع</option>
            <option value="cash">نقداً (Cash)</option>
            <option value="visa">فيزا (Visa)</option>
            <option value="instapay">إنستاباي (InstaPay)</option>
            <option value="vodafone_cash">فودافون كاش / محافظ</option>
            <option value="deferred">آجل / غير مسدد</option>
          </select>
        </div>
      </div>
      )}

      {/* VIEW: DAILY BREAKDOWN PER DAY */}
      {viewMode === 'daily_breakdown' && (
        <div className="space-y-4">
          {dailyGroups.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center text-slate-400 text-xs border border-slate-200">
              لا توجد معاملات مالية مطابقة لعرضها بالتفصيل اليومي.
            </div>
          ) : (
            dailyGroups.map(group => (
              <div key={group.day} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-rose-400" />
                    <span className="font-mono font-black text-sm">{group.day}</span>
                    <span className="bg-white/10 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                      {group.list.length} حالة
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                    <span>نقدي: <strong className="text-emerald-300">{group.totalCash.toLocaleString('en-US')} ج.م</strong></span>
                    <span>فيزا/إلكتروني: <strong className="text-sky-300">{group.totalVisaOrElec.toLocaleString('en-US')} ج.م</strong></span>
                    <span>المحصل: <strong className="text-emerald-400 font-black">{group.totalPaid.toLocaleString('en-US')} ج.م</strong></span>
                    <span>المتبقي: <strong className="text-amber-300 font-black">{group.totalRem.toLocaleString('en-US')} ج.م</strong></span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                      <tr>
                        <th className="p-3">رقم الفاتورة / المعمل</th>
                        <th className="p-3">اسم المريض (أ - ي)</th>
                        <th className="p-3">التحاليل</th>
                        <th className="p-3">طريقة الدفع</th>
                        <th className="p-3">الصافي</th>
                        <th className="p-3">المدفوع</th>
                        <th className="p-3">المتبقي</th>
                        <th className="p-3 text-center">إجراء</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {group.list.map(inv => {
                        const isFullyPaid = inv.paymentStatus === 'paid' && inv.remainingAmount === 0;
                        return (
                          <tr key={inv.id} className="hover:bg-slate-50/80">
                            <td className="p-3 font-mono font-bold text-slate-800">{inv.invoiceNumber} · <span className="text-rose-800">{inv.labNumber}</span></td>
                            <td className="p-3 font-bold text-slate-900">{inv.patientName}</td>
                            <td className="p-3 text-slate-600 max-w-[200px] truncate">{inv.tests.map(t => t.nameAr).join('، ')}</td>
                            <td className="p-3 text-slate-700 font-semibold">{inv.paymentMethod}</td>
                            <td className="p-3 font-mono font-bold text-slate-900">{inv.netAmount} ج.م</td>
                            <td className="p-3 font-mono font-bold text-emerald-700">{inv.paidAmount} ج.م</td>
                            <td className="p-3 font-mono font-bold text-amber-700">{inv.remainingAmount} ج.م</td>
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button type="button" onClick={() => setSelectedInvoiceForPrint(inv)} className="p-1.5 rounded bg-rose-50 text-rose-900 hover:bg-rose-100 cursor-pointer" title="طباعة">
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                                {!isFullyPaid && (
                                  <button type="button" onClick={() => handleMarkAsPaid(inv)} className="px-2 py-1 rounded bg-emerald-600 text-white font-bold text-[10px] cursor-pointer">
                                    سداد
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* VIEW: MONTHLY FINANCIAL STATEMENT (PAID VS REMAINING) */}
      {viewMode === 'monthly_statement' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-black text-slate-900">البيان المالي الشهري لحالات المعمل ({selectedMonth})</h2>
                <p className="text-xs text-slate-500">تجميع وحصر شامل للحالات المسددة بالكامل والحالات المتبقي عليها رصيد خلال الشهر</p>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                  مسددة بالكامل: {monthlyStatement.paidCases.length} حالة
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                  متبقي عليها رصيد: {monthlyStatement.remainingCases.length} حالة
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">إجمالي الفواتير</span>
                <strong className="text-base font-black font-mono text-slate-900">{monthlyStatement.grossBilled.toLocaleString('en-US')} ج.م</strong>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-emerald-800 font-bold block">إجمالي المدفوع فعلياً</span>
                <strong className="text-base font-black font-mono text-emerald-900">{monthlyStatement.totalCollectedAmt.toLocaleString('en-US')} ج.م</strong>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <span className="text-amber-800 font-bold block">إجمالي المتبقي</span>
                <strong className="text-base font-black font-mono text-amber-900">{monthlyStatement.totalRemainingAmt.toLocaleString('en-US')} ج.م</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">تحصيل نقدي</span>
                <strong className="text-base font-black font-mono text-slate-800">{monthlyStatement.cashSum.toLocaleString('en-US')} ج.م</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">فيزا POS</span>
                <strong className="text-base font-black font-mono text-slate-800">{monthlyStatement.visaSum.toLocaleString('en-US')} ج.م</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">تحويلات وإلكتروني</span>
                <strong className="text-base font-black font-mono text-slate-800">{monthlyStatement.elecSum.toLocaleString('en-US')} ج.م</strong>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Paid Cases Statement */}
            <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm overflow-hidden">
              <div className="bg-emerald-900 text-white px-4 py-3 flex items-center justify-between text-xs font-bold">
                <span>الحالات المسددة بالكامل ({monthlyStatement.paidCases.length})</span>
                <span className="font-mono">{monthlyStatement.paidCases.reduce((s, i) => s + i.paidAmount, 0).toLocaleString('en-US')} ج.م</span>
              </div>
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-right text-xs">
                  <thead className="bg-emerald-50 text-emerald-900 font-bold border-b border-emerald-100">
                    <tr>
                      <th className="p-2.5">اسم المريض (أ - ي)</th>
                      <th className="p-2.5">التاريخ</th>
                      <th className="p-2.5">الطريقة</th>
                      <th className="p-2.5">المدفوع</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {monthlyStatement.paidCases.length === 0 ? (
                      <tr><td colSpan={4} className="p-6 text-center text-slate-400">لا توجد حالات مسددة بالكامل في هذا الشهر</td></tr>
                    ) : (
                      monthlyStatement.paidCases.map(inv => (
                        <tr key={inv.id} className="hover:bg-emerald-50/30">
                          <td className="p-2.5 font-bold text-slate-900">{inv.patientName} <span className="block font-mono text-[10px] text-slate-400">{inv.labNumber}</span></td>
                          <td className="p-2.5 font-mono text-slate-600">{inv.createdAt.substring(0, 10)}</td>
                          <td className="p-2.5 text-slate-600">{inv.paymentMethod}</td>
                          <td className="p-2.5 font-mono font-black text-emerald-700">{inv.paidAmount} ج.م</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Remaining / Unpaid Cases Statement */}
            <div className="bg-white rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
              <div className="bg-amber-800 text-white px-4 py-3 flex items-center justify-between text-xs font-bold">
                <span>الحالات المتبقي عليها رصيد ({monthlyStatement.remainingCases.length})</span>
                <span className="font-mono">متبقي: {monthlyStatement.remainingCases.reduce((s, i) => s + i.remainingAmount, 0).toLocaleString('en-US')} ج.م</span>
              </div>
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-right text-xs">
                  <thead className="bg-amber-50 text-amber-900 font-bold border-b border-amber-100">
                    <tr>
                      <th className="p-2.5">اسم المريض (أ - ي)</th>
                      <th className="p-2.5">الصافي</th>
                      <th className="p-2.5">المدفوع</th>
                      <th className="p-2.5">المتبقي</th>
                      <th className="p-2.5 text-center">تسوية</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {monthlyStatement.remainingCases.length === 0 ? (
                      <tr><td colSpan={5} className="p-6 text-center text-slate-400">لا توجد حالات متبقية في هذا الشهر</td></tr>
                    ) : (
                      monthlyStatement.remainingCases.map(inv => (
                        <tr key={inv.id} className="hover:bg-amber-50/30">
                          <td className="p-2.5 font-bold text-slate-900">{inv.patientName} <span className="block font-mono text-[10px] text-slate-400">{inv.labNumber}</span></td>
                          <td className="p-2.5 font-mono text-slate-800">{inv.netAmount}</td>
                          <td className="p-2.5 font-mono text-emerald-700 font-bold">{inv.paidAmount}</td>
                          <td className="p-2.5 font-mono text-rose-700 font-black">{inv.remainingAmount} ج.م</td>
                          <td className="p-2.5 text-center">
                            <button type="button" onClick={() => handleMarkAsPaid(inv)} className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] cursor-pointer">
                              سداد
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW: ALPHABETICAL INVOICES TABLE */}
      {viewMode === 'list' && (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <tr>
                <th className="p-3.5">رقم الفاتورة والمعمل</th>
                <th className="p-3.5">اسم المريض</th>
                <th className="p-3.5">التحاليل المسجلة</th>
                <th className="p-3.5">الإجمالي والخصم</th>
                <th className="p-3.5">الصافي والمدفوع</th>
                <th className="p-3.5">طريقة الدفع</th>
                <th className="p-3.5">الحالة</th>
                <th className="p-3.5 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    لا توجد فواتير مطابقة لمعايير البحث.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map(inv => {
                  const isFullyPaid = inv.paymentStatus === 'paid' && inv.remainingAmount === 0;

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5">
                        <div className="font-mono font-bold text-slate-900">{inv.invoiceNumber}</div>
                        <div className="font-mono text-[10px] text-rose-900 font-bold">{inv.labNumber}</div>
                        <div className="text-[10px] text-blue-800 font-bold">{inv.branchName || inv.branch || 'الفرع الرئيسي'}</div>
                      </td>

                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{inv.patientName}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{inv.patientPhone || 'بدون هاتف'}</div>
                        <div className="text-[10px] text-slate-400">{inv.patientAge} سنة · {inv.patientGender === 'male' ? 'ذكر' : 'أنثى'}</div>
                      </td>

                      <td className="p-3.5 max-w-[200px]">
                        <div className="truncate font-semibold text-slate-700">
                          {inv.tests.map(t => t.nameAr).join('، ')}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {inv.tests.length} تحاليل مسجلة
                        </div>
                      </td>

                      <td className="p-3.5 font-mono">
                        <div className="text-slate-500 line-through text-[11px]">
                          {inv.subtotal} ج.م
                        </div>
                        {inv.discount > 0 && (
                          <div className="text-rose-700 font-bold text-[11px]">
                            خصم: -{inv.discount} ج.م
                          </div>
                        )}
                        {inv.visitFee && inv.visitFee > 0 ? (
                          <div className="text-blue-700 text-[10px]">زيارة: +{inv.visitFee} ج.م</div>
                        ) : null}
                      </td>

                      <td className="p-3.5 font-mono">
                        <div className="font-black text-slate-900 text-sm">
                          {inv.netAmount} ج.م
                        </div>
                        <div className="text-[11px] text-emerald-700 font-bold">
                          مدفوع: {inv.paidAmount} ج.م
                        </div>
                        {inv.remainingAmount > 0 && (
                          <div className="text-[11px] text-red-600 font-bold">
                            متبقي: {inv.remainingAmount} ج.م
                          </div>
                        )}
                      </td>

                      <td className="p-3.5">
                        <span className="font-bold text-slate-700 text-xs block">
                          {inv.paymentMethod === 'cash' ? 'نقداً (Cash)' :
                           inv.paymentMethod === 'visa' ? 'فيزا (Visa)' :
                           inv.paymentMethod === 'instapay' ? 'إنستاباي' :
                           inv.paymentMethod === 'vodafone_cash' ? 'فودافون كاش' :
                           inv.paymentMethod === 'bank_transfer' ? 'تحويل بنكي' : 'آجل'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {inv.createdAt.split('T')[0]}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isFullyPaid
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {isFullyPaid ? 'مسدد بالكامل' : `متبقي ${inv.remainingAmount} ج.م`}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedInvoiceForPrint(inv)}
                            title="طباعة الفاتورة أو إيصال السداد"
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-900 hover:bg-rose-100 transition-colors cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenDiagnosticReport(inv.labNumber)}
                            title="فتح التقرير الطبي المخبري"
                            className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                          >
                            <FileText className="w-4 h-4" />
                          </button>

                          {!isFullyPaid && (
                            <button
                              type="button"
                              onClick={() => handleMarkAsPaid(inv)}
                              title="تسوية وسداد المتبقي"
                              className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] hover:bg-emerald-700 transition-colors cursor-pointer"
                            >
                              سداد
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setInvoiceToDelete(inv)}
                            title="حذف الفاتورة"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Invoice Print Modal */}
      {selectedInvoiceForPrint && (
        <InvoicePrintModal
          invoice={incomeRecords.find(i => i.id === selectedInvoiceForPrint.id) || selectedInvoiceForPrint}
          onClose={() => setSelectedInvoiceForPrint(null)}
        />
      )}

      {/* Delete Invoice Confirmation Modal */}
      {invoiceToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center gap-2 text-rose-900 font-black text-sm">
              <AlertCircle className="w-5 h-5 text-rose-600" />
              <span>حذف فاتورة مالية</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              هل أنت متأكد من حذف فاتورة المريض <strong>"{invoiceToDelete.patientName}"</strong> ({invoiceToDelete.invoiceNumber})؟
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setInvoiceToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteIncomeRecord(invoiceToDelete.id);
                  setInvoiceToDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer"
              >
                تأكيد الحذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
