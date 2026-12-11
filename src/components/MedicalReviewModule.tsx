import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { LabReport } from '../types/lab';
import { formatGenderAr } from '../utils/calculator';
import {
  Stethoscope,
  Search,
  Edit3,
  Eye,
  CheckCircle2,
  AlertCircle,
  Clock,
  Phone,
  ClipboardCheck,
  UserCheck
} from 'lucide-react';

interface MedicalReviewModuleProps {
  onSelectReport?: (report: LabReport) => void;
  onPreviewReport?: (report: LabReport) => void;
}

export const MedicalReviewModule: React.FC<MedicalReviewModuleProps> = ({
  onSelectReport,
  onPreviewReport
}) => {
  const { reports, setSelectedReportId, setActiveTab, updateReport, verifyReport, labInfo } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  // Cases routed to Medical Review: explicit 'medical_review' status OR partial results entered (some filled, some missing)
  const medicalReviewCases = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return reports
      .map(report => {
        const allParams = (report.profiles || []).flatMap(pr =>
          (pr.parameters || []).map(pa => ({
            profileTitle: pr.titleAr || pr.titleEn,
            paramName: pa.name,
            filled: pa.result !== undefined && pa.result !== null && String(pa.result).trim() !== ''
          }))
        );
        const totalCount = allParams.length;
        const filledCount = allParams.filter(p => p.filled).length;
        const missingParams = allParams.filter(p => !p.filled);
        const isPartial = totalCount > 0 && filledCount > 0 && filledCount < totalCount;
        const isInReview =
          report.status === 'medical_review' ||
          (isPartial && report.status !== 'verified' && report.status !== 'released');

        return {
          report,
          totalCount,
          filledCount,
          missingParams,
          isInReview
        };
      })
      .filter(item => {
        if (!item.isInReview) return false;
        if (!term) return true;
        const p = item.report.patient;
        return (
          (p.fullName || '').toLowerCase().includes(term) ||
          (p.labNumber || '').toLowerCase().includes(term) ||
          (p.phone || '').includes(term) ||
          (p.barcode || '').toLowerCase().includes(term) ||
          (p.responsibleDoctor || '').toLowerCase().includes(term) ||
          item.report.profiles.some(
            pr =>
              (pr.titleAr || '').toLowerCase().includes(term) ||
              (pr.titleEn || '').toLowerCase().includes(term)
          )
        );
      })
      .sort((a, b) =>
        (a.report.patient?.fullName || '').localeCompare(
          b.report.patient?.fullName || '',
          'ar',
          { sensitivity: 'base' }
        )
      );
  }, [reports, searchTerm]);

  const handleOpenEditor = (report: LabReport) => {
    if (onSelectReport) {
      onSelectReport(report);
    } else {
      setSelectedReportId(report.id);
      setActiveTab('diagnostic_editor');
    }
  };

  const handleOpenPreview = (report: LabReport) => {
    if (onPreviewReport) {
      onPreviewReport(report);
    } else {
      setSelectedReportId(report.id);
      setActiveTab('diagnostic_editor');
    }
  };

  const handleDoctorVerify = (report: LabReport) => {
    const doctorName =
      report.patient?.responsibleDoctor ||
      report.staff?.pathologist ||
      labInfo?.directorAr ||
      'أ.د. رامي مختار';
    updateReport(report.id, {
      patient: { ...report.patient, responsibleDoctor: doctorName },
      staff: { ...report.staff, pathologist: doctorName }
    });
    verifyReport(report.id);
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header Banner */}
      <div className="bg-gradient-to-l from-slate-900 via-rose-950 to-slate-900 rounded-2xl p-6 text-white shadow-lg border border-rose-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
            <Stethoscope className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">
              المراجعة الطبية من الأطباء (النتائج الجزئية وقيد التدقيق)
            </h2>
            <p className="text-xs text-rose-200/90 mt-1">
              يتم تحويل الحالات تلقائياً إلى هذه الصفحة عند إدخال جزء من النتائج لاستكمال باقي التحاليل ومراجعتها واعتمادها طبياً (مرتبة أبجدياً أ-ي)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-2 text-center">
            <div className="text-[11px] text-rose-200 font-semibold">حالات للمراجعة الطبية</div>
            <div className="text-2xl font-black font-mono text-amber-300">{medicalReviewCases.length}</div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ابحث باسم المريض، رقم المعمل، الهاتف، الطبيب المسؤول..."
            className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl font-bold">
          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
          <span>الترتيب: أبجدي (أ - ي) — انتقال تلقائي عند الإدخال الجزئي</span>
        </div>
      </div>

      {/* Cases List */}
      {medicalReviewCases.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center space-y-3 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
            <ClipboardCheck className="w-8 h-8" />
          </div>
          <h3 className="text-base font-black text-slate-800">
            لا توجد حالات ذات نتائج جزئية بانتظار المراجعة الطبية حالياً
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            عند إدخال جزء من نتائج أي مريض مع وجود تحاليل أخرى متبقية، يتم إرسال ملفه تلقائياً إلى هنا لمتابعة الاستكمال والمراجعة الطبية.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {medicalReviewCases.map(({ report, totalCount, filledCount, missingParams }) => {
            const p = report.patient;
            const pct = totalCount > 0 ? Math.round((filledCount / totalCount) * 100) : 0;
            const doctorLabel = p.responsibleDoctor || report.staff?.pathologist || 'أ.د. رامي مختار';

            return (
              <div
                key={report.id}
                className="bg-white rounded-2xl border border-slate-200 hover:border-amber-300 shadow-xs hover:shadow-md transition-all p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                {/* Patient Info + Progress */}
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-rose-900 text-white">
                      {p.labNumber}
                    </span>
                    <h3 className="text-base font-black text-slate-900">{p.fullName}</h3>
                    <span className="text-xs font-bold text-slate-500">
                      ({p.age} {p.ageUnit === 'years' ? 'سنة' : p.ageUnit === 'months' ? 'شهر' : 'يوم'} / {formatGenderAr(p.gender)})
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
                      <span>مراجعة طبية — إدخال جزئي</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    {p.phone && (
                      <span className="inline-flex items-center gap-1 font-mono" dir="ltr">
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{p.phone}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                      <UserCheck className="w-3.5 h-3.5 text-rose-700" />
                      <span>الطبيب المسؤول: {doctorLabel}</span>
                    </span>
                    {p.receptionistName && (
                      <span className="text-slate-500">الاستقبال: <strong className="text-slate-700">{p.receptionistName}</strong></span>
                    )}
                  </div>

                  {/* Completion Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">
                        نسبة اكتمال النتائج المدخلة: <span className="font-mono text-rose-800">{filledCount} / {totalCount}</span> بارامتر
                      </span>
                      <span className="font-mono font-black text-amber-700">{pct}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className="h-full bg-gradient-to-l from-amber-500 to-rose-600 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Missing / Remaining Tests */}
                  {missingParams.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] font-bold text-rose-800">المتبقي بدون نتيجة ({missingParams.length}):</span>
                      {missingParams.slice(0, 8).map((mp, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200"
                        >
                          {mp.paramName}
                        </span>
                      ))}
                      {missingParams.length > 8 && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700">
                          +{missingParams.length - 8} أخرى
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap lg:flex-col items-stretch justify-end gap-2 shrink-0 min-w-[180px]">
                  <button
                    type="button"
                    onClick={() => handleOpenEditor(report)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-rose-900 hover:bg-rose-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>استكمال النتائج والمراجعة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenPreview(report)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-600" />
                    <span>معاينة التقرير</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDoctorVerify(report)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                    title="اعتماد الطبيب ونقل التقرير لحالة معتمد"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>اعتماد الطبيب</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
