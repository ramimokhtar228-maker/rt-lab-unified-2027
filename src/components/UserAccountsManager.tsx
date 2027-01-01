import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserProfile, UserRole } from '../types';
import {
  ShieldCheck,
  UserPlus,
  KeyRound,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  Save,
  Users
} from 'lucide-react';

const ROLE_OPTIONS: Array<{ value: UserRole; labelAr: string; labelEn: string; defaultTitleAr: string; defaultTitleEn: string }> = [
  { value: 'admin_ceo', labelAr: 'الإدارة العليا (صلاحيات كاملة)', labelEn: 'Admin / CEO', defaultTitleAr: 'الإدارة العليا والمدير الطبي (صلاحيات كاملة)', defaultTitleEn: 'CEO & Medical Laboratory Director' },
  { value: 'receptionist', labelAr: 'الاستقبال والسكرتارية الطبية', labelEn: 'Receptionist', defaultTitleAr: 'حجوزات، نتائج، حضور وانصراف، لاب تو لاب، مصروفات', defaultTitleEn: 'Reception, Bookings, Results, Attendance & Expenses' },
  { value: 'chemist', labelAr: 'كيميائي المعمل', labelEn: 'Lab Chemist', defaultTitleAr: 'حجوزات، نتائج، حضور وانصراف، لاب تو لاب، مصروفات', defaultTitleEn: 'Chemist, Results, Bookings, Attendance & Expenses' },
  { value: 'accountant', labelAr: 'المحاسب المالي والخزينة', labelEn: 'Accountant', defaultTitleAr: 'المحاسب المالي ومدير الخزينة', defaultTitleEn: 'Chief Accountant & Treasury' },
  { value: 'lab_tech', labelAr: 'فني مختبر وتحاليل', labelEn: 'Lab Technician', defaultTitleAr: 'فني مختبر وتشغيل عينات', defaultTitleEn: 'Laboratory Technician' },
  { value: 'hr_officer', labelAr: 'مسؤول شؤون العاملين (HR)', labelEn: 'HR Officer', defaultTitleAr: 'إدارة الموارد البشرية والحضور', defaultTitleEn: 'HR & Attendance Officer' },
];

const AVATAR_COLORS = [
  'bg-rose-900',
  'bg-teal-800',
  'bg-indigo-800',
  'bg-blue-900',
  'bg-emerald-800',
  'bg-amber-700',
  'bg-purple-800',
  'bg-slate-800',
];

