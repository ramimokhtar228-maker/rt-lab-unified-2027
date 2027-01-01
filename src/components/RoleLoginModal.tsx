import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, KeyRound } from 'lucide-react';
import { RTLogo } from './RTLogo';

export const RoleLoginModal: React.FC = () => {
  const {
    isAuthenticated,
    loginModalOpen,
    setLoginModalOpen,
    users,
    loginUser,
    setActiveTab,
    language
  } = useApp();

  const [selectedUsername, setSelectedUsername] = useState<string>(users[0]?.username || 'ceo');
  const [pin, setPin] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (users.length > 0 && !users.some(u => u.username === selectedUsername)) {
      setSelectedUsername(users[0].username);
    }
  }, [users, selectedUsername]);

  const isVisible = !isAuthenticated || loginModalOpen;
  if (!isVisible) return null;

  const canDismiss = isAuthenticated;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = loginUser(selectedUsername, pin);
    if (!success) {
      setErrorMsg(language === 'ar' ? 'رمز الدخول (PIN) غير صحيح!' : 'Invalid PIN code!');
    } else {
      setPin('');
      setErrorMsg(null);
      setActiveTab('dashboard');
      setLoginModalOpen(false);
    }
  };

  const handleSelectUser = (username: string) => {
    setSelectedUsername(username);
    setPin('');
    setErrorMsg(null);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
        canDismiss
          ? 'bg-slate-900/65 backdrop-blur-sm'
          : 'bg-gradient-to-br from-slate-950 via-[#2a0612] to-slate-900'
      }`}
      dir="rtl"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-rose-900/40">
          <div className="flex items-center gap-3">
            <RTLogo size="sm" variant="badge" showSlogan={false} />
            <div>
              <h3 className="font-black text-base">
                {canDismiss ? 'تبديل الحساب وتأكيد الصلاحية' : 'تسجيل الدخول — منظومة معامل RT'}
              </h3>
              <p className="text-[11px] text-amber-300 font-semibold">
                {canDismiss ? 'اختر حساباً آخر وأدخل رمز الدخول' : 'يرجى اختيار الحساب وإدخال رمز الدخول للبدء'}
              </p>
            </div>
          </div>
          {canDismiss && (
            <button
              type="button"
              onClick={() => setLoginModalOpen(false)}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6">
          <label className="block text-xs font-bold text-slate-700 mb-2">
            اختر الحساب:
          </label>

          {/* User selector cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
            {users.map(u => {
              const isSelected = selectedUsername === u.username;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleSelectUser(u.username)}
                  className={`p-3 text-right rounded-xl border-2 transition-all text-xs cursor-pointer ${
                    isSelected
                      ? 'border-rose-800 bg-rose-50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-6 h-6 rounded-lg ${u.avatarColor} text-white text-[11px] font-black flex items-center justify-center shrink-0`}>
                      {u.nameAr.charAt(0)}
                    </span>
                    <span className="font-black text-slate-900 leading-tight">{u.nameAr}</span>
                  </div>
                  <div className="text-[11px] text-slate-600 leading-snug">
                    {u.titleAr}
                  </div>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                رمز الدخول (PIN):
              </label>
              <div className="relative">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pin}
                  onChange={e => {
                    setPin(e.target.value);
                    setErrorMsg(null);
                  }}
                  autoFocus
                  placeholder="أدخل رمز الـ PIN"
                  className="w-full text-center tracking-[0.4em] text-xl font-mono px-4 py-2.5 rounded-xl border-2 border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-800/30 focus:border-rose-800"
                />
                <KeyRound className="w-5 h-5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>

            {errorMsg && (
              <div className="text-xs text-rose-700 font-bold text-center bg-rose-50 border border-rose-200 py-2 rounded-lg">
                {errorMsg}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 py-3 px-4 bg-rose-900 hover:bg-rose-800 text-white font-black text-sm rounded-xl transition-colors shadow-md cursor-pointer"
              >
                تسجيل الدخول
              </button>
              {canDismiss && (
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(false)}
                  className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
