/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import {
  DfiMethodType,
  DfiReferenceLab,
  TestParameter,
  TestProfile
} from '../types/lab';
import {
  buildDfiParameters,
  DFI_METHOD_PROTOCOLS,
  DFI_REFERENCE_LABS,
  extractDfiData,
  generateDfiSvgChart
} from '../utils/dfiEngine';
import {
  Dna,
  Microscope,
  Cpu,
  Building2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Calculator,
  Upload,
  Trash2,
  ClipboardCheck
} from 'lucide-react';

interface DFIEditorSectionProps {
  profile: TestProfile;
  onUpdateProfile: (updated: Partial<TestProfile>) => void;
  onUpdateParameters: (updatedParams: TestParameter[]) => void;
}

export const DFIEditorSection: React.FC<DFIEditorSectionProps> = ({
  profile,
  onUpdateProfile,
  onUpdateParameters
}) => {
  const dfiEval = useMemo(() => extractDfiData(profile), [profile]);
  const chartSvg = useMemo(() => generateDfiSvgChart(dfiEval, 680, 266), [dfiEval]);

  const convertBuiltToTestParams = (
    methodType: DfiMethodType,
    referenceLab: DfiReferenceLab,
    preserveExisting = true
  ): TestParameter[] => {
    const built = buildDfiParameters(
      methodType,
      referenceLab,
      preserveExisting ? profile.parameters : undefined
    );
    return built.map((item, idx) => ({
      id: `dfi-param-${methodType}-${idx}-${Date.now()}`,
      name: item.name || '',
      result: item.result || '',
      unit: item.unit || '',
      minNormal: item.minNormal,
      maxNormal: item.maxNormal,
      panicLow: item.panicLow,
      panicHigh: item.panicHigh,
      textReference: item.textReference,
      flag: item.flag || 'NORMAL',
      method: item.method,
      notes: item.notes
    }));
  };

  const handleMethodChange = (nextMethod: DfiMethodType) => {
    if (nextMethod === dfiEval.methodType) return;
    const nextParams = convertBuiltToTestParams(nextMethod, dfiEval.referenceLab, true);
    onUpdateProfile({
      dfiMeta: {
        ...(profile.dfiMeta || { referenceLab: dfiEval.referenceLab, methodType: nextMethod }),
        methodType: nextMethod,
        assayTechnique: DFI_METHOD_PROTOCOLS[nextMethod].techniqueDefault
      },
      parameters: nextParams
    });
  };

  const handleReferenceLabChange = (nextLab: DfiReferenceLab) => {
    if (nextLab === dfiEval.referenceLab) return;
    const labSpec = DFI_REFERENCE_LABS[nextLab];
    const nextParams = (profile.parameters || []).map(p => {
      const n = (p.name || '').toLowerCase();
      if (n.includes('reference lab')) {
        return {
          ...p,
          textReference: labSpec.shortName,
          method: labSpec.protocolCode,
          result: labSpec.fullNameEn,
          notes: labSpec.citation
        };
      }
      if (n.includes('dna fragmentation index')) {
        const val = parseFloat(String(p.result || ''));
        let flag = p.flag;
        if (!isNaN(val)) {
          const isNormal = nextLab === 'mayoclinic' ? val <= 15 : val < 15;
          flag = isNormal ? 'NORMAL' : val >= labSpec.highThreshold ? 'PANIC_HIGH' : 'HIGH';
        }
        return {
          ...p,
          panicHigh: labSpec.highThreshold,
          textReference: labSpec.referenceText,
          method: `${dfiEval.methodType === 'manual' ? 'Manual SCD' : 'Automated Flow Cytometry'} (${labSpec.shortName} Cutoffs)`,
          flag
        };
      }
      if (n.includes('high dna stainability') || n.includes('hds')) {
        return {
          ...p,
          textReference: `< ${labSpec.hdsCutoff}% Normal Chromatin Condensation | >= ${labSpec.hdsCutoff}% Immature Chromatin`
        };
      }
      return p;
    });

    onUpdateProfile({
      dfiMeta: {
        ...(profile.dfiMeta || { methodType: dfiEval.methodType, referenceLab: nextLab }),
        referenceLab: nextLab
      },
      parameters: nextParams
    });
  };

  const handleApplyPreset = (preset: 'normal' | 'moderate' | 'high') => {
    const labSpec = dfiEval.labSpec;
    let updatedParams: TestParameter[];

    if (dfiEval.methodType === 'manual') {
      const vals = {
        normal: { large: '68', medium: '21', small: '7', noHalo: '3', degraded: '1', dfi: '11.0', intact: '89.0' },
        moderate: { large: '52', medium: '26', small: '13', noHalo: '6', degraded: '3', dfi: '22.0', intact: '78.0' },
        high: { large: '38', medium: '24', small: '18', noHalo: '13', degraded: '7', dfi: '38.0', intact: '62.0' }
      }[preset];

      updatedParams = (profile.parameters || []).map(p => {
        const n = (p.name || '').toLowerCase();
        if (n.includes('large halo')) return { ...p, result: vals.large, flag: 'NORMAL' };
        if (n.includes('medium halo')) return { ...p, result: vals.medium, flag: 'NORMAL' };
        if (n.includes('small halo')) return { ...p, result: vals.small, flag: 'NORMAL' };
        if (n.includes('without halo') || n.includes('no halo')) return { ...p, result: vals.noHalo, flag: 'NORMAL' };
        if (n.includes('degraded')) return { ...p, result: vals.degraded, flag: 'NORMAL' };
        if (n.includes('intact')) return { ...p, result: vals.intact, flag: preset === 'high' ? 'LOW' : 'NORMAL' };
        if (n.includes('dna fragmentation index')) {
          const num = parseFloat(vals.dfi);
          return {
            ...p,
            result: vals.dfi,
            flag: num < 15 ? 'NORMAL' : num >= labSpec.highThreshold ? 'PANIC_HIGH' : 'HIGH'
          };
        }
        return p;
      });
    } else {
      const vals = {
        normal: { mod: '7.5', high: '3.5', dfi: '11.0', intact: '89.0', hds: '9.2', sd: '142' },
        moderate: { mod: '14.5', high: '7.5', dfi: '22.0', intact: '78.0', hds: '13.8', sd: '192' },
        high: { mod: '19.5', high: '18.5', dfi: '38.0', intact: '62.0', hds: '19.4', sd: '268' }
      }[preset];

      updatedParams = (profile.parameters || []).map(p => {
        const n = (p.name || '').toLowerCase();
        if (n.includes('moderate dfi')) return { ...p, result: vals.mod, flag: 'NORMAL' };
        if (n.includes('high dfi population')) return { ...p, result: vals.high, flag: 'NORMAL' };
        if (n.includes('intact')) return { ...p, result: vals.intact, flag: preset === 'high' ? 'LOW' : 'NORMAL' };
        if (n.includes('high dna stainability') || n.includes('hds')) {
          const h = parseFloat(vals.hds);
          return { ...p, result: vals.hds, flag: h >= labSpec.hdsCutoff ? 'HIGH' : 'NORMAL' };
        }
        if (n.includes('sd-dfi')) {
          const s = parseFloat(vals.sd);
          return { ...p, result: vals.sd, flag: s > 200 ? 'HIGH' : 'NORMAL' };
        }
        if (n.includes('dna fragmentation index')) {
          const num = parseFloat(vals.dfi);
          return {
            ...p,
            result: vals.dfi,
            flag: num < 15 ? 'NORMAL' : num >= labSpec.highThreshold ? 'PANIC_HIGH' : 'HIGH'
          };
        }
        return p;
      });
    }

    onUpdateParameters(updatedParams);
  };

  const handleAutoComputeFromComponents = () => {
    const params = [...(profile.parameters || [])];
    const getN = (match: string) => {
      const found = params.find(p => (p.name || '').toLowerCase().includes(match));
      if (!found) return null;
      const v = parseFloat(String(found.result || ''));
      return isNaN(v) ? null : v;
    };

    let dfiVal: number | null = null;
    if (dfiEval.methodType === 'manual') {
      const small = getN('small halo') || 0;
      const noHalo = getN('without halo') || 0;
      const deg = getN('degraded') || 0;
      if (small + noHalo + deg > 0) {
        dfiVal = Number((small + noHalo + deg).toFixed(1));
      }
    } else {
      const mod = getN('moderate dfi') || 0;
      const hi = getN('high dfi population') || 0;
      if (mod + hi > 0) {
        dfiVal = Number((mod + hi).toFixed(1));
      }
    }

    if (dfiVal === null) {
      dfiVal = dfiEval.dfiPercent;
    }

    if (dfiVal !== null) {
      const intactVal = Number(Math.max(0, 100 - dfiVal).toFixed(1));
      const updated = params.map(p => {
        const n = (p.name || '').toLowerCase();
        if (n.includes('dna fragmentation index')) {
          const isNormal = dfiEval.referenceLab === 'mayoclinic' ? dfiVal! <= 15 : dfiVal! < 15;
          return {
            ...p,
            result: String(dfiVal),
            flag: (isNormal ? 'NORMAL' : dfiVal! >= dfiEval.labSpec.highThreshold ? 'PANIC_HIGH' : 'HIGH') as TestParameter['flag']
          };
        }
        if (n.includes('intact')) {
          return {
            ...p,
            result: String(intactVal),
            flag: (intactVal < 75 ? 'LOW' : 'NORMAL') as TestParameter['flag']
          };
        }
        return p;
      });
      onUpdateParameters(updated);
    }
  };

  const handleApplyClinicalInterpretation = () => {
    const interp = `${dfiEval.clinicalSummaryEn}\n• Methodology: ${dfiEval.assayTechnique}\n• Reference Standard: ${dfiEval.labSpec.fullNameEn} (${dfiEval.labSpec.referenceText})`;
    const comment = `Fertility Potential Assessment: ${dfiEval.fertilityPotentialEn} — ${dfiEval.tierLabelAr}. ${dfiEval.clinicalSummaryAr}`;
    onUpdateProfile({
      interpretation: interp,
      interpretations: [interp],
      comment,
      comments: [comment],
      recommendedTests: dfiEval.recommendations
    });
  };

  const updateMetaField = (patch: Partial<NonNullable<TestProfile['dfiMeta']>>) => {
    onUpdateProfile({
      dfiMeta: {
        methodType: dfiEval.methodType,
        referenceLab: dfiEval.referenceLab,
        ...(profile.dfiMeta || {}),
        ...patch
      }
    });
  };

  const handleSlideImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateMetaField({ customSlideImage: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4 my-4 bg-white rounded-2xl border border-indigo-200 shadow-sm p-4 sm:p-5" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs">
            <Dna className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2 flex-wrap">
              <span>تقرير تكسير الحمض النووي للحيوانات المنوية (Sperm DNA Fragmentation Index - DFI)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              يدعم الفحص اليدوي (Manual SCD / Halosperm) والآلي (Automated SCSA / Flow Cytometry) وفق معايير LifeLabs و Cleveland Clinic و Mayo Clinic
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={handleAutoComputeFromComponents}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>حساب DFI% تلقائياً</span>
          </button>

          <button
            type="button"
            onClick={handleApplyClinicalInterpretation}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-800 hover:bg-rose-900 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>اعتماد التفسير والتوصيات تلقائياً</span>
          </button>
        </div>
      </div>

      {/* Method Type & Reference Lab Selectors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Assay Methodology Switch */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
          <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Microscope className="w-4 h-4 text-rose-700" />
            <span>طريقة الفحص (Assay Methodology):</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleMethodChange('manual')}
              className={`p-2.5 rounded-xl border text-right transition cursor-pointer flex items-center gap-2 ${
                dfiEval.methodType === 'manual'
                  ? 'bg-rose-900 text-white border-rose-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-rose-300'
              }`}
            >
              <Microscope className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">Manual (SCD / Halosperm)</div>
                <div className={`text-[10px] truncate ${dfiEval.methodType === 'manual' ? 'text-rose-200' : 'text-slate-500'}`}>
                  فحص مجهري يدوي (500 خلية)
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleMethodChange('automated')}
              className={`p-2.5 rounded-xl border text-right transition cursor-pointer flex items-center gap-2 ${
                dfiEval.methodType === 'automated'
                  ? 'bg-indigo-900 text-white border-indigo-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
              }`}
            >
              <Cpu className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">Automated (SCSA / Flow)</div>
                <div className={`text-[10px] truncate ${dfiEval.methodType === 'automated' ? 'text-indigo-200' : 'text-slate-500'}`}>
                  التدفق الخلوي الآلي (5000+ خلية)
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Reference Laboratory Protocol Switch */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
          <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-indigo-700" />
            <span>المرجعية الدولية المعتمدة (Reference Laboratory Standard):</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['lifelabs', 'cleveland', 'mayoclinic'] as DfiReferenceLab[]).map(labKey => {
              const spec = DFI_REFERENCE_LABS[labKey];
              const isSelected = dfiEval.referenceLab === labKey;
              return (
                <button
                  key={labKey}
                  type="button"
                  onClick={() => handleReferenceLabChange(labKey)}
                  className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="text-xs font-extrabold">{spec.shortName}</div>
                  <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {labKey === 'lifelabs'
                      ? '<15% | 15-25% | >30%'
                      : labKey === 'cleveland'
                      ? '<15% | 15-29% | >=30%'
                      : '<=15% | <25% | >=30%'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Clinical Details, Correlation & Optional Slide Snapshot */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
        <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <ClipboardCheck className="w-4 h-4 text-emerald-700" />
          <span>بيانات الفحص التكميلية وصورة الشريحة (مطابقة لنماذج التقارير الدولية):</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          <div className="lg:col-span-2">
            <label className="block text-[10px] font-bold text-slate-500 mb-1">Clinical Indication (داعي الفحص)</label>
            <input
              type="text"
              value={profile.dfiMeta?.clinicalIndication ?? dfiEval.clinicalIndication}
              onChange={(e) => updateMetaField({ clinicalIndication: e.target.value })}
              className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-1">Assay Sub-Technique</label>
            <select
              value={dfiEval.assayTechnique}
              onChange={(e) => updateMetaField({ assayTechnique: e.target.value })}
              className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-slate-800 font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              dir="ltr"
            >
              {dfiEval.methodType === 'manual' ? (
                <>
                  <option value="Manual Sperm Chromatin Dispersion (SCD / Halosperm® Kit)">SCD / Halosperm® Microscopy</option>
                  <option value="TUNEL Assay (Fluorescent Microscopy)">TUNEL Fluorescent Microscopy</option>
                </>
              ) : (
                <>
                  <option value="Automated SCSA® (Acridine Orange Flow Cytometry)">SCSA® Flow Cytometry</option>
                  <option value="Automated TUNEL Flow Cytometry">TUNEL Flow Cytometry</option>
                </>
              )}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-1">Concentration (M/mL)</label>
            <input
              type="text"
              placeholder="e.g. 42"
              value={profile.dfiMeta?.spermConcentration ?? ''}
              onChange={(e) => updateMetaField({ spermConcentration: e.target.value })}
              className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              dir="ltr"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Viability (%)</label>
              <input
                type="text"
                placeholder="e.g. 68"
                value={profile.dfiMeta?.spermViability ?? ''}
                onChange={(e) => updateMetaField({ spermViability: e.target.value })}
                className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-slate-800 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Suitability</label>
              <select
                value={dfiEval.sampleSuitability}
                onChange={(e) => updateMetaField({ sampleSuitability: e.target.value as 'Suitable' | 'Borderline' | 'Suboptimal' })}
                className="w-full text-[11px] bg-white border border-slate-200 rounded-lg px-1.5 py-1.5 text-slate-800 font-bold focus:outline-none"
                dir="ltr"
              >
                <option value="Suitable">Suitable</option>
                <option value="Borderline">Borderline</option>
                <option value="Suboptimal">Suboptimal</option>
              </select>
            </div>
          </div>
        </div>

        {dfiEval.methodType === 'manual' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200/70">
            <div className="text-[11px] text-slate-600">
              صورة الميكروسكوب / الشريحة (اختياري — في حال عدم الرفع يظهر مخطط مجهري توضيحي تلقائي في التقرير):
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-indigo-400 text-[11px] font-bold text-slate-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-indigo-600" />
                <span>{dfiEval.customSlideImage ? 'تغيير صورة الشريحة' : 'رفع صورة شريحة ميكروسكوب'}</span>
                <input type="file" accept="image/*" onChange={handleSlideImageUpload} className="hidden" />
              </label>
              {dfiEval.customSlideImage && (
                <button
                  type="button"
                  onClick={() => updateMetaField({ customSlideImage: undefined })}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>حذف الصورة</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Live Evaluation Banner & Quick Presets */}
      <div
        className="rounded-xl p-3.5 border flex flex-col md:flex-row md:items-center justify-between gap-3"
        style={{
          backgroundColor: dfiEval.badgeBg,
          borderColor: `${dfiEval.statusColor}44`
        }}
      >
        <div className="flex items-start gap-2.5">
          {dfiEval.tierStatus === 'normal' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: dfiEval.statusColor }} />
          ) : (
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: dfiEval.statusColor }} />
          )}
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black" style={{ color: dfiEval.statusColor }}>
                {dfiEval.tierLabelEn}
              </span>
              <span className="text-xs font-bold text-slate-700">
                — {dfiEval.tierLabelAr}
              </span>
            </div>
            <p className="text-[11px] text-slate-700 mt-1 leading-relaxed">
              {dfiEval.clinicalSummaryAr}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          <span className="text-[10px] font-bold text-slate-500 ml-1">نماذج جاهزة:</span>
          <button
            type="button"
            onClick={() => handleApplyPreset('normal')}
            className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer"
          >
            طبيعي (11%)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('moderate')}
            className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer"
          >
            متوسط (22%)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('high')}
            className="px-2.5 py-1 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-bold cursor-pointer"
          >
            مرتفع (38%)
          </button>
        </div>
      </div>

      {/* Live SVG Preview */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 overflow-hidden" dir="ltr">
        <div dangerouslySetInnerHTML={{ __html: chartSvg }} />
      </div>
    </div>
  );
};