export const UserAccountsManager: React.FC = () => {
  const { users, currentUser, addUser, updateUser, deleteUser } = useApp();
  const isAdmin = currentUser?.role === 'admin_ceo';

  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [formState, setFormState] = useState<{
    nameAr: string;
    nameEn: string;
    username: string;
    role: UserRole;
    pin: string;
    titleAr: string;
    titleEn: string;
    avatarColor: string;
  }>({
    nameAr: '',
    nameEn: '',
    username: '',
    role: 'receptionist',
    pin: '',
    titleAr: ROLE_OPTIONS[1].defaultTitleAr,
    titleEn: ROLE_OPTIONS[1].defaultTitleEn,
    avatarColor: 'bg-teal-800',
  });

  const showToast = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback(prev => (prev?.message === message ? null : prev));
    }, 4000);
  };

  if (!isAdmin) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-center gap-3 text-xs text-amber-900">
        <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
        <div>
          <strong className="block font-black">إدارة الحسابات والأرقام السرية — صلاحية الإدارة العليا فقط</strong>
          <span>يرجى تسجيل الدخول بحساب الإدارة العليا (CEO / Admin) لإضافة أو حذف الحسابات أو تعديل الأرقام السرية (PIN).</span>
        </div>
      </div>
    );
  }

  const openCreateForm = () => {
    setEditingUserId(null);
    setFormState({
      nameAr: '',
      nameEn: '',
      username: '',
      role: 'receptionist',
      pin: '',
      titleAr: ROLE_OPTIONS[1].defaultTitleAr,
      titleEn: ROLE_OPTIONS[1].defaultTitleEn,
      avatarColor: 'bg-teal-800',
    });
    setIsCreating(true);
  };

  const openEditForm = (u: UserProfile) => {
    setIsCreating(false);
    setEditingUserId(u.id);
    setFormState({
      nameAr: u.nameAr,
      nameEn: u.nameEn,
      username: u.username,
      role: u.role,
      pin: u.pin,
      titleAr: u.titleAr,
      titleEn: u.titleEn,
      avatarColor: u.avatarColor || 'bg-slate-800',
    });
  };

  const closeForm = () => {
    setIsCreating(false);
    setEditingUserId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNameAr = formState.nameAr.trim();
    const cleanUsername = formState.username.trim().toLowerCase().replace(/\s+/g, '_');
    const cleanPin = formState.pin.trim();

    if (!cleanNameAr) {
      showToast('error', 'يرجى كتابة الاسم الظاهر للحساب.');
      return;
    }
    if (!cleanUsername || cleanUsername.length < 2) {
      showToast('error', 'يرجى كتابة اسم مستخدم صالح (حرفان على الأقل بدون مسافات).');
      return;
    }
    if (!cleanPin || cleanPin.length < 4 || cleanPin.length > 8) {
      showToast('error', 'الرقم السري (PIN) يجب أن يتكون من 4 إلى 8 أرقام أو حروف.');
      return;
    }

    if (isCreating) {
      const res = addUser({
        nameAr: cleanNameAr,
        nameEn: formState.nameEn.trim() || cleanNameAr,
        username: cleanUsername,
        role: formState.role,
        pin: cleanPin,
        titleAr: formState.titleAr.trim() || (ROLE_OPTIONS.find(r => r.value === formState.role)?.defaultTitleAr || ''),
        titleEn: formState.titleEn.trim() || (ROLE_OPTIONS.find(r => r.value === formState.role)?.defaultTitleEn || ''),
        avatarColor: formState.avatarColor,
      });
      if (!res.success) {
        showToast('error', res.error || 'تعذر إنشاء الحساب.');
        return;
      }
      showToast('success', `تم إنشاء حساب "${cleanNameAr}" بنجاح وتفعيل الرقم السري الجديد.`);
      closeForm();
    } else if (editingUserId) {
      const res = updateUser(editingUserId, {
        nameAr: cleanNameAr,
        nameEn: formState.nameEn.trim() || cleanNameAr,
        username: cleanUsername,
        role: formState.role,
        pin: cleanPin,
        titleAr: formState.titleAr.trim(),
        titleEn: formState.titleEn.trim(),
        avatarColor: formState.avatarColor,
      });
      if (!res.success) {
        showToast('error', res.error || 'تعذر تحديث بيانات الحساب.');
        return;
      }
      showToast('success', `تم تحديث بيانات والرقم السري لحساب "${cleanNameAr}" بنجاح.`);
      closeForm();
    }
  };

  const handleDelete = (id: string) => {
    const target = users.find(u => u.id === id);
    const res = deleteUser(id);
    setConfirmDeleteId(null);
    if (!res.success) {
      showToast('error', res.error || 'لا يمكن حذف هذا الحساب.');
      return;
    }
    showToast('success', `تم حذف حساب "${target?.nameAr || ''}" نهائياً.`);
  };

  const adminCount = users.filter(u => u.role === 'admin_ceo').length;

  return (
    <div className="bg-white rounded-2xl border border-rose-200 shadow-sm p-5 sm:p-6 space-y-5" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-900 to-slate-900 text-white flex items-center justify-center shadow-sm">
            <Users className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <span>إدارة حسابات المستخدمين والأرقام السرية (PIN)</span>
              <span className="text-[11px] bg-rose-100 text-rose-900 px-2 py-0.5 rounded-full font-bold">
                {users.length} حساب
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              تعديل وتغيير الرقم السري لأي حساب، إنشاء حسابات جديدة وتحديد الصلاحية، أو حذف الحسابات (صلاحية الإدارة فقط)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-900 hover:bg-rose-800 text-white text-xs font-black rounded-xl shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>إضافة حساب جديد</span>
        </button>
      </div>

      {feedback && (
        <div className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
          feedback.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Create / Edit Account Form */}
      {(isCreating || editingUserId) && (
        <form onSubmit={handleSave} className="bg-slate-50 border-2 border-rose-200 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <h3 className="text-sm font-black text-rose-950 flex items-center gap-2">
              {isCreating ? <UserPlus className="w-4 h-4 text-rose-700" /> : <KeyRound className="w-4 h-4 text-rose-700" />}
              <span>{isCreating ? 'إنشاء حساب مستخدم جديد' : 'تعديل بيانات الحساب وتغيير الرقم السري (PIN)'}</span>
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="p-1 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">الاسم الظاهر (عربي) *:</label>
              <input
                type="text"
                required
                value={formState.nameAr}
                onChange={(e) => setFormState({ ...formState, nameAr: e.target.value })}
                placeholder="مثال: أ. أحمد زيتون"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold focus:outline-none focus:border-rose-700"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">اسم المستخدم للدخول (إنجليزي) *:</label>
              <input
                type="text"
                required
                value={formState.username}
                onChange={(e) => setFormState({ ...formState, username: e.target.value.replace(/\s+/g, '') })}
                placeholder="مثال: ahmed_z"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono focus:outline-none focus:border-rose-700"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">الرقم السري (PIN) من 4 إلى 8 خانات *:</label>
              <input
                type="text"
                required
                maxLength={8}
                value={formState.pin}
                onChange={(e) => setFormState({ ...formState, pin: e.target.value.trim() })}
                placeholder="مثال: 4455"
                className="w-full px-3 py-2 rounded-lg border-2 border-rose-300 bg-white font-mono font-bold tracking-widest focus:outline-none focus:border-rose-700"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">الصلاحية / الدور الوظيفي *:</label>
              <select
                value={formState.role}
                onChange={(e) => {
                  const role = e.target.value as UserRole;
                  const meta = ROLE_OPTIONS.find(r => r.value === role);
                  setFormState({
                    ...formState,
                    role,
                    titleAr: meta?.defaultTitleAr || formState.titleAr,
                    titleEn: meta?.defaultTitleEn || formState.titleEn,
                  });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold focus:outline-none focus:border-rose-700"
              >
                {ROLE_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.labelAr}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">وصف المهام / الصلاحيات:</label>
              <input
                type="text"
                value={formState.titleAr}
                onChange={(e) => setFormState({ ...formState, titleAr: e.target.value })}
                placeholder="وصف مختصر يظهر أسفل الاسم..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-rose-700"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">لون الحساب:</label>
              <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                {AVATAR_COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormState({ ...formState, avatarColor: color })}
                    className={`w-7 h-7 rounded-lg ${color} cursor-pointer transition-transform ${
                      formState.avatarColor === color ? 'ring-2 ring-offset-2 ring-rose-700 scale-110' : 'opacity-80 hover:opacity-100'
                    }`}
                    title={color}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-rose-900 hover:bg-rose-800 text-white text-xs font-black shadow-sm cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isCreating ? 'حفظ وإنشاء الحساب' : 'حفظ التعديلات والرقم السري'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Accounts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {users.map(u => {
          const isCurrent = u.id === currentUser.id;
          const isLastAdmin = u.role === 'admin_ceo' && adminCount <= 1;
          const canDelete = !isCurrent && !isLastAdmin;
          const showPin = Boolean(revealedPins[u.id]);
          const roleMeta = ROLE_OPTIONS.find(r => r.value === u.role);

          return (
            <div
              key={u.id}
              className={`rounded-2xl border p-4 flex flex-col gap-3 transition-all ${
                isCurrent ? 'bg-rose-50/40 border-rose-300' : 'bg-slate-50/60 border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl ${u.avatarColor || 'bg-slate-800'} text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs`}>
                    {u.nameAr.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-black text-sm text-slate-900 truncate">{u.nameAr}</h4>
                      {isCurrent && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                          حسابك الحالي
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5 flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-slate-700 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                        @{u.username}
                      </span>
                      <span className="font-semibold text-rose-900">
                        {roleMeta?.labelAr || u.role}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(u)}
                    className="p-2 rounded-lg bg-white hover:bg-blue-50 text-blue-700 border border-slate-200 hover:border-blue-300 cursor-pointer"
                    title="تعديل الحساب أو تغيير الرقم السري"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {canDelete ? (
                    confirmDeleteId === u.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(u.id)}
                          className="px-2 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[10px] font-black cursor-pointer"
                        >
                          تأكيد الحذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer"
                        >
                          تراجع
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(u.id)}
                        className="p-2 rounded-lg bg-white hover:bg-red-50 text-red-600 border border-slate-200 hover:border-red-300 cursor-pointer"
                        title="حذف الحساب"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )
                  ) : null}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-500 font-semibold">الرقم السري (PIN):</span>
                  <span className="font-mono font-black tracking-widest text-slate-900">
                    {showPin ? u.pin : '••••'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setRevealedPins(prev => ({ ...prev, [u.id]: !prev[u.id] }))}
                  className="text-slate-500 hover:text-slate-900 flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPin ? 'إخفاء' : 'إظهار'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
