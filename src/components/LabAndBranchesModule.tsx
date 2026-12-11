import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { LabFacility, LabInfo } from '../types';
import { RTLogo } from './RTLogo';
import {
  SPECIALTY_PRESETS,
  computeBranchFinancialSummaries,
  getBranchDisplaySpecialties
} from '../utils/branchAccounting';
import {
  Building2,
  MapPin,
  Phone,
  Clock,
  Plus,
  Edit3,
  Trash2,
  Check,
  X,
  Upload,
  Image as ImageIcon,
  Stethoscope,
  Wallet,
  TrendingUp,
  UserCheck,
  AlertTriangle,
  Star,
  CheckCircle2,
  RefreshCw,
  Tag
} from 'lucide-react';

export const LabAndBranchesModule: React.FC = () => {
  const {
    labInfo,
    updateLabInfo,
    facilities,
    addFacility,
    updateFacility,
    deleteFacility,
    reports,
    incomeRecords,
    expenses,
    staffSignatures,
    setIsLabInfoModalOpen,
    currentUser
  } = useApp();

  const [subTab, setSubTab] = useState<'branches' | 'branding'>('branches');
  const [formData, setFormData] = useState<LabInfo>({ ...labInfo });
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Branch Modal State
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<LabFacility | null>(null);
  const [branchToDelete, setBranchToDelete] = useState<LabFacility | null>(null);
  const [branchForm, setBranchForm] = useState<Partial<LabFacility>>({
    nameAr: '',
    nameEn: '',
    branchCode: '',
    address: '',
    city: 'القاهرة الكبرى',
    phones: [''],
    whatsapp: '',
    managerName: '',
    operatingHours: 'يومياً من 8:00 صباحاً حتى 11:00 مساءً',
    specialties: [],
    availableServices: [],
    isMainBranch: false,
    isActive: true
  });
  const [customSpecialtyInput, setCustomSpecialtyInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setFormData({ ...labInfo });
  }, [labInfo]);

  const branchSummaries = useMemo(
    () => computeBranchFinancialSummaries(facilities, reports, incomeRecords, expenses),
    [facilities, reports, incomeRecords, expenses]
  );

  const isAdmin = currentUser.role === 'admin_ceo' || currentUser.role === 'accountant';

  const notify = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(prev => (prev === msg ? null : prev)), 4000);
  };

  const handleOpenAddBranch = () => {
    setEditingBranch(null);
    setFormError(null);
    setCustomSpecialtyInput('');
    setBranchForm({
      nameAr: '',
      nameEn: '',
      branchCode: `BR-${String(facilities.length + 1).padStart(2, '0')}`,
      address: '',
      city: 'القاهرة الكبرى',
      phones: [labInfo.hotline || ''],
      whatsapp: labInfo.whatsapp || '',
      managerName: '',
      operatingHours: 'يومياً من 8:00 صباحاً حتى 11:00 مساءً',
      specialties: ['تحاليل الدم والمناعة', 'الكيمياء الحيوية الإكلينيكية'],
      availableServices: [],
      isMainBranch: facilities.length === 0,
      isActive: true
    });
    setBranchModalOpen(true);
  };

  const handleOpenEditBranch = (branch: LabFacility) => {
    setEditingBranch(branch);
    setFormError(null);
    setCustomSpecialtyInput('');
    setBranchForm({
      ...branch,
      phones: branch.phones?.length ? [...branch.phones] : [''],
      specialties: getBranchDisplaySpecialties(branch)
    });
    setBranchModalOpen(true);
  };

  const toggleSpecialty = (spec: string) => {
    setBranchForm(prev => {
      const current = prev.specialties || [];
      const exists = current.includes(spec);
      return {
        ...prev,
        specialties: exists ? current.filter(s => s !== spec) : [...current, spec]
      };
    });
  };

  const handleAddCustomSpecialty = () => {
    const val = customSpecialtyInput.trim();
    if (!val) return;
    setBranchForm(prev => {
      const current = prev.specialties || [];
      if (current.includes(val)) return prev;
      return { ...prev, specialties: [...current, val] };
    });
    setCustomSpecialtyInput('');
  };

  const handleSaveBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchForm.nameAr?.trim()) {
      setFormError('يرجى إدخال اسم الفرع باللغة العربية.');
      return;
    }
    if (!branchForm.address?.trim()) {
      setFormError('يرجى إدخال عنوان الفرع.');
      return;
    }

    const cleanPhones = (branchForm.phones || []).map(p => p.trim()).filter(Boolean);
    const specs = (branchForm.specialties || []).map(s => s.trim()).filter(Boolean);

    if (editingBranch) {
      updateFacility(editingBranch.id, {
        nameAr: branchForm.nameAr.trim(),
        nameEn: branchForm.nameEn?.trim() || branchForm.nameAr.trim(),
        branchCode: branchForm.branchCode?.trim() || editingBranch.branchCode,
        address: branchForm.address.trim(),
        city: branchForm.city?.trim() || 'القاهرة الكبرى',
        phones: cleanPhones,
        whatsapp: branchForm.whatsapp?.trim() || '',
        managerName: branchForm.managerName?.trim() || '',
        operatingHours: branchForm.operatingHours?.trim() || '9 ص - 11 م',
        specialties: specs,
        availableServices: specs,
        isMainBranch: Boolean(branchForm.isMainBranch),
        isActive: branchForm.isActive ?? true
      });
      notify(`تم تحديث بيانات فرع "${branchForm.nameAr.trim()}" بنجاح.`);
    } else {
      const newFacility: LabFacility = {
        id: `branch-${Date.now()}`,
        nameAr: branchForm.nameAr.trim(),
        nameEn: branchForm.nameEn?.trim() || `Branch ${facilities.length + 1}`,
        branchCode: branchForm.branchCode?.trim() || `BR-${String(facilities.length + 1).padStart(2, '0')}`,
        address: branchForm.address.trim(),
        city: branchForm.city?.trim() || 'القاهرة الكبرى',
        phones: cleanPhones,
        whatsapp: branchForm.whatsapp?.trim() || labInfo.whatsapp || '',
        managerName: branchForm.managerName?.trim() || 'إدارة الفرع',
        operatingHours: branchForm.operatingHours?.trim() || 'يومياً 8 ص - 11 م',
        specialties: specs,
        availableServices: specs,
        isMainBranch: Boolean(branchForm.isMainBranch),
        isActive: branchForm.isActive ?? true,
        updatedAt: new Date().toISOString()
      };
      addFacility(newFacility);
      notify(`تم إضافة فرع "${newFacility.nameAr}" وتفعيله للحجز والحسابات.`);
    }
    setBranchModalOpen(false);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const updated = { ...formData, logoDataUrl: reader.result as string };
        setFormData(updated);
        updateLabInfo(updated);
        notify('تم تحديث الشعار الرسمي وتطبيقه على كافة التقارير والفواتير وكروت الولاء.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveLabBranding = (e: React.FormEvent) => {
    e.preventDefault();
    updateLabInfo(formData);
    notify('تم حفظ بيانات هوية المعمل وأرقام التواصل والاعتماد الطبي.');
  };

  return (
    <div className="space-y-6 pb-8">
      {saveToast && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveToast}</span>
          </div>
          <button onClick={() => setSaveToast(null)} className="text-emerald-700 hover:text-emerald-950 font-black cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Top Executive Header */}
      <div className="bg-gradient-to-br from-slate-900 via-[#172554] to-[#4c0519] text-white rounded-3xl p-6 shadow-xl border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <RTLogo size="lg" variant="badge" showSlogan={false} />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-amber-300 font-bold">
                RT Diagnostic Network · إدارة الهوية والفروع
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight mt-0.5">
                بيانات المعمل، الفروع المتعددة، والتخصصات
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                إدارة فروع معامل RT وتخصصات كل فرع مع فصل الحسابات والإيرادات والمصروفات لكل فرع على حدة
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-white/10 p-1 rounded-xl border border-white/15 flex items-center gap-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setSubTab('branches')}
                className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  subTab === 'branches' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>الفروع والحسابات ({facilities.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setSubTab('branding')}
                className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  subTab === 'branding' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>بيانات المعمل والشعار</span>
              </button>
            </div>

            {subTab === 'branches' && isAdmin && (
              <button
                type="button"
                onClick={handleOpenAddBranch}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة فرع جديد</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* TAB 1: BRANCHES & SPECIALTIES & PER-BRANCH ACCOUNTS */}
      {subTab === 'branches' && (
        <div className="space-y-6">
          {/* Branches Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {facilities.map(branch => {
              const summary = branchSummaries.find(s => s.branchId === branch.id);
              const specs = getBranchDisplaySpecialties(branch);

              return (
                <div
                  key={branch.id}
                  className={`bg-white rounded-2xl border shadow-sm overflow-hidden flex flex-col justify-between transition-all ${
                    branch.isMainBranch
                      ? 'border-rose-300 ring-1 ring-rose-100'
                      : branch.isActive
                      ? 'border-slate-200 hover:border-blue-300'
                      : 'border-slate-200 opacity-70 bg-slate-50'
                  }`}
                >
                  <div>
                    {/* Card Header */}
                    <div className={`px-5 py-4 border-b flex items-start justify-between gap-2 ${
                      branch.isMainBranch ? 'bg-rose-50/70 border-rose-100' : 'bg-slate-50/70 border-slate-100'
                    }`}>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] font-black px-2 py-0.5 rounded bg-slate-900 text-white">
                            {branch.branchCode}
                          </span>
                          {branch.isMainBranch && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-rose-700 text-white">
                              <Star className="w-3 h-3" />
                              الفرع الرئيسي
                            </span>
                          )}
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            branch.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                          }`}>
                            {branch.isActive ? 'مفعّل' : 'موقوف'}
                          </span>
                        </div>
                        <h3 className="font-black text-base text-slate-900 mt-1.5">{branch.nameAr}</h3>
                        <div className="text-[11px] font-medium text-slate-500 font-mono">{branch.nameEn}</div>
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenEditBranch(branch)}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
                            title="تعديل بيانات وتخصصات الفرع"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {!branch.isMainBranch && facilities.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setBranchToDelete(branch)}
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="حذف الفرع"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Details & Specialties */}
                    <div className="p-5 space-y-3 text-xs">
                      <div className="flex items-start gap-2 text-slate-700">
                        <MapPin className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                        <span>{branch.address} <span className="text-slate-400">({branch.city})</span></span>
                      </div>

                      <div className="flex items-center gap-2 text-slate-700">
                        <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span className="font-mono font-bold">
                          {(branch.phones || []).filter(Boolean).join(' · ') || '—'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-slate-600">
                        <Clock className="w-4 h-4 text-blue-700 shrink-0" />
                        <span>{branch.operatingHours}</span>
                      </div>

                      <div className="flex items-center gap-2 text-slate-600">
                        <UserCheck className="w-4 h-4 text-slate-500 shrink-0" />
                        <span>مدير الفرع: <strong className="text-slate-900">{branch.managerName || '—'}</strong></span>
                      </div>

                      {/* Branch Specialties */}
                      <div className="pt-2 border-t border-slate-100">
                        <div className="text-[11px] font-black text-slate-800 flex items-center gap-1.5 mb-2">
                          <Stethoscope className="w-3.5 h-3.5 text-rose-700" />
                          <span>تخصصات وخدمات الفرع ({specs.length}):</span>
                        </div>
                        {specs.length === 0 ? (
                          <div className="text-[11px] text-slate-400 italic">لم يتم تحديد تخصصات للفرع</div>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {specs.map((spec, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 text-[10.5px] font-bold"
                              >
                                {spec}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Per-Branch Quick Accounting Strip */}
                  {summary && (
                    <div className="bg-slate-900 text-white px-5 py-3.5 grid grid-cols-3 gap-2 text-center text-[11px] tabular-nums">
                      <div>
                        <span className="text-slate-400 block text-[10px]">الحالات</span>
                        <strong className="font-mono text-sm font-black text-white">{summary.casesCount}</strong>
                      </div>
                      <div className="border-x border-slate-700/80">
                        <span className="text-slate-400 block text-[10px]">المحصل</span>
                        <strong className="font-mono text-sm font-black text-emerald-400">
                          {summary.totalCollected.toLocaleString('en-US')}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">الصافي</span>
                        <strong className={`font-mono text-sm font-black ${summary.netProfit >= 0 ? 'text-amber-300' : 'text-rose-400'}`}>
                          {summary.netProfit.toLocaleString('en-US')}
                        </strong>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Dedicated Per-Branch Accounting Comparison Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-400" />
                <div>
                  <h2 className="text-sm font-black">ملخص الحسابات المالية والتشغيلية لكل فرع على حدة</h2>
                  <p className="text-[11px] text-slate-300">إيرادات، تحصيلات، مديونيات، مصروفات وصافي ربح كل فرع بشكل مستقل</p>
                </div>
              </div>
              <span className="text-[11px] font-mono bg-white/10 px-3 py-1 rounded-lg">
                {branchSummaries.length} فروع مسجلة
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs tabular-nums">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                  <tr>
                    <th className="py-3 px-4">الفرع</th>
                    <th className="py-3 px-3">التخصصات</th>
                    <th className="py-3 px-3">عدد الحالات</th>
                    <th className="py-3 px-3">إجمالي الفواتير</th>
                    <th className="py-3 px-3">المحصل فعلياً</th>
                    <th className="py-3 px-3">المتبقي / الآجل</th>
                    <th className="py-3 px-3">المصروفات</th>
                    <th className="py-3 px-4">صافي دخل الفرع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {branchSummaries.map(b => (
                    <tr key={b.branchId} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-black text-slate-900">{b.branchNameAr}</div>
                        <div className="text-[10px] font-mono text-slate-500">{b.branchCode} · {b.city}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-600 max-w-[200px]">
                        <span className="truncate block" title={b.specialties.join('، ')}>
                          {b.specialties.slice(0, 2).join(' · ') || 'تحاليل عامة'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">
                        {b.casesCount}
                        <span className="text-[10px] text-slate-400 font-sans block">معتمد: {b.verifiedCount}</span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-800">{b.totalBilled.toLocaleString('en-US')} ج.م</td>
                      <td className="py-3 px-3 font-mono font-black text-emerald-700">{b.totalCollected.toLocaleString('en-US')} ج.م</td>
                      <td className="py-3 px-3 font-mono font-bold text-amber-700">{b.totalRemaining.toLocaleString('en-US')} ج.م</td>
                      <td className="py-3 px-3 font-mono font-bold text-rose-700">{b.totalExpenses.toLocaleString('en-US')} ج.م</td>
                      <td className="py-3 px-4 font-mono font-black text-sm">
                        <span className={b.netProfit >= 0 ? 'text-blue-900' : 'text-rose-700'}>
                          {b.netProfit.toLocaleString('en-US')} ج.م
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LAB BRANDING, LOGO UPLOAD & CONTACTS */}
      {subTab === 'branding' && (
        <form onSubmit={handleSaveLabBranding} className="space-y-6">
          {/* Logo Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-2xl bg-slate-900 border border-slate-700">
                  {formData.logoDataUrl ? (
                    <img
                      src={formData.logoDataUrl}
                      alt="RT Logo"
                      className="w-16 h-16 object-contain rounded-xl bg-white p-1"
                    />
                  ) : (
                    <RTLogo size="lg" variant="badge" showSlogan={false} />
                  )}
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">الشعار الرسمي لمنظومة معامل RT</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    يظهر تلقائياً في رأس البرنامج، تقارير النتائج (A4 / PDF / PPTX)، الفواتير، ورق العمل (Patient Sheet)، وكروت الولاء.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold cursor-pointer transition-colors shadow-sm">
                  <Upload className="w-4 h-4" />
                  <span>رفع صورة شعار مخصص</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                {formData.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      const updated = { ...formData, logoDataUrl: '' };
                      setFormData(updated);
                      updateLabInfo(updated);
                      notify('تمت استعادة شعار RT Labs — Yacoub الرسمي الافتراضي.');
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>استعادة شعار RT الرسمي</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* General Info Form */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-rose-800" />
                <span>البيانات الأساسية وأرقام التواصل الرسمية</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsLabInfoModalOpen(true)}
                className="text-xs font-bold text-indigo-700 hover:text-indigo-900 underline cursor-pointer"
              >
                فتح نافذة تعديل التوقيعات الطبية
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم المعمل (عربي)</label>
                <input
                  type="text"
                  value={formData.labNameAr}
                  onChange={e => setFormData({ ...formData, labNameAr: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-900"
                />
              </div>
              <div dir="ltr">
                <label className="block font-bold text-slate-700 mb-1 text-left">Laboratory Name (English)</label>
                <input
                  type="text"
                  value={formData.labNameEn}
                  onChange={e => setFormData({ ...formData, labNameEn: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 text-left"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">الإشراف الطبي (عربي)</label>
                <input
                  type="text"
                  value={formData.supervisionAr}
                  onChange={e => setFormData({ ...formData, supervisionAr: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <div dir="ltr">
                <label className="block font-bold text-slate-700 mb-1 text-left">Medical Supervision (English)</label>
                <input
                  type="text"
                  value={formData.supervisionEn}
                  onChange={e => setFormData({ ...formData, supervisionEn: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-left"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">الشعار اللفظي (Slogan)</label>
                <input
                  type="text"
                  value={formData.sloganAr}
                  onChange={e => setFormData({ ...formData, sloganAr: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">شهادة الجودة والاعتماد</label>
                <input
                  type="text"
                  value={formData.accreditation}
                  onChange={e => setFormData({ ...formData, accreditation: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">العنوان الرئيسي</label>
                <input
                  type="text"
                  value={formData.mainAddress}
                  onChange={e => setFormData({ ...formData, mainAddress: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">الخط الساخن / الموبايل 1</label>
                <input
                  type="text"
                  value={formData.hotline}
                  onChange={e => setFormData({ ...formData, hotline: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">هاتف إضافي / الموبايل 2</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">رقم الواتساب الرسمي</label>
                <input
                  type="text"
                  value={formData.whatsapp}
                  onChange={e => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">إنستاباي (InstaPay)</label>
                  <input
                    type="text"
                    value={formData.instapay}
                    onChange={e => setFormData({ ...formData, instapay: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">فودافون كاش</label>
                  <input
                    type="text"
                    value={formData.vodafoneCash}
                    onChange={e => setFormData({ ...formData, vodafoneCash: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <div className="text-slate-500">
                الإمضاءات النشطة: <strong className="text-slate-800">{staffSignatures.pathologist}</strong> ·{' '}
                <span>{staffSignatures.labChemist}</span>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-rose-900 hover:bg-rose-950 text-white font-bold shadow-md cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>حفظ وتطبيق التعديلات</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ADD / EDIT BRANCH MODAL */}
      {branchModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden my-auto">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-amber-400" />
                <h3 className="font-black text-sm">
                  {editingBranch ? `تعديل بيانات وتخصصات: ${editingBranch.nameAr}` : 'إضافة فرع جديد لمنظومة معامل RT'}
                </h3>
              </div>
              <button type="button" onClick={() => setBranchModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBranch} className="p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">اسم الفرع (عربي) *</label>
                  <input
                    type="text"
                    required
                    value={branchForm.nameAr || ''}
                    onChange={e => setBranchForm(prev => ({ ...prev, nameAr: e.target.value }))}
                    placeholder="مثال: فرع مدينة نصر الطبي"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </div>
                <div dir="ltr">
                  <label className="block font-bold text-slate-700 mb-1 text-left">Branch Name (English)</label>
                  <input
                    type="text"
                    value={branchForm.nameEn || ''}
                    onChange={e => setBranchForm(prev => ({ ...prev, nameEn: e.target.value }))}
                    placeholder="Nasr City Medical Branch"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-left"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">كود الفرع</label>
                  <input
                    type="text"
                    value={branchForm.branchCode || ''}
                    onChange={e => setBranchForm(prev => ({ ...prev, branchCode: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">المدينة / المنطقة</label>
                  <input
                    type="text"
                    value={branchForm.city || ''}
                    onChange={e => setBranchForm(prev => ({ ...prev, city: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">العنوان التفصيلي *</label>
                  <input
                    type="text"
                    required
                    value={branchForm.address || ''}
                    onChange={e => setBranchForm(prev => ({ ...prev, address: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">أرقام الهاتف (مفصولة بفاصلة)</label>
                  <input
                    type="text"
                    value={(branchForm.phones || []).join(', ')}
                    onChange={e =>
                      setBranchForm(prev => ({
                        ...prev,
                        phones: e.target.value.split(/[,،/]+/).map(s => s.trim())
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">رقم واتساب الفرع</label>
                  <input
                    type="text"
                    value={branchForm.whatsapp || ''}
                    onChange={e => setBranchForm(prev => ({ ...prev, whatsapp: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">مدير الفرع / المشرف الطبي</label>
                  <input
                    type="text"
                    value={branchForm.managerName || ''}
                    onChange={e => setBranchForm(prev => ({ ...prev, managerName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">مواعيد العمل</label>
                  <input
                    type="text"
                    value={branchForm.operatingHours || ''}
                    onChange={e => setBranchForm(prev => ({ ...prev, operatingHours: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              {/* Branch Specialties Multi-Select + Custom Input */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-black text-slate-900 flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-rose-700" />
                    <span>تخصصات الفرع ({(branchForm.specialties || []).length} محدد)</span>
                  </div>
                  <span className="text-[10.5px] text-slate-500">تظهر التخصصات عند حجز المريض للفرع</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {SPECIALTY_PRESETS.map(spec => {
                    const selected = (branchForm.specialties || []).includes(spec);
                    return (
                      <button
                        key={spec}
                        type="button"
                        onClick={() => toggleSpecialty(spec)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          selected
                            ? 'bg-rose-900 text-white border-rose-900 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {selected ? '✓ ' : '+ '}
                        {spec}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Specialty Chips */}
                {(branchForm.specialties || []).filter(s => !SPECIALTY_PRESETS.includes(s)).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(branchForm.specialties || [])
                      .filter(s => !SPECIALTY_PRESETS.includes(s))
                      .map(spec => (
                        <button
                          key={spec}
                          type="button"
                          onClick={() => toggleSpecialty(spec)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-800 text-white border border-indigo-900 cursor-pointer"
                        >
                          ✓ {spec} ×
                        </button>
                      ))}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={customSpecialtyInput}
                    onChange={e => setCustomSpecialtyInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomSpecialty();
                      }
                    }}
                    placeholder="أضف تخصصاً مخصصاً للفرع..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSpecialty}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold cursor-pointer"
                  >
                    إضافة
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(branchForm.isMainBranch)}
                    onChange={e => setBranchForm(prev => ({ ...prev, isMainBranch: e.target.checked }))}
                    className="w-4 h-4 accent-rose-800"
                  />
                  <span>اعتماد كـ فرع رئيسي</span>
                </label>

                <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={branchForm.isActive ?? true}
                    onChange={e => setBranchForm(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="w-4 h-4 accent-emerald-700"
                  />
                  <span>الفرع نشط ومتاح لحجز المرضى</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setBranchModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-rose-900 hover:bg-rose-950 text-white font-bold shadow-md cursor-pointer"
                >
                  {editingBranch ? 'حفظ التعديلات' : 'إضافة الفرع الآن'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE BRANCH CONFIRM MODAL */}
      {branchToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center gap-2 text-rose-900 font-black text-sm">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>حذف فرع "{branchToDelete.nameAr}"</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              هل تريد حذف هذا الفرع من قائمة الفروع؟ لن تُحذف الفواتير أو التقارير التاريخية، ولكن سيختفي الفرع من خيارات الحجز الجديدة.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setBranchToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                تراجع
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteFacility(branchToDelete.id);
                  notify(`تم حذف فرع "${branchToDelete.nameAr}".`);
                  setBranchToDelete(null);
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
