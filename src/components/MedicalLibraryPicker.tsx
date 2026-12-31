import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Sparkles,
  CheckCircle2,
  Plus,
  Search,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Stethoscope,
  ShieldCheck,
  CheckSquare,
  Square,
  X,
  Layers,
  ListChecks
} from 'lucide-react';
import type { Patient, TestProfile } from '../types';
import {
  MEDICAL_INTERPRETATION_LIBRARY,
  MedicalLibraryEntry,
  evaluateAnemiaSeverity,
  evaluateCbcSuggestions,
  formatMultipleLibraryApplications,
  getLibraryEntriesForProfile,
  getMedicalLibrarySections
} from '../data/medicalInterpretationLibrary';
import { isCBCProfile } from '../utils/cbcEngine';

type LibraryTab = 'related' | 'normal_patterns' | 'all';

interface MedicalLibraryPickerProps {
  profile: TestProfile;
  patient?: Partial<Patient>;
  onApply: (updates: Partial<TestProfile>) => void;
  variant?: 'light' | 'dark';
}

export const MedicalLibraryPicker: React.FC<MedicalLibraryPickerProps> = ({
  profile,
  patient,
  onApply,
  variant = 'light'
}) => {
  const isCbc = isCBCProfile(profile);
  const [isOpen, setIsOpen] = useState<boolean>(isCbc);
  const [activeTab, setActiveTab] = useState<LibraryTab>('related');
  const [selectedSection, setSelectedSection] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewEntryId, setPreviewEntryId] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [appliedBanner, setAppliedBanner] = useState<string>('');

  const { primary } = useMemo(
    () => getLibraryEntriesForProfile(profile.profileCode, profile.titleEn, profile.titleAr),
    [profile.profileCode, profile.titleEn, profile.titleAr]
  );

  const allSections = useMemo(() => getMedicalLibrarySections(), []);

  const normalEntries = useMemo(
    () => MEDICAL_INTERPRETATION_LIBRARY.filter(e => e.source === 'normal_patterns'),
    []
  );

  const cbcSuggestions = useMemo(
    () => (isCbc ? evaluateCbcSuggestions(profile.parameters || [], patient) : []),
    [isCbc, profile.parameters, patient]
  );

  const anemiaEval = useMemo(
    () => (isCbc ? evaluateAnemiaSeverity(profile.parameters || [], patient?.gender) : null),
    [isCbc, profile.parameters, patient?.gender]
  );

  const filteredEntries = useMemo(() => {
    let base: MedicalLibraryEntry[] = MEDICAL_INTERPRETATION_LIBRARY;
    if (activeTab === 'related' && primary.length > 0 && !searchQuery.trim() && selectedSection === 'ALL') {
      base = primary;
    } else if (activeTab === 'normal_patterns') {
      base = normalEntries;
    }

    if (selectedSection !== 'ALL') {
      base = base.filter(e => e.sectionEn === selectedSection);
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;

    const searchPool = activeTab === 'normal_patterns' ? normalEntries : MEDICAL_INTERPRETATION_LIBRARY;
    return searchPool.filter(e => {
      if (selectedSection !== 'ALL' && e.sectionEn !== selectedSection) return false;
      return (
        e.conditionEn.toLowerCase().includes(q) ||
        e.conditionAr.toLowerCase().includes(q) ||
        e.sectionEn.toLowerCase().includes(q) ||
        e.sectionAr.toLowerCase().includes(q) ||
        e.suggestedComment.toLowerCase().includes(q) ||
        e.typicalPattern.toLowerCase().includes(q) ||
        e.keywords.some(k => k.toLowerCase().includes(q)) ||
        e.recommendedInvestigations.some(r => r.toLowerCase().includes(q))
      );
    });
  }, [activeTab, primary, normalEntries, selectedSection, searchQuery]);

  const selectedEntries = useMemo(
    () =>
      selectedIds
        .map(id => MEDICAL_INTERPRETATION_LIBRARY.find(e => e.id === id))
        .filter((e): e is MedicalLibraryEntry => Boolean(e)),
    [selectedIds]
  );

  const activeEntry: MedicalLibraryEntry | undefined = useMemo(() => {
    if (previewEntryId) {
      const found = MEDICAL_INTERPRETATION_LIBRARY.find(e => e.id === previewEntryId);
      if (found) return found;
    }
    if (cbcSuggestions.length > 0 && activeTab === 'related') {
      return cbcSuggestions[0].entry;
    }
    return filteredEntries[0] || primary[0] || MEDICAL_INTERPRETATION_LIBRARY[0];
  }, [previewEntryId, cbcSuggestions, activeTab, filteredEntries, primary]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
    setPreviewEntryId(id);
  };

  const handleApplyMultiple = (entriesToApply: MedicalLibraryEntry[], mode: 'replace' | 'append') => {
    if (entriesToApply.length === 0) return;

    const formatted = formatMultipleLibraryApplications(entriesToApply, profile, mode);
    const updates: Partial<TestProfile> = {
      interpretation: formatted.interpretation,
      interpretations: formatted.interpretations,
      comment: formatted.comment,
      comments: formatted.comments,
      recommendedTests: formatted.recommendedTests
    };

    if (isCbc) {
      const rbcFilmEntry = entriesToApply.find(e => e.bloodFilmSuggestion && !e.id.includes('leukocytosis'));
      const wbcFilmEntry = entriesToApply.find(e => e.bloodFilmSuggestion && e.id.includes('leukocytosis'));
      if (rbcFilmEntry || wbcFilmEntry) {
        const existingFilm = profile.bloodFilmFindings || {
          rbcMorphology: '',
          wbcMorphology: '',
          plateletMorphology: ''
        };
        updates.bloodFilmFindings = {
          ...existingFilm,
          rbcMorphology: rbcFilmEntry?.bloodFilmSuggestion || existingFilm.rbcMorphology,
          wbcMorphology: wbcFilmEntry?.bloodFilmSuggestion || existingFilm.wbcMorphology
        };
      }
    }

    onApply(updates);
    setAppliedBanner(
      entriesToApply.length === 1
        ? `تم اعتماد (${entriesToApply[0].conditionAr}) وإضافة ${entriesToApply[0].recommendedInvestigations.length} توصية متابعة`
        : `تم إدراج ${entriesToApply.length} تفسيرات طبية معتمدة و${formatted.recommendedTests.length} توصية متابعة بنجاح`
    );
    setTimeout(() => setAppliedBanner(''), 4500);
  };

  const isDark = variant === 'dark';

  const sourceBadge = (entry: MedicalLibraryEntry) => {
    if (entry.source === 'normal_patterns') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-600 text-white">
          <ShieldCheck className="w-3 h-3" /> نمط طبيعي
        </span>
      );
    }
    if (entry.source === 'anemia_guide') {
      return (
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-700 text-white">
          دليل الأنيميا
        </span>
      );
    }
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-800 text-white">
        أمراض وتخصصات
      </span>
    );
  };

  return (
    <div
      className={`rounded-xl border transition-all ${
        isDark
          ? 'bg-slate-900/95 border-slate-700 text-slate-100'
          : 'bg-slate-50 border-slate-300 text-slate-900'
      }`}
    >
      {/* Header */}
      <div
        className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${
          isOpen ? (isDark ? 'border-b border-slate-700/80' : 'border-b border-slate-200 bg-white rounded-t-xl') : ''
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#003b71] text-white flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-[#003b71]'}`}>
                المكتبة الطبية المرجعية (RT Lab Medical Library)
              </span>
              <span className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                {MEDICAL_INTERPRETATION_LIBRARY.length} حالة ونمط · {allSections.length} قسماً طبياً · {normalEntries.length} نمطاً طبيعياً
              </span>
            </div>
            <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              يمكنك تحديد أكثر من تفسير طبي أو نمط طبيعي وإدراجها جميعاً داخل التقرير بصياغة المعامل العالمية
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(prev => !prev)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
            isDark
              ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
              : 'bg-white hover:bg-slate-100 border-slate-300 text-[#003b71]'
          }`}
        >
          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{isOpen ? 'طي المكتبة' : 'فتح المكتبة الطبية والاختيار'}</span>
        </button>
      </div>

      {isOpen && (
        <div className="p-4 space-y-3.5">
          {/* Live CBC Anemia & Left Shift Assessment Bar */}
          {isCbc && anemiaEval && (
            <div className="rounded-lg p-3 border bg-slate-900 text-white border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1.5 font-bold text-amber-300">
                  <Stethoscope className="w-4 h-4" />
                  <span>التصنيف السريري الآلي لصورة الدم:</span>
                </span>
                <span className="text-slate-200">الشدة: <strong>{anemiaEval.severityAr}</strong></span>
                {anemiaEval.mcvClass !== 'Unknown' && (
                  <span className="text-sky-200">الحجم: <strong>{anemiaEval.mcvClass}</strong></span>
                )}
                {anemiaEval.mentzerIndex !== null && (
                  <span className={anemiaEval.mentzerIndex < 13 ? 'text-cyan-200 font-mono' : 'text-rose-200 font-mono'}>
                    Mentzer: <strong>{anemiaEval.mentzerIndex}</strong>
                  </span>
                )}
                {anemiaEval.bandCells !== null && (
                  <span className={anemiaEval.isLeftShift ? 'text-red-300 font-bold' : 'text-emerald-300'}>
                    Band Cells: {anemiaEval.bandCells}% {anemiaEval.isLeftShift ? '(Left Shift)' : '(طبيعي)'}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Automated CBC Suggestions */}
          {isCbc && cbcSuggestions.length > 0 && (
            <div className="space-y-1.5">
              <div className={`text-[11px] font-bold flex items-center gap-1.5 ${isDark ? 'text-amber-300' : 'text-amber-900'}`}>
                <Sparkles className="w-3.5 h-3.5" />
                <span>مقترحات تلقائية بناءً على نتائج المريض (اضغط للتحديد أو إلغاء التحديد):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {cbcSuggestions.map(s => {
                  const isChecked = selectedIds.includes(s.entry.id);
                  return (
                    <button
                      key={s.entry.id}
                      type="button"
                      onClick={() => toggleSelect(s.entry.id)}
                      className={`text-right px-2.5 py-1.5 rounded-md border text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                        isChecked
                          ? 'bg-[#003b71] text-white border-[#003b71]'
                          : isDark
                            ? 'bg-slate-800 hover:bg-slate-700 text-amber-200 border-amber-500/40'
                            : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300'
                      }`}
                    >
                      {isChecked ? <CheckSquare className="w-3.5 h-3.5 shrink-0" /> : <Square className="w-3.5 h-3.5 shrink-0 opacity-70" />}
                      <span>{s.entry.conditionAr}</span>
                      <span className="opacity-75 text-[10px]">({s.reasonsAr[0]})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Multi-Select Selected Basket */}
          {selectedEntries.length > 0 && (
            <div className={`rounded-lg p-3 border space-y-2.5 ${isDark ? 'bg-slate-800 border-sky-700' : 'bg-white border-[#003b71]/30'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#003b71] dark:text-sky-300">
                  <ListChecks className="w-4 h-4" />
                  <span>التفسيرات المحددة للإدراج المتعدد ({selectedEntries.length}):</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
                >
                  مسح التحديد بالكامل
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedEntries.map((item, idx) => (
                  <span
                    key={item.id}
                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded border ${
                      item.source === 'normal_patterns'
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                        : 'bg-sky-50 text-slate-900 border-sky-200'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-70">{idx + 1}.</span>
                    <span>{item.conditionAr}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedIds(prev => prev.filter(id => id !== item.id))}
                      className="text-slate-500 hover:text-rose-700 cursor-pointer"
                      aria-label={`إزالة ${item.conditionAr}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-slate-200/70">
                <button
                  type="button"
                  onClick={() => handleApplyMultiple(selectedEntries, 'append')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#003b71] hover:bg-[#002d57] text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إدراج المحدد ({selectedEntries.length}) بجانب التفسيرات الحالية</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyMultiple(selectedEntries, 'replace')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-rose-800 hover:bg-rose-900 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>استبدال التقرير بالمحدد ({selectedEntries.length}) فقط</span>
                </button>
              </div>
            </div>
          )}

          {/* Segmented Library Mode Tabs + Section Filter + Search */}
          <div className="flex flex-wrap items-center gap-2">
            <div className={`inline-flex items-center p-1 rounded-lg border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'}`}>
              <button
                type="button"
                onClick={() => { setActiveTab('related'); setSelectedSection('ALL'); }}
                className={`px-3 py-1.5 text-[11px] font-bold rounded-md cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'related' ? 'bg-[#003b71] text-white' : isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                المرتبط بالتحليل ({primary.length})
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('normal_patterns'); setSelectedSection('ALL'); }}
                className={`px-3 py-1.5 text-[11px] font-bold rounded-md cursor-pointer transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 ${
                  activeTab === 'normal_patterns' ? 'bg-emerald-700 text-white' : isDark ? 'text-emerald-300 hover:text-white' : 'text-emerald-800 hover:bg-emerald-50'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>الأنماط الطبيعية ({normalEntries.length})</span>
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('all'); setSelectedSection('ALL'); }}
                className={`px-3 py-1.5 text-[11px] font-bold rounded-md cursor-pointer transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 ${
                  activeTab === 'all' ? 'bg-[#003b71] text-white' : isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>كل المكتبة ({MEDICAL_INTERPRETATION_LIBRARY.length})</span>
              </button>
            </div>

            <select
              value={selectedSection}
              onChange={(e) => {
                setSelectedSection(e.target.value);
                if (e.target.value !== 'ALL' && activeTab === 'related') {
                  setActiveTab('all');
                }
              }}
              className={`text-[11px] font-bold rounded-lg px-2.5 py-2 border cursor-pointer ${
                isDark ? 'bg-slate-800 border-slate-600 text-white' : 'bg-white border-slate-300 text-slate-900'
              }`}
              aria-label="تصفية حسب القسم الطبي"
            >
              <option value="ALL">جميع الأقسام الطبية ({allSections.length} قسماً)</option>
              {allSections.map(sec => (
                <option key={sec.sectionEn} value={sec.sectionEn}>
                  {sec.sectionAr} ({sec.count})
                </option>
              ))}
            </select>

            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث عن مرض، تحليل، أو نمط طبيعي..."
                className={`w-full text-xs pr-8 pl-2.5 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#003b71]/30 ${
                  isDark ? 'bg-slate-800 border-slate-600 text-white placeholder:text-slate-500' : 'bg-white border-slate-300 text-slate-900'
                }`}
              />
            </div>
          </div>

          {/* Scrollable Multi-Select Directory Grid */}
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-2 max-h-64 overflow-y-auto p-1 rounded-lg border ${isDark ? 'bg-slate-950/50 border-slate-800' : 'bg-white border-slate-200'}`}>
            {filteredEntries.length > 0 ? (
              filteredEntries.map(entry => {
                const isChecked = selectedIds.includes(entry.id);
                const isPreview = activeEntry?.id === entry.id;
                return (
                  <div
                    key={entry.id}
                    onClick={() => toggleSelect(entry.id)}
                    className={`p-2.5 rounded-lg border text-right cursor-pointer transition-colors flex items-start gap-2.5 ${
                      isChecked
                        ? isDark
                          ? 'bg-sky-950/60 border-sky-500 text-white'
                          : 'bg-sky-50 border-[#003b71] text-slate-900'
                        : isPreview
                          ? isDark
                            ? 'bg-slate-800 border-slate-600'
                            : 'bg-slate-50 border-slate-300'
                          : isDark
                            ? 'bg-slate-900 border-slate-800 hover:bg-slate-800/80'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="pt-0.5 shrink-0">
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-[#003b71] dark:text-sky-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-1.5 flex-wrap">
                        <span className="text-[11px] font-bold leading-snug">{entry.conditionAr}</span>
                        <span className="font-mono text-[10px] text-slate-500 shrink-0">{entry.sectionNumber}</span>
                      </div>
                      <div className="text-[10.5px] text-slate-500 truncate" dir="ltr">
                        {entry.conditionEn} · {entry.sectionEn}
                      </div>
                      {entry.source === 'normal_patterns' && (
                        <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 line-clamp-1" dir="ltr">
                          Normal: {entry.typicalPattern}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full py-6 text-center text-xs text-slate-500">
                لا توجد نتائج مطابقة للبحث أو القسم المحدد.
              </div>
            )}
          </div>

          {/* Active Entry Detailed Preview & Quick Single-Click Apply */}
          {activeEntry && (
            <div className={`rounded-lg p-3.5 border space-y-2.5 ${isDark ? 'bg-slate-950/70 border-slate-700' : 'bg-white border-slate-300'}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {sourceBadge(activeEntry)}
                    <span className="text-[10px] font-mono text-slate-500">{activeEntry.sectionNumber} · {activeEntry.sectionAr}</span>
                    {activeEntry.isCriticalEscalation && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-red-700 text-white">
                        <AlertTriangle className="w-3 h-3" /> تنبيه طبي عاجل
                      </span>
                    )}
                  </div>
                  <h4 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {activeEntry.conditionAr} — <span className="text-[#003b71] dark:text-sky-400">{activeEntry.conditionEn}</span>
                  </h4>
                  <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`} dir="ltr">
                    <strong>{activeEntry.source === 'normal_patterns' ? 'Expected Normal Pattern:' : 'Typical Pattern:'}</strong>{' '}
                    {activeEntry.typicalPattern}
                  </p>
                </div>
              </div>

              <div
                className={`p-2.5 rounded border text-[11px] leading-relaxed ${
                  activeEntry.source === 'normal_patterns'
                    ? isDark
                      ? 'bg-emerald-950/30 border-emerald-800 text-emerald-100'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : isDark
                      ? 'bg-slate-900 border-slate-700 text-slate-200'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
                dir="ltr"
              >
                <div className="font-bold text-[#003b71] dark:text-sky-300 mb-0.5 text-[10.5px] uppercase tracking-wider">
                  Mayo-Style Interpretive Comment
                </div>
                <div>{activeEntry.suggestedComment}</div>
                {activeEntry.interpretiveNote && (
                  <div className="mt-1 text-[10.5px] opacity-85 italic">
                    <strong>Note:</strong> {activeEntry.interpretiveNote}
                  </div>
                )}
              </div>

              {activeEntry.recommendedInvestigations.length > 0 && (
                <div className="space-y-1" dir="ltr">
                  <div className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Recommended Follow-Up / Correlations ({activeEntry.recommendedInvestigations.length})
                  </div>
                  <ul className={`list-disc list-inside text-[11px] space-y-0.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {activeEntry.recommendedInvestigations.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyMultiple([activeEntry], 'append')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#003b71] hover:bg-[#002d57] text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة هذا التفسير بجانب الحالية</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyMultiple([activeEntry], 'replace')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border cursor-pointer transition-colors ${
                      isDark
                        ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                        : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>استبدال التقرير بهذا التفسير</span>
                  </button>
                </div>

                {appliedBanner && (
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">{appliedBanner}</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
