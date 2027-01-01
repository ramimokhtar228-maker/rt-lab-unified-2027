import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Home,
  Building2,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  UserCheck,
  XCircle,
  AlertCircle,
  Phone,
  MapPin,
  FileText,
  FlaskConical
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppointmentRequest, AppointmentStatus, AppointmentVisitType, Gender } from '../types';
import { formatAppointmentScheduleWhatsAppMessage, openWhatsApp } from '../utils/whatsapp';

const STATUS_META: Record<
  AppointmentStatus,
  { label: string; badgeClass: string }
> = {
  pending_schedule: {
    label: 'بانتظار تحديد الموعد',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200'
  },
  awaiting_confirmation: {
    label: 'بانتظار تأكيد المريض',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200'
  },
  confirmed: {
    label: 'مؤكد ومُفعّل كحجز',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  cancelled: {
    label: 'ملغي',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200'
  }
};

function getArabicWeekdayFromDate(dateStr: string): string {
  if (!dateStr) return '';
  const dt = new Date(`${dateStr}T12:00:00`);
  if (isNaN(dt.getTime())) return '';
  return dt.toLocaleDateString('ar-EG', { weekday: 'long' });
}

function formatTimeArabic(time24: string): string {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = mStr || '00';
  if (isNaN(h)) return time24;
  const period = h >= 12 ? 'مساءً' : 'صباحاً';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${period}`;
}

export const AppointmentsModule: React.FC = () => {
  const {
    appointments,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    confirmAndActivateAppointment,
    currentUser,
    labInfo,
    facilities,
    setActiveTab,
    setSelectedReportId
  } = useApp();

  const isAdmin = currentUser?.role === 'admin_ceo';
  const canSchedule = isAdmin || currentUser?.role === 'receptionist';

  const defaultBranch = facilities?.[0]?.nameAr || 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة';

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | AppointmentVisitType>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | AppointmentStatus>('all');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create / Edit Form State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    patientName: '',
    phone: '',
    age: '30',
    ageUnit: 'years' as 'years' | 'months' | 'days',
    gender: 'male' as Gender,
    visitType: 'home_visit' as AppointmentVisitType,
    branchName: defaultBranch,
    address: '',
    requestedTests: '',
    medicalSecretary: '',
    phlebotomist: '',
    scheduledDate: '',
    scheduledDay: '',
    scheduledTime: '',
    notes: ''
  });

  // Inline scheduling modal for existing appointment
  const [schedulingItem, setSchedulingItem] = useState<AppointmentRequest | null>(null);
  const [schedDate, setSchedDate] = useState('');
  const [schedDay, setSchedDay] = useState('');
  const [schedTime, setSchedTime] = useState('09:30');
  const [schedNotes, setSchedNotes] = useState('');

  const showToast = (type: 'success' | 'info' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4500);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      patientName: '',
      phone: '',
      age: '30',
      ageUnit: 'years',
      gender: 'male',
      visitType: 'home_visit',
      branchName: defaultBranch,
      address: '',
      requestedTests: '',
      medicalSecretary: currentUser?.nameAr || '',
      phlebotomist: '',
      scheduledDate: '',
      scheduledDay: '',
      scheduledTime: '',
      notes: ''
    });
  };

  const handleOpenNew = () => {
    resetForm();
    setShowForm(true);
  };

  const handleOpenEdit = (apt: AppointmentRequest) => {
    setEditingId(apt.id);
    setForm({
      patientName: apt.patientName,
      phone: apt.phone,
      age: String(apt.age || 30),
      ageUnit: apt.ageUnit || 'years',
      gender: apt.gender || 'male',
      visitType: apt.visitType,
      branchName: apt.branchName || defaultBranch,
      address: apt.address || '',
      requestedTests: apt.requestedTests || '',
      medicalSecretary: apt.medicalSecretary || '',
      phlebotomist: apt.phlebotomist || '',
      scheduledDate: apt.scheduledDate || '',
      scheduledDay: apt.scheduledDay || '',
      scheduledTime: apt.scheduledTime || '',
      notes: apt.notes || ''
    });
    setShowForm(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientName.trim() || !form.phone.trim()) {
      showToast('error', 'يرجى إدخال اسم المريض ورقم الهاتف.');
      return;
    }
    if (form.visitType === 'home_visit' && !form.address.trim()) {
      showToast('error', 'يرجى إدخال عنوان الزيارة المنزلية بالكامل.');
      return;
    }

    const derivedDay = form.scheduledDay.trim() || getArabicWeekdayFromDate(form.scheduledDate);
    const hasSchedule = Boolean(form.scheduledDate && form.scheduledTime);

    const payload = {
      patientName: form.patientName.trim(),
      phone: form.phone.trim(),
      age: Number(form.age) || 30,
      ageUnit: form.ageUnit,
      gender: form.gender,
      visitType: form.visitType,
      branchName: form.branchName.trim() || defaultBranch,
      address: form.address.trim() || undefined,
      requestedTests: form.requestedTests.trim() || 'تحاليل عامة حسب الطلب',
      medicalSecretary: form.medicalSecretary.trim() || undefined,
      phlebotomist: form.phlebotomist.trim() || undefined,
      scheduledDate: form.scheduledDate || undefined,
      scheduledDay: derivedDay || undefined,
      scheduledTime: form.scheduledTime || undefined,
      notes: form.notes.trim() || undefined
    };

    if (editingId) {
      updateAppointment(editingId, {
        ...payload,
        status: hasSchedule ? 'awaiting_confirmation' : 'pending_schedule'
      });
      showToast('success', 'تم تحديث بيانات طلب الموعد بنجاح.');
    } else {
      addAppointment({
        ...payload,
        status: hasSchedule ? 'awaiting_confirmation' : 'pending_schedule'
      });
      showToast(
        'success',
        hasSchedule
          ? 'تم تسجيل طلب الموعد وتحديد الوقت. يمكنك الآن إرسال رسالة الواتساب للمريض بانتظار التأكيد.'
          : 'تم تسجيل طلب الموعد بنجاح. يمكن للإدارة تحديد اليوم والتاريخ والساعة لإرسال رسالة التأكيد.'
      );
    }

    setShowForm(false);
    resetForm();
  };

  const openScheduleDialog = (apt: AppointmentRequest) => {
    setSchedulingItem(apt);
    const dateVal = apt.scheduledDate || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    setSchedDate(dateVal);
    setSchedDay(apt.scheduledDay || getArabicWeekdayFromDate(dateVal));
    setSchedTime(apt.scheduledTime || '09:30');
    setSchedNotes(apt.notes || '');
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingItem || !schedDate || !schedTime) return;
    const finalDay = schedDay.trim() || getArabicWeekdayFromDate(schedDate);
    updateAppointment(schedulingItem.id, {
      scheduledDate: schedDate,
      scheduledDay: finalDay,
      scheduledTime: schedTime,
      notes: schedNotes.trim() || undefined,
      status: 'awaiting_confirmation'
    });
    showToast('success', 'تم تحديد الموعد بنجاح وتجهيز رسالة الواتساب للمريض بانتظار التأكيد.');
    setSchedulingItem(null);
  };

  const buildMessage = (apt: AppointmentRequest) => {
    return formatAppointmentScheduleWhatsAppMessage({
      patientName: apt.patientName,
      appointmentNumber: apt.appointmentNumber,
      visitType: apt.visitType,
      scheduledDay: apt.scheduledDay || getArabicWeekdayFromDate(apt.scheduledDate || '') || 'غير محدد',
      scheduledDate: apt.scheduledDate || 'غير محدد',
      scheduledTime: formatTimeArabic(apt.scheduledTime || '') || apt.scheduledTime || 'غير محدد',
      branchName: apt.branchName || defaultBranch,
      address: apt.address,
      requestedTests: apt.requestedTests,
      labNameAr: labInfo?.labNameAr,
      branchPhone: labInfo?.hotline || labInfo?.whatsapp
    });
  };

  const handleCopyMessage = async (apt: AppointmentRequest) => {
    const msg = buildMessage(apt);
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedId(apt.id);
      setTimeout(() => setCopiedId(null), 2000);
      showToast('info', 'تم نسخ رسالة تأكيد الموعد باللغة العربية.');
    } catch {
      showToast('error', 'تعذر النسخ تلقائياً. يرجى نسخ النص يدوياً.');
    }
  };

  const handleSendWhatsApp = (apt: AppointmentRequest) => {
    if (!apt.scheduledDate || !apt.scheduledTime) {
      showToast('error', 'يرجى تحديد اليوم والتاريخ والساعة أولاً قبل إرسال رسالة التأكيد.');
      return;
    }
    const msg = buildMessage(apt);
    updateAppointment(apt.id, {
      whatsappSentAt: new Date().toISOString(),
      status: apt.status === 'pending_schedule' ? 'awaiting_confirmation' : apt.status
    });
    openWhatsApp(apt.phone, msg);
    showToast('success', 'تم فتح واتساب لإرسال تفاصيل الموعد للمريض بانتظار التأكيد.');
  };

  const handleConfirmActivate = (apt: AppointmentRequest) => {
    const createdReport = confirmAndActivateAppointment(apt.id);
    if (createdReport) {
      showToast('success', `تم تأكيد الموعد وتفعيله كحجز فعلي برقم ${createdReport.reportNumber}.`);
    } else {
      showToast('info', 'تم تحديث حالة الموعد إلى مؤكد.');
    }
  };

  const handleDelete = (apt: AppointmentRequest) => {
    deleteAppointment(apt.id);
    showToast('info', `تم حذف طلب الموعد الخاص بالمريض ${apt.patientName}.`);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((apt) => {
      if (filterType !== 'all' && apt.visitType !== filterType) return false;
      if (filterStatus !== 'all' && apt.status !== filterStatus) return false;
      if (!q) return true;
      return (
        apt.patientName.toLowerCase().includes(q) ||
        apt.phone.includes(q) ||
        apt.appointmentNumber.toLowerCase().includes(q) ||
        (apt.address || '').toLowerCase().includes(q) ||
        (apt.requestedTests || '').toLowerCase().includes(q)
      );
    });
  }, [appointments, search, filterType, filterStatus]);

  const counts = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter((a) => a.status === 'pending_schedule').length,
      awaiting: appointments.filter((a) => a.status === 'awaiting_confirmation').length,
      confirmed: appointments.filter((a) => a.status === 'confirmed').length
    };
  }, [appointments]);

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header Banner */}
      <div className="bg-gradient-to-l from-slate-900 via-rose-950 to-slate-900 text-white rounded-2xl p-6 shadow-lg border border-rose-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/30 flex items-center justify-center">
              <CalendarClock className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight">حجز المواعيد والزيارات المنزلية</h2>
              <p className="text-xs text-rose-100/85 mt-0.5">
                تسجيل طلبات الزيارة المنزلية أو الحضور للفرع الرئيسي، تحديد اليوم والتاريخ والساعة من الإدارة، وإرسال رسالة تأكيد عربية عبر واتساب قبل تفعيل الحجز.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenNew}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>تسجيل طلب موعد جديد</span>
        </button>
      </div>

      {/* Inline Toast Feedback */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : feedback.type === 'error'
              ? 'bg-rose-50 text-rose-900 border-rose-200'
              : 'bg-blue-50 text-blue-900 border-blue-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-[11px] font-bold text-slate-500">إجمالي الطلبات</div>
          <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">{counts.total}</div>
        </div>
        <div className="bg-amber-50/70 rounded-xl border border-amber-200 p-4">
          <div className="text-[11px] font-bold text-amber-800">بانتظار تحديد الإدارة</div>
          <div className="text-2xl font-black text-amber-900 mt-1 tabular-nums">{counts.pending}</div>
        </div>
        <div className="bg-blue-50/70 rounded-xl border border-blue-200 p-4">
          <div className="text-[11px] font-bold text-blue-800">بانتظار تأكيد المريض</div>
          <div className="text-2xl font-black text-blue-900 mt-1 tabular-nums">{counts.awaiting}</div>
        </div>
        <div className="bg-emerald-50/70 rounded-xl border border-emerald-200 p-4">
          <div className="text-[11px] font-bold text-emerald-800">مؤكدة ومُفعّلة كحجز</div>
          <div className="text-2xl font-black text-emerald-900 mt-1 tabular-nums">{counts.confirmed}</div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم المريض، رقم الهاتف، العنوان، أو التحاليل المطلوبة..."
            className="w-full pr-9 pl-3 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
          />
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as any)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
        >
          <option value="all">جميع أنواع الزيارات</option>
          <option value="home_visit">زيارة منزلية</option>
          <option value="branch_visit">حضور للفرع الرئيسي</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as any)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
        >
          <option value="all">جميع الحالات</option>
          <option value="pending_schedule">بانتظار تحديد الموعد</option>
          <option value="awaiting_confirmation">بانتظار تأكيد المريض</option>
          <option value="confirmed">مؤكد ومُفعّل كحجز</option>
          <option value="cancelled">ملغي</option>
        </select>
      </div>

      {/* Appointments Cards List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <CalendarClock className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">لا توجد طلبات مواعيد مطابقة</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            أضف طلب موعد جديد سواء لزيارة منزلية أو حضور للفرع الرئيسي ليتم تحديد اليوم والتاريخ والساعة وإرسال رسالة التأكيد للمريض عبر واتساب.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((apt) => {
            const statusMeta = STATUS_META[apt.status];
            const isScheduled = Boolean(apt.scheduledDate && apt.scheduledTime);
            const previewMsg = isScheduled ? buildMessage(apt) : '';

            return (
              <div
                key={apt.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
              >
                <div className="p-5 space-y-4">
                  {/* Top Row */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {apt.appointmentNumber}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded border ${
                            apt.visitType === 'home_visit'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                          }`}
                        >
                          {apt.visitType === 'home_visit' ? (
                            <>
                              <Home className="w-3 h-3" />
                              <span>زيارة منزلية</span>
                            </>
                          ) : (
                            <>
                              <Building2 className="w-3 h-3" />
                              <span>حضور للفرع الرئيسي</span>
                            </>
                          )}
                        </span>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded border ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </span>
                      </div>

                      <h3 className="text-base font-black text-slate-900">{apt.patientName}</h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 font-mono" dir="ltr">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {apt.phone}
                        </span>
                        <span>
                          السن: <strong>{apt.age}</strong>{' '}
                          {apt.ageUnit === 'years' ? 'سنة' : apt.ageUnit === 'months' ? 'شهر' : 'يوم'} —{' '}
                          {apt.gender === 'male' ? 'ذكر' : 'أنثى'}
                        </span>
                        <span>الفرع: <strong>{apt.branchName}</strong></span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {canSchedule && apt.status !== 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => openScheduleDialog(apt)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                        >
                          <Clock className="w-3.5 h-3.5 text-amber-300" />
                          <span>{isScheduled ? 'تعديل الموعد' : 'تحديد اليوم والتاريخ والساعة'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(apt)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                        title="تعديل بيانات المريض"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(apt)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                        title="حذف الطلب"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 space-y-1">
                      <div className="font-bold text-slate-500 flex items-center gap-1">
                        <FlaskConical className="w-3.5 h-3.5 text-rose-700" />
                        <span>التحاليل المطلوبة</span>
                      </div>
                      <div className="font-bold text-slate-900 leading-relaxed">{apt.requestedTests}</div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 space-y-1">
                      <div className="font-bold text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        <span>{apt.visitType === 'home_visit' ? 'عنوان الزيارة المنزلية' : 'مقر الحضور'}</span>
                      </div>
                      <div className="font-bold text-slate-900 leading-relaxed">
                        {apt.visitType === 'home_visit' ? apt.address || 'غير مسجل' : apt.branchName}
                      </div>
                      {(apt.phlebotomist || apt.medicalSecretary) && (
                        <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-200/70">
                          {apt.phlebotomist && <div>مسؤول السحب: <strong>{apt.phlebotomist}</strong></div>}
                          {apt.medicalSecretary && <div>السكرتارية الطبية: <strong>{apt.medicalSecretary}</strong></div>}
                        </div>
                      )}
                    </div>

                    <div
                      className={`rounded-xl p-3 border space-y-1 ${
                        isScheduled
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-amber-50/70 border-amber-200'
                      }`}
                    >
                      <div className="font-bold text-slate-600 flex items-center gap-1">
                        <CalendarClock className="w-3.5 h-3.5" />
                        <span>الموعد المحدد من الإدارة</span>
                      </div>
                      {isScheduled ? (
                        <div className="space-y-0.5 text-slate-900 font-black">
                          <div>اليوم: {apt.scheduledDay || getArabicWeekdayFromDate(apt.scheduledDate || '')}</div>
                          <div className="font-mono" dir="ltr">{apt.scheduledDate}</div>
                          <div>الساعة: {formatTimeArabic(apt.scheduledTime || '')}</div>
                        </div>
                      ) : (
                        <div className="text-amber-800 font-bold">
                          لم يتم تحديد اليوم والتاريخ والساعة بعد.
                        </div>
                      )}
                      {apt.notes && (
                        <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-200/60">
                          ملاحظة: {apt.notes}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Simplified Arabic WhatsApp Preview & Activation */}
                  {isScheduled && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-black text-emerald-950">
                          <MessageCircle className="w-4 h-4 text-emerald-700" />
                          <span>رسالة واتساب مبسطة للمريض (بانتظار التأكيد لتفعيل الحجز):</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(apt)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{copiedId === apt.id ? 'تم النسخ ✓' : 'نسخ الرسالة'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendWhatsApp(apt)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>إرسال واتساب للمريض</span>
                          </button>
                        </div>
                      </div>

                      <pre className="whitespace-pre-wrap text-xs leading-relaxed text-slate-800 bg-white border border-emerald-200/80 rounded-lg p-3 font-sans">
                        {previewMsg}
                      </pre>
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-3">
                      {apt.whatsappSentAt && (
                        <span>آخر إرسال واتساب: {new Date(apt.whatsappSentAt).toLocaleString('ar-EG')}</span>
                      )}
                      {apt.confirmedAt && (
                        <span className="text-emerald-700 font-bold">
                          تم التأكيد وتفعيل الحجز في: {new Date(apt.confirmedAt).toLocaleString('ar-EG')}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {apt.status !== 'confirmed' && apt.status !== 'cancelled' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateAppointment(apt.id, { status: 'cancelled' })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5 text-slate-500" />
                            <span>إلغاء الطلب</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConfirmActivate(apt)}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-900 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer"
                          >
                            <UserCheck className="w-3.5 h-3.5 text-amber-300" />
                            <span>تأكيد المريض وتفعيل الحجز الآن</span>
                          </button>
                        </>
                      )}

                      {apt.status === 'confirmed' && apt.linkedReportId && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedReportId(apt.linkedReportId!);
                            setActiveTab('diagnostic_editor');
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>فتح ملف الحجز والتقرير</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Create / Edit Appointment Request */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-4 my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">
                {editingId ? 'تعديل بيانات طلب الموعد' : 'تسجيل طلب حجز موعد جديد'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4 text-xs">
              {/* Visit Type */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, visitType: 'home_visit' })}
                  className={`p-3 rounded-xl border-2 font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                    form.visitType === 'home_visit'
                      ? 'border-rose-700 bg-rose-50 text-rose-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span>زيارة منزلية</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, visitType: 'branch_visit' })}
                  className={`p-3 rounded-xl border-2 font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                    form.visitType === 'branch_visit'
                      ? 'border-indigo-700 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>حضور للفرع الرئيسي</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">اسم المريض بالكامل *</label>
                  <input
                    type="text"
                    required
                    value={form.patientName}
                    onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                    placeholder="الاسم الثلاثي أو الرباعي للمريض"
                    className="w-full p-2.5 rounded-lg border border-slate-300 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">رقم الهاتف / واتساب *</label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="01xxxxxxxxx"
                    className="w-full p-2.5 rounded-lg border border-slate-300 font-mono font-bold text-right"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">السن</label>
                    <input
                      type="number"
                      min={0}
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">الوحدة</label>
                    <select
                      value={form.ageUnit}
                      onChange={(e) => setForm({ ...form, ageUnit: e.target.value as any })}
                      className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="years">سنة</option>
                      <option value="months">شهر</option>
                      <option value="days">يوم</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">النوع</label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
                      className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="male">ذكر</option>
                      <option value="female">أنثى</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الفرع</label>
                  <select
                    value={form.branchName}
                    onChange={(e) => setForm({ ...form, branchName: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-300 bg-white font-bold"
                  >
                    {(facilities || []).map((f) => (
                      <option key={f.id} value={f.nameAr}>{f.nameAr}</option>
                    ))}
                    {!(facilities || []).length && (
                      <option value={defaultBranch}>{defaultBranch}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {form.visitType === 'home_visit' ? 'العنوان بالتفصيل *' : 'العنوان (اختياري)'}
                  </label>
                  <input
                    type="text"
                    required={form.visitType === 'home_visit'}
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="المنطقة، الشارع، رقم العمارة والدور"
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">التحاليل أو الباقة المطلوبة</label>
                  <textarea
                    rows={2}
                    value={form.requestedTests}
                    onChange={(e) => setForm({ ...form, requestedTests: e.target.value })}
                    placeholder="مثال: صورة دم كاملة، سكر صائم، سكر تراكمي، وظائف كبد وكلى..."
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">السكرتارية الطبية / الاستقبال</label>
                  <input
                    type="text"
                    value={form.medicalSecretary}
                    onChange={(e) => setForm({ ...form, medicalSecretary: e.target.value })}
                    placeholder="اسم مسؤول الاستقبال"
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">مسؤول السحب (إن وُجد)</label>
                  <input
                    type="text"
                    value={form.phlebotomist}
                    onChange={(e) => setForm({ ...form, phlebotomist: e.target.value })}
                    placeholder="اسم مسؤول السحب"
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                  />
                </div>

                {/* Admin Scheduling Fields */}
                <div className="sm:col-span-2 border-t border-slate-100 pt-3">
                  <div className="font-black text-rose-900 mb-2">تحديد الموعد من الإدارة (اليوم والتاريخ والساعة)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">التاريخ</label>
                      <input
                        type="date"
                        value={form.scheduledDate}
                        onChange={(e) => {
                          const d = e.target.value;
                          setForm({
                            ...form,
                            scheduledDate: d,
                            scheduledDay: getArabicWeekdayFromDate(d)
                          });
                        }}
                        className="w-full p-2.5 rounded-lg border border-slate-300 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">اليوم</label>
                      <input
                        type="text"
                        value={form.scheduledDay}
                        onChange={(e) => setForm({ ...form, scheduledDay: e.target.value })}
                        placeholder="يُحدّد تلقائياً من التاريخ"
                        className="w-full p-2.5 rounded-lg border border-slate-300 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">الساعة</label>
                      <input
                        type="time"
                        value={form.scheduledTime}
                        onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
                        className="w-full p-2.5 rounded-lg border border-slate-300 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">ملاحظات أو تعليمات الصيام</label>
                  <input
                    type="text"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="اختياري..."
                    className="w-full p-2.5 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-rose-900 hover:bg-rose-800 text-white font-bold cursor-pointer"
                >
                  {editingId ? 'حفظ التعديلات' : 'حفظ طلب الموعد'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Quick Admin Schedule */}
      {schedulingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-900">تحديد موعد المريض من الإدارة</h3>
                <p className="text-xs text-slate-500 mt-0.5">{schedulingItem.patientName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSchedulingItem(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">التاريخ *</label>
                <input
                  type="date"
                  required
                  value={schedDate}
                  onChange={(e) => {
                    const d = e.target.value;
                    setSchedDate(d);
                    setSchedDay(getArabicWeekdayFromDate(d));
                  }}
                  className="w-full p-2.5 rounded-lg border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">اليوم *</label>
                <input
                  type="text"
                  required
                  value={schedDay}
                  onChange={(e) => setSchedDay(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-300 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">الساعة *</label>
                <input
                  type="time"
                  required
                  value={schedTime}
                  onChange={(e) => setSchedTime(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ملاحظات للمريض (اختياري)</label>
                <input
                  type="text"
                  value={schedNotes}
                  onChange={(e) => setSchedNotes(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSchedulingItem(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer"
                >
                  اعتماد الموعد وتجهيز رسالة واتساب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
