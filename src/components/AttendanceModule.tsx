import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { AttendanceRecord } from '../types';
import { Clock, Calendar, CheckCircle2, UserCheck, Users } from 'lucide-react';
import { playScanSuccessSound } from '../utils/barcode';

export const AttendanceModule: React.FC = () => {
  const {
    employees,
    attendance,
    recordAttendance,
    currentUser
  } = useApp();

  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [notice, setNotice] = useState<string>('');

  const activeEmployees = useMemo(
    () => employees.filter(e => e.isActive),
    [employees]
  );

  const dateAttendance = useMemo(
    () => attendance.filter(a => a.date === selectedDate),
    [attendance, selectedDate]
  );

  const attendanceStats = useMemo(() => {
    const present = dateAttendance.filter(a => a.status === 'present').length;
    const late = dateAttendance.filter(a => a.status === 'late').length;
    const absent = dateAttendance.filter(a => a.status === 'absent').length;
    return { present, late, absent, total: activeEmployees.length };
  }, [dateAttendance, activeEmployees]);

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  const handleQuickAttendance = (employeeId: string, fullName: string, status: AttendanceRecord['status']) => {
    const currentTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    recordAttendance(employeeId, status, currentTime);
    playScanSuccessSound();
    const label = status === 'present' ? 'حضور' : status === 'late' ? 'تأخير' : 'غياب';
    showToast(`تم تسجيل ${label} للموظف ${fullName} الساعة ${currentTime}`);
  };

  const handleClockOut = (employeeId: string, fullName: string) => {
    const existing = attendance.find(a => a.employeeId === employeeId && a.date === selectedDate);
    if (!existing) return;
    const currentTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    recordAttendance(employeeId, existing.status, existing.checkInTime, currentTime);
    playScanSuccessSound();
    showToast(`تم تسجيل انصراف للموظف ${fullName} الساعة ${currentTime}`);
  };

  return (
    <div className="space-y-5" dir="rtl">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-teal-700" />
            <span>سجل الحضور والانصراف اليومي للعاملين</span>
          </h2>
          <p className="text-xs text-slate-500">
            تسجيل مواعيد الحضور والانصراف اليومية فقط — مفصول تماماً عن بيانات المرتبات وشؤون العاملين الخاصة بالإدارة.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs">
          <UserCheck className="w-4 h-4 text-teal-700 shrink-0" />
          <span className="font-bold text-slate-700">المستخدم الحالي:</span>
          <span className="font-black text-slate-900">{currentUser.nameAr}</span>
        </div>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-emerald-700 hover:text-emerald-950 px-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Summary & Date Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-4 h-4 text-slate-500" />
          <label className="text-xs font-bold text-slate-700">تاريخ اليوم:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 font-mono font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
          <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-800 px-3 py-1.5 rounded-lg font-bold">
            <Users className="w-3.5 h-3.5 text-slate-600" />
            <span>إجمالي العاملين: {attendanceStats.total}</span>
          </span>
          <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold">
            حاضر: {attendanceStats.present}
          </span>
          <span className="bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-lg font-bold">
            متأخر: {attendanceStats.late}
          </span>
          <span className="bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-lg font-bold">
            غياب: {attendanceStats.absent}
          </span>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead>
              <tr className="bg-slate-900 text-white font-bold">
                <th className="py-3 px-4 whitespace-nowrap">كود</th>
                <th className="py-3 px-4 whitespace-nowrap">اسم العامل</th>
                <th className="py-3 px-4 whitespace-nowrap">الوظيفة والقسم</th>
                <th className="py-3 px-4 whitespace-nowrap">وقت الحضور</th>
                <th className="py-3 px-4 whitespace-nowrap">وقت الانصراف</th>
                <th className="py-3 px-4 whitespace-nowrap">ساعات العمل</th>
                <th className="py-3 px-4 whitespace-nowrap">الحالة</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">تسجيل الحركة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeEmployees.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    لا يوجد عاملون مسجلون حالياً.
                  </td>
                </tr>
              ) : (
                activeEmployees.map(emp => {
                  const rec = dateAttendance.find(a => a.employeeId === emp.id);

                  return (
                    <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-700 tabular-nums whitespace-nowrap">{emp.code}</td>
                      <td className="py-3 px-4 font-extrabold text-slate-900 whitespace-nowrap">{emp.fullName}</td>
                      <td className="py-3 px-4 text-slate-600">
                        <div className="font-semibold text-slate-800">{emp.jobTitleAr}</div>
                        <div className="text-[11px] text-slate-500">{emp.department}</div>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold tabular-nums whitespace-nowrap">
                        {rec?.checkInTime ? (
                          <span className="text-emerald-700">{rec.checkInTime}</span>
                        ) : (
                          <span className="text-slate-400">--:--</span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono font-bold tabular-nums whitespace-nowrap">
                        {rec?.checkOutTime ? (
                          <span className="text-blue-700">{rec.checkOutTime}</span>
                        ) : (
                          <span className="text-slate-400">--:--</span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono text-slate-800 tabular-nums whitespace-nowrap">
                        {rec ? `${rec.hoursWorked} س` : '—'}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        {rec?.status === 'present' ? (
                          <span className="font-bold text-emerald-700">حاضر</span>
                        ) : rec?.status === 'late' ? (
                          <span className="font-bold text-amber-700">متأخر</span>
                        ) : rec?.status === 'absent' ? (
                          <span className="font-bold text-rose-600">غائب</span>
                        ) : (
                          <span className="text-slate-400">لم يسجل</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          {!rec ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleQuickAttendance(emp.id, emp.fullName, 'present')}
                                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                              >
                                حضور الآن
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickAttendance(emp.id, emp.fullName, 'late')}
                                className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold rounded-lg border border-amber-300 transition-colors cursor-pointer"
                              >
                                تأخير
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickAttendance(emp.id, emp.fullName, 'absent')}
                                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold rounded-lg border border-rose-300 transition-colors cursor-pointer"
                              >
                                غياب
                              </button>
                            </>
                          ) : !rec.checkOutTime && rec.status !== 'absent' ? (
                            <button
                              type="button"
                              onClick={() => handleClockOut(emp.id, emp.fullName)}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                            >
                              تسجيل انصراف
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-500 font-semibold">مكتمل اليوم ✓</span>
                          )}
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
    </div>
  );
};
