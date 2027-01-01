import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatGenderAr } from '../utils/calculator';
import {
  FlaskConical,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileCheck2,
  Printer,
  Cpu,
  ArrowRight,
  Barcode,
  Calendar,
  Layers,
  Sparkles,
  CheckCheck,
  MessageCircle,
  RefreshCw,
  Check,
  ClipboardList,
  Trash2,
  Building2,
  AlertCircle
} from 'lucide-react';
import { WhatsAppBookingModal } from './WhatsAppBookingModal';
import { LabReport } from '../types';
import { LAB_CATALOG } from '../data/labCatalog';
import { INITIAL_INDIVIDUAL_TESTS } from '../data/individualTestsData';
import { matchesBranchFilter } from '../utils/branchAccounting';

export const WorklistModule: React.FC = () => {
  const {
    reports,
    incomeRecords,
    facilities,
    setSelectedReportId,
    setActiveTab,
    verifyReport,
    deletePatientCompletely,
    setIsBarcodeScannerOpen,
    instruments,
    simulateInstrumentRun,
    syncAllDevicesNow,
    openPatientSheet
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'verified'>('all');
  const [whatsAppReport, setWhatsAppReport] = useState<LabReport | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [reportToDelete, setReportToDelete] = useState<LabReport | null>(null);
  const [isSyncingCases, setIsSyncingCases] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  const handleSyncCases = async () => {
    setIsSyncingCases(true);
    setSyncFeedback(null);
    try {
      const res = await syncAllDevicesNow();
      setSyncFeedback(res.message);
      setTimeout(() => setSyncFeedback(null), 5000);
    } catch {
      setSyncFeedback('تعذر جلب الحالات — تحقق من اتصال الإنترنت.');
    } finally {
      setIsSyncingCases(false);
    }
  };

  const filteredReports = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const result = reports.filter(r => {
      const fullName = (r.patient?.fullName || '').toLowerCase();
      const reportNum = (r.reportNumber || r.patient?.labNumber || '').toLowerCase();
      const barcode = (r.patient?.barcode || '').toLowerCase();
      const phone = (r.patient?.phone || '');

      const matchesSearch =
        !term ||
        fullName.includes(term) ||
        reportNum.includes(term) ||
        barcode.includes(term) ||
        phone.includes(term);

      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'pending'
          ? r.status === 'draft' || r.status === 'in_progress' || r.status === 'medical_review'
          : r.status === 'verified' || r.status === 'released';

      const matchesCategory =
        categoryFilter === 'all'
          ? true
          : Array.isArray(r.profiles) && r.profiles.some(p => (p.category || '').toLowerCase().includes(categoryFilter.toLowerCase()));

      const matchesBranch = matchesBranchFilter(
        branchFilter,
        facilities || [],
        r
      );

      return matchesSearch && matchesStatus && matchesCategory && matchesBranch;
    });

    return result.sort((a, b) => {
      const nameA = (a.patient?.fullName || '').trim();
      const nameB = (b.patient?.fullName || '').trim();
      const comp = nameA.localeCompare(nameB, 'ar', { sensitivity: 'base' });
      if (comp !== 0) return comp;
      const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return timeB - timeA;
    });
  }, [reports, searchTerm, statusFilter, categoryFilter, branchFilter, facilities]);

  const handleOpenEditor = (reportId: string) => {
    setSelectedReportId(reportId);
    setActiveTab('diagnostic_editor');
  };

  const handleQuickInstrumentPull = (report: LabReport) => {
    // Find matching instrument
    const isCBC = report.profiles.some(p => p.profileCode === 'CBC');
    const targetInst = instruments.find(i => isCBC ? i.category === 'hematology' : i.category === 'biochemistry') || instruments[0];

    simulateInstrumentRun(targetInst.id, report.patient.barcode, report.patient.fullName, report.reportNumber);
    setSelectedReportId(report.id);
    setActiveTab('instruments');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-rose-900/40">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-600/30 rounded-xl border border-rose-500/40 text-rose-300">
                <FlaskConical className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight">قائمة عمل المعمل والمطابقة الفنية (Lab Worklist)</h1>
                <p className="text-slate-300 text-xs sm:text-sm font-medium">
                  جدول عينات اليوم قيد الفحص والتحليل، الربط بالأجهزة، وتدقيق البارامترات والنتائج
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleSyncCases}
              disabled={isSyncingCases}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
              title="جلب كافة الحالات المسجلة والمزامنة السحابية الفورية بين جميع الأجهزة"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncingCases ? 'animate-spin' : ''}`} />
              <span>{isSyncingCases ? 'جاري جلب ومزامنة الحالات...' : 'جلب الحالات وتزامن الأجهزة'}</span>
            </button>
            <button
              onClick={() => setIsBarcodeScannerOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold cursor-pointer transition-colors"
            >
              <Barcode className="w-4 h-4 text-rose-400" />
              <span>مسح باركود عينة</span>
            </button>
            <div className="bg-slate-800/80 px-3.5 py-2 rounded-xl border border-slate-700 text-xs font-mono font-bold text-rose-300">
              {filteredReports.length} عينة
            </div>
          </div>
        </div>
        {syncFeedback && (
          <div className="mt-3 p-2.5 bg-emerald-950/70 border border-emerald-500/50 rounded-xl text-emerald-200 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncFeedback}</span>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث باسم المريض، رقم المعمل، الباركود أو رقم الهاتف..."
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
              الكل ({reports.length})
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                statusFilter === 'pending' ? 'bg-white text-amber-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              قيد العمل ({reports.filter(r => r.status !== 'verified').length})
            </button>
            <button
              onClick={() => setStatusFilter('verified')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                statusFilter === 'verified' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              معتمدة ({reports.filter(r => r.status === 'verified').length})
            </button>
          </div>

          {/* Branch Filter */}
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer"
          >
            <option value="all">كل الفروع ({reports.length})</option>
            {(facilities || []).map(b => (
              <option key={b.id} value={b.id}>{b.nameAr}</option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">كل الأقسام المخبرية</option>
            <option value="hematology">أمراض الدم (Hematology / CBC)</option>
            <option value="biochemistry">الكيمياء الإكلينيكية (Biochemistry)</option>
            <option value="urinalysis">فحص البول وسوائل الجسم</option>
            <option value="coagulation">السيولة والتخثر (Coagulation)</option>
          </select>
        </div>
      </div>

      {/* Worklist Cards / Table */}
      <div className="space-y-3">
        {filteredReports.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center text-slate-400 space-y-2">
            <FlaskConical className="w-10 h-10 mx-auto text-slate-300" />
            <p className="text-sm font-bold text-slate-600">لا توجد عينات مطابقة لبحثك في قائمة العمل</p>
            <p className="text-xs">اضغط "+ تسجيل مريض وحجز" لإضافة عينة جديدة.</p>
          </div>
        ) : (
          filteredReports.map(rep => {
            const isVerified = rep.status === 'verified';
            const totalParams = rep.profiles.reduce((sum, p) => sum + p.parameters.length, 0);
            const filledParams = rep.profiles.reduce((sum, p) => sum + p.parameters.filter(param => param.result && param.result.trim() !== '').length, 0);
            const progressPercent = totalParams > 0 ? Math.round((filledParams / totalParams) * 100) : 0;

            const hasPanic = rep.profiles.some(p => p.parameters.some(param => param.flag === 'PANIC_HIGH' || param.flag === 'PANIC_LOW'));

            return (
              <div
                key={rep.id}
                className={`bg-white rounded-2xl p-5 border transition-all shadow-sm hover:shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  hasPanic ? 'border-red-400 bg-red-50/20' : isVerified ? 'border-emerald-200' : 'border-slate-200'
                }`}
              >
                {/* Left/Middle: Patient & Sample Details */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-black text-sm text-slate-900">{rep.patient.fullName}</span>
                    <span className="font-mono font-bold text-xs bg-slate-800 text-white px-2.5 py-0.5 rounded-lg">
                      {rep.reportNumber}
                    </span>
                    <span className="font-mono text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200">
                      {rep.patient.barcode}
                    </span>

                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      isVerified ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}>
                      {isVerified ? 'معتمد وموقع طبياً' : 'قيد الفحص والمطابقة'}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      <Building2 className="w-3 h-3 text-rose-700" />
                      <span>{rep.patient.branchName || facilities?.[0]?.nameAr || 'الفرع الرئيسي'}</span>
                    </span>

                    {hasPanic && (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-md bg-red-600 text-white border border-red-700 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>قيمة حرجة (Panic Value)</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>{rep.patient.age} {rep.patient.ageUnit === 'years' ? 'سنة' : 'شهر'} ({formatGenderAr(rep.patient.gender)})</span>
                    <span>·</span>
                    <span>الهاتف: <strong className="font-mono text-slate-700">{rep.patient.phone || 'غير مسجل'}</strong></span>
                    <span>·</span>
                    <span>الطبيب: {rep.patient.referringDoctorName || 'أطباء قصر العيني'}</span>
                    <span>·</span>
                    <span>تاريخ السحب: <strong className="font-mono text-slate-800">{rep.patient.sampleDate ? new Date(rep.patient.sampleDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'اليوم'}</strong></span>
                  </div>

                  {/* Tests Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {rep.profiles.map(prof => (
                      <span
                        key={prof.id}
                        className="text-[11px] font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200"
                      >
                        {prof.titleAr || prof.titleEn} ({prof.parameters.length} بارامتر)
                      </span>
                    ))}
                  </div>

                  {/* Progress bar */}
                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-36 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className={`h-full transition-all duration-300 ${
                          progressPercent === 100 ? 'bg-emerald-500' : 'bg-rose-600'
                        }`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">
                      {filledParams} من {totalParams} تم تسجيله ({progressPercent}%)
                    </span>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap md:flex-col items-center md:items-end gap-2 shrink-0">
                  <div className="flex items-center gap-2">
                    {rep.patient.phone && (
                      <button
                        onClick={() => setWhatsAppReport(rep)}
                        title="إرسال رسالة واتساب لتأكيد الحجز ومتابعة المريض"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4 text-emerald-600" />
                        <span>واتساب</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleQuickInstrumentPull(rep)}
                      title="سحب نتائج من أجهزة المعمل"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Cpu className="w-4 h-4" />
                      <span>قراءة الجهاز</span>
                    </button>

                    <button
                      onClick={() => handleOpenEditor(rep.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-900 hover:bg-rose-800 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
                    >
                      <FileCheck2 className="w-4 h-4" />
                      <span>إدخال النتائج</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openPatientSheet(rep)}
                      title="طباعة ورقة عمل الحالة للكيميائي المختص داخل الوحدة (Patient Sheet A4)"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                    >
                      <ClipboardList className="w-3.5 h-3.5 text-rose-300" />
                      <span>Patient Sheet</span>
                    </button>
                    {!isVerified ? (
                      <button
                        onClick={() => verifyReport(rep.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>اعتماد طبي</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedReportId(rep.id);
                          setActiveTab('reports_archive');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>طباعة التقرير</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setReportToDelete(rep)}
                      title="حذف كامل للمريض من المعمل والفواتير"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 hover:border-rose-600 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف المريض</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
      {/* WhatsApp Booking / Notification Modal */}
      {whatsAppReport && (() => {
        const linkedInv = incomeRecords.find(
          inv =>
            (whatsAppReport.invoiceId && (inv.id === whatsAppReport.invoiceId || inv.invoiceNumber === whatsAppReport.invoiceId)) ||
            inv.labNumber === whatsAppReport.reportNumber ||
            (whatsAppReport.patient.barcode && inv.barcode === whatsAppReport.patient.barcode)
        );
        const isHome = Boolean(
          whatsAppReport.patient.bookingType === 'home_visit' ||
          whatsAppReport.patient.isHomeVisit ||
          whatsAppReport.patient.homeAddress
        );
        const visitFee = isHome ? Number(whatsAppReport.patient.visitFee ?? linkedInv?.visitFee ?? 0) : 0;
        const testsDetails =
          linkedInv?.tests && linkedInv.tests.length > 0
            ? linkedInv.tests.map(t => {
                const indMatch = INITIAL_INDIVIDUAL_TESTS.find(
                  ind =>
                    ind.code.toUpperCase() === (t.code || '').toUpperCase() ||
                    ind.nameEn.toUpperCase() === (t.nameEn || '').toUpperCase() ||
                    ind.nameAr === t.nameAr
                );
                return {
                  nameAr: t.nameAr || t.nameEn || t.code || 'تحليل مخبري',
                  nameEn: t.nameEn || t.nameAr || t.code || 'Lab Test',
                  code: t.code || 'TEST',
                  price: Number(t.price) || 0,
                  fastingInstructions: indMatch?.fastingInstructions
                };
              })
            : whatsAppReport.profiles.map(pr => {
                const catMatch = LAB_CATALOG.find(c => c.code.toUpperCase() === (pr.profileCode || '').toUpperCase());
                const indMatch = INITIAL_INDIVIDUAL_TESTS.find(
                  ind => ind.code.toUpperCase() === (pr.profileCode || '').toUpperCase()
                );
                return {
                  nameAr: pr.titleAr || pr.titleEn,
                  nameEn: pr.titleEn || pr.titleAr,
                  code: pr.profileCode,
                  price: Number((pr as any).price || catMatch?.profilePrice) || 250,
                  fastingInstructions: indMatch?.fastingInstructions
                };
              });
        const testsSub =
          linkedInv?.testsSubtotal ??
          whatsAppReport.patient.testsSubtotal ??
          testsDetails.reduce((s, t) => s + t.price, 0);
        const discountAmt =
          linkedInv?.discount ??
          linkedInv?.discountApplied ??
          whatsAppReport.patient.discountApplied ??
          0;
        const pkgOrig = Number(whatsAppReport.packageApplied?.originalPrice || 0);
        const pkgPrice = Number(whatsAppReport.packageApplied?.packagePrice || 0);
        const grossTotal =
          whatsAppReport.packageApplied && pkgOrig > pkgPrice
            ? pkgOrig + visitFee
            : testsSub + visitFee;
        const netAmt =
          linkedInv?.netAmount ??
          whatsAppReport.patient.totalCost ??
          Math.max(0, testsSub + visitFee - discountAmt);
        const branchName =
          whatsAppReport.patient.branchName ||
          linkedInv?.branchName ||
          linkedInv?.branch ||
          facilities?.[0]?.nameAr ||
          'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة';

        return (
          <WhatsAppBookingModal
            isOpen={!!whatsAppReport}
            onClose={() => setWhatsAppReport(null)}
            bookingData={{
              patientName: whatsAppReport.patient.fullName,
              labNumber: whatsAppReport.reportNumber,
              barcode: whatsAppReport.patient.barcode || whatsAppReport.patient.labNumber,
              phone: whatsAppReport.patient.phone,
              date:
                whatsAppReport.patient.appointmentDate ||
                (whatsAppReport.patient.sampleDate
                  ? whatsAppReport.patient.sampleDate.split('T')[0]
                  : new Date().toISOString().split('T')[0]),
              time: whatsAppReport.patient.appointmentTime || '09:00',
              isHomeVisit: isHome,
              address: whatsAppReport.patient.homeAddress,
              deliveryNotes: whatsAppReport.patient.deliveryNotes,
              visitSpecialist: whatsAppReport.patient.visitSpecialist || linkedInv?.visitSpecialist,
              branchRepresentative: whatsAppReport.patient.branchRepresentative || linkedInv?.branchRepresentative,
              branchName,
              testsDetails,
              packageName: whatsAppReport.packageApplied?.titleAr,
              packagePrice: whatsAppReport.packageApplied?.packagePrice,
              packageOriginalPrice: whatsAppReport.packageApplied?.originalPrice,
              subtotal: grossTotal,
              testsSubtotal: testsSub,
              grossTotal,
              visitFee,
              discountAmount: discountAmt,
              discountLabel: whatsAppReport.packageApplied ? `باقة: ${whatsAppReport.packageApplied.titleAr}` : (discountAmt > 0 ? 'خصم مطبق' : 'لا يوجد'),
              netAmount: netAmt,
              fastingHours: whatsAppReport.patient.fastingHours || 0,
              paymentMethod: whatsAppReport.patient.paymentMethod || linkedInv?.paymentMethod || 'نقداً / فيزا'
            }}
          />
        );
      })()}

      {/* Complete Patient Delete Confirmation Modal */}
      {reportToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700 shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900">تأكيد الحذف الكامل للمريض</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  هل أنت متأكد من حذف ملف المريض <strong className="text-slate-900">{reportToDelete.patient.fullName}</strong> ({reportToDelete.reportNumber}) نهائياً؟
                  سيتم حذف التقرير المخبري والفاتورة المالية المرتبطة به من حسابات الفرع بالكامل.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReportToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  deletePatientCompletely(reportToDelete.id);
                  setReportToDelete(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>تأكيد الحذف الكامل</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
