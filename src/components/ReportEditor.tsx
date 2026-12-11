import React, { useState } from 'react';
import { LabReport, TestProfile, TestParameter, LabStaffSignatures, ReportStatus, ComprehensivePackage, DiseaseIllustration } from '../types/lab';
import { calculateFlag, formatReferenceDisplay, runAutomaticCalculations, formatGenderAr } from '../utils/calculator';
import { COMMON_INTERPRETATIONS, STAFF_OPTIONS } from '../data/labCatalog';
import { suggestHematologicalIllustration, DISEASE_ILLUSTRATIONS } from '../data/diseaseIllustrations';
import { ColouredRangeChart } from './ColouredRangeChart';
import { FlagBadge } from './FlagBadge';
import { QuickResultPicker } from './QuickResultPicker';
import { ParameterEditModal } from './ParameterEditModal';
import { AddParameterModal } from './AddParameterModal';
import { StaffSignaturesPicker } from './StaffSignaturesPicker';
import { DiseaseIllustrationsModal } from './DiseaseIllustrationsModal';
import { OGTTEditorSection } from './OGTTEditorSection';
import { isOgttProfile } from '../utils/ogttEngine';
import { CBCEditorSection } from './CBCEditorSection';
import { DFIEditorSection } from './DFIEditorSection';
import { MedicalLibraryPicker } from './MedicalLibraryPicker';
import { isCBCProfile } from '../utils/cbcEngine';
import { isDfiProfile } from '../utils/dfiEngine';
import { useApp } from '../context/AppContext';
import { 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  BookOpen, 
  Edit2, 
  Printer, 
  Share2, 
  FileSpreadsheet, 
  Save, 
  CheckCircle2, 
  MessageSquare, 
  Layers,
  ChevronDown,
  Sparkles,
  UserCheck,
  Calculator,
  AlertCircle,
  Receipt,
  Microscope,
  User,
  X,
  Package,
  Check,
  CheckCheck,
  Clock,
  Search,
  Eye,
  ListFilter,
  RefreshCw,
  Users,
  ClipboardList,
  Download
} from 'lucide-react';

interface ReportEditorProps {
  report: LabReport;
  onUpdateReport: (updated: LabReport) => void;
  onSaveToArchive: () => void;
  onPrintPreview: () => void;
  onSendWhatsApp: () => void;
  onExportPDF?: () => void;
  onExportPPTX: () => void;
  onOpenCatalog: () => void;
  onOpenManualTest: () => void;
  onOpenInvoice?: () => void;
  onOpenIllustrationsModal?: (profileId: string) => void;
  onOpenSmartReport?: () => void;
}

export const ReportEditor: React.FC<ReportEditorProps> = ({
  report,
  onUpdateReport,
  onSaveToArchive,
  onPrintPreview,
  onSendWhatsApp,
  onExportPDF,
  onExportPPTX,
  onOpenCatalog,
  onOpenManualTest,
  onOpenInvoice,
  onOpenIllustrationsModal,
  onOpenSmartReport
}) => {
  const { packages, applyPackageToReport, reports, setSelectedReportId, syncAllDevicesNow, saveParameterNormalPermanently, openPatientSheet, staffSignatureOptions, staffMembers } = useApp();
  const [isManualSyncing, setIsManualSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<string>(report.profiles[0]?.id || '');
  const [modalParamToEdit, setModalParamToEdit] = useState<TestParameter | null>(null);
  const [modalParamProfileId, setModalParamProfileId] = useState<string>('');
  const [isAddParamModalOpen, setIsAddParamModalOpen] = useState(false);
  const [lastCalculatedInfo, setLastCalculatedInfo] = useState<string[]>([]);
  const [isPatientEditOpen, setIsPatientEditOpen] = useState(false);
  const [isPackageSelectModalOpen, setIsPackageSelectModalOpen] = useState(false);
  const [packageSearchTerm, setPackageSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'tabs' | 'all'>('tabs');
  const [activationSuccessAlert, setActivationSuccessAlert] = useState<string | null>(null);
  const [editorFeedback, setEditorFeedback] = useState<{ type: 'info' | 'warning' | 'success'; message: string } | null>(null);
  const [showMoreTools, setShowMoreTools] = useState(false);
  const [isIllustrationsModalOpen, setIsIllustrationsModalOpen] = useState(false);
  const [profileForIllustration, setProfileForIllustration] = useState<string>('');
  const [manualRecommendInput, setManualRecommendInput] = useState<string>('');
  const [investigationFilter, setInvestigationFilter] = useState<string>('');

  const showEditorFeedback = (type: 'info' | 'warning' | 'success', message: string) => {
    setEditorFeedback({ type, message });
    setTimeout(() => {
      setEditorFeedback(prev => (prev?.message === message ? null : prev));
    }, 5500);
  };

  // Curated Comprehensive Catalog for Follow-up Investigations (14 Clinical Categories & 150+ Specialized Tests)
  const RECOMMENDED_INVESTIGATIONS_CATALOG = [
    {
      category: 'Immunology & Autoimmune (المناعة والأمراض الروماتيزمية)',
      tests: [
        'ANA (Antinuclear Antibodies IFA)',
        'Anti-dsDNA (Double-Stranded DNA Quantitative)',
        'Rheumatoid Factor (RF Quantitative)',
        'Anti-CCP (Cyclic Citrullinated Peptide)',
        'Anti-Cardiolipin Antibodies (IgG & IgM)',
        'Lupus Anticoagulant (LA1 / LA2 Screen & Confirm)',
        'Anti-Neutrophil Cytoplasmic Abs (p-ANCA & c-ANCA)',
        'Anti-ENA Profile (Sm, RNP, SSA, SSB, Scl-70, Jo-1)',
        'Complement Components C3 & C4',
        'Total Serum IgE (Quantitative)',
        'ASOT (Anti-Streptolysin O Titre Quantitative)',
        'HLA-B27 Antigen Detection',
        'High-Sensitivity CRP (hs-CRP Quantitative)',
        'ESR (Erythrocyte Sedimentation Rate)'
      ]
    },
    {
      category: 'Cardiology & Cardiac Markers (القلب والأوعية الدموية وتجلط الدم)',
      tests: [
        'High-Sensitivity Troponin I (hs-cTnI Quantitative)',
        'High-Sensitivity Troponin T (hs-cTnT Quantitative)',
        'CK-MB (Creatine Kinase-MB Mass / Activity)',
        'Total CPK / Creatine Kinase',
        'NT-proBNP / BNP (Brain Natriuretic Peptide)',
        'D-Dimer Quantitative Assay',
        'Myoglobin Quantitative',
        'Plasma Homocysteine',
        'Lipoprotein-Associated Phospholipase A2 (Lp-PLA2)'
      ]
    },
    {
      category: 'Diabetes, Glycemic & Metabolic (السكر ومقاومة الإنسولين)',
      tests: [
        'HbA1c Glycated Hemoglobin (NGSP / IFCC Certified)',
        'Fasting Blood Sugar (FBS / Glucose)',
        '2-Hour Postprandial Blood Sugar (2HPP)',
        'Fasting Serum Insulin (Quantitative)',
        'HOMA-IR (Insulin Resistance Index)',
        'Serum C-Peptide (Fasting & Postprandial)',
        'Anti-GAD 65 Antibodies',
        'Anti-Islet Cell Antibodies (ICA)',
        'Oral Glucose Tolerance Test (OGTT 75g)'
      ]
    },
    {
      category: 'Lipid Profile & Atherosclerosis Risk (الدهون ومخاطر الشرايين)',
      tests: [
        'Complete Lipid Profile (Total Chol, HDL, LDL, Trig, VLDL)',
        'Direct LDL-Cholesterol',
        'Apolipoprotein A1 (Apo-A1)',
        'Apolipoprotein B (Apo-B)',
        'Lipoprotein(a) / Lp(a) Quantitative',
        'Non-HDL Cholesterol Index'
      ]
    },
    {
      category: 'Endocrinology & Thyroid Function (الغدة الدرقية والتمثيل الغذائي)',
      tests: [
        'TSH (Thyroid Stimulating Hormone 3rd Gen Ultrasensitive)',
        'Free T3 (Free Triiodothyronine)',
        'Free T4 (Free Thyroxine)',
        'Total T3 & Total T4',
        'Anti-TPO (Thyroid Peroxidase Antibodies)',
        'Anti-Thyroglobulin Antibodies (Anti-TG)',
        'Serum Thyroglobulin (TG Marker)',
        'PTH (Intact Parathyroid Hormone Quantitative)',
        'Serum Morning Cortisol (8:00 AM)',
        'Serum Evening Cortisol (4:00 PM / Midnight)',
        'Plasma ACTH (Adrenocorticotropic Hormone)'
      ]
    },
    {
      category: 'Reproductive Endocrinology & Fertility (الهرمونات التناسلية والخصوبة)',
      tests: [
        'Serum Prolactin (Ultrasensitive Quantitative)',
        'FSH (Follicle Stimulating Hormone)',
        'LH (Luteinizing Hormone)',
        'Total Serum Testosterone',
        'Free Testosterone (Bioavailable)',
        'DHEA-S (Dehydroepiandrosterone Sulfate)',
        'Serum Estradiol (E2)',
        'Serum Progesterone (Day 21 Luteal Phase)',
        'AMH (Anti-Müllerian Hormone Ovarian Reserve)',
        '17-Hydroxyprogesterone (17-OHP)',
        'Total Beta-hCG (Quantitative Tumor & Pregnancy)',
        'Semen Fluid Analysis (Manual & CASA WHO 6th)'
      ]
    },
    {
      category: 'Tumor Markers & Oncology Screening (دلالات الأورام والمسح السرطاني)',
      tests: [
        'Total PSA (Prostate Specific Antigen)',
        'Free PSA & Free/Total PSA Ratio',
        'CEA (Carcinoembryonic Antigen GI / Colon)',
        'CA 19-9 (Pancreatic & Biliary Tumor Marker)',
        'CA 125 (Ovarian Epithelial Tumor Marker)',
        'CA 15-3 (Breast Carcinoma Marker)',
        'Alpha-Fetoprotein (AFP Hepatocellular & Germ Cell)',
        'Beta-2 Microglobulin (Serum & Urine)',
        'Serum Calcitonin (Medullary Thyroid Carcinoma)',
        'Serum Free Light Chains (Free Kappa & Lambda)'
      ]
    },
    {
      category: 'Hematology, Anemia & Coagulation (أمراض الدم، الأنيميا وسيولة التجلط)',
      tests: [
        'Complete Blood Count (CBC with 5-Part Differential)',
        'Peripheral Blood Smear Examination (Morphology)',
        'Serum Ferritin (Iron Stores Quantitative)',
        'Serum Iron & Total Iron Binding Capacity (TIBC)',
        'Transferrin Saturation Index (%)',
        'Reticulocyte Count (Absolute & Percentage)',
        'Hemoglobin Electrophoresis (HPLC Method)',
        'Vitamin B12 (Active Cyanocobalamin)',
        'Serum Folate & Red Blood Cell (RBC) Folate',
        'Direct Antiglobulin Test (Direct Coombs DAT)',
        'Indirect Antiglobulin Test (Indirect Coombs IAT)',
        'G6PD Quantitative Enzyme Assay (Favism)',
        'Prothrombin Time (PT) & INR',
        'Activated Partial Thromboplastin Time (APTT)',
        'Plasma Fibrinogen (Clauss Method)',
        'Protein C & Protein S Functional Activity',
        'Antithrombin III (AT-III Activity)'
      ]
    },
    {
      category: 'Hepatology, Liver & Gastrointestinal (الكبد، المرارة والجهاز الهضمي)',
      tests: [
        'Liver Function Panel (ALT, AST, Bilirubin, Albumin, Total Protein, ALP)',
        'ALT / SGPT (Serum Alanine Aminotransferase)',
        'AST / SGOT (Serum Aspartate Aminotransferase)',
        'Total Bilirubin & Direct (Conjugated) Bilirubin',
        'Alkaline Phosphatase (ALP) & Bone Isoenzyme',
        'Gamma-Glutamyl Transferase (GGT)',
        'Serum Amylase & Lipase',
        'Stool Calprotectin (Quantitative IBD Marker)',
        'Fecal Occult Blood Test (iFOBT / FIT)',
        'H. Pylori Antigen (Stool Monoclonal Assay)',
        'Stool Routine Examination & Parasitology'
      ]
    },
    {
      category: 'Nephrology, Renal & Electrolytes (الكلى، الأملاح، وصحة المسالك)',
      tests: [
        'Kidney Function Panel (Creatinine, Urea, BUN, Uric Acid, eGFR)',
        'Serum Creatinine (Enzymatic Cleared)',
        'Blood Urea Nitrogen (BUN)',
        'Serum Uric Acid (Gout & Renal Risk)',
        'Estimated Glomerular Filtration Rate (eGFR CKD-EPI)',
        'Serum Electrolytes Panel (Na+, K+, Cl-, HCO3-)',
        'Serum Calcium (Total & Ionized)',
        'Serum Inorganic Phosphorus',
        'Serum Magnesium',
        'Urinary Albumin / Creatinine Ratio (UACR Spot)',
        '24-Hour Urine Protein & Creatinine Clearance',
        'Complete Routine Urine Analysis (Physical & Microscopic)',
        'Urine Culture & Antimicrobial Sensitivity (Quantitative)'
      ]
    },
    {
      category: 'Vitamins, Minerals & Bone Health (الفيتامينات، المعادن وصحة العظام)',
      tests: [
        '25-Hydroxy Vitamin D (Total 25-OH D2 + D3)',
        'Vitamin B12 (Active Cobalamin)',
        'Serum Zinc & Copper (Trace Elements)',
        'Serum Osteocalcin (Bone Turnover)',
        'Beta-CrossLaps (Serum CTx Bone Resorption)'
      ]
    },
    {
      category: 'Infectious Diseases & Viral Serology (الأمراض المعدية والفيروسات)',
      tests: [
        'HBsAg (Hepatitis B Surface Antigen Chemiluminescence)',
        'Anti-HBs (Hepatitis B Surface Antibody Quantitative Titre)',
        'HCV Ab (Hepatitis C Virus Antibody 4th Gen)',
        'HIV 1/2 Combo Antigen/Antibody (4th Gen)',
        'Syphilis Screening (VDRL / RPR / TPHA Confirmatory)',
        'Widal Agglutination Test (Typhoid Fever)',
        'Brucella Standard Tube Agglutination (Abortus & Melitensis)',
        'Epstein-Barr Virus (EBV VCA IgM & IgG)',
        'Cytomegalovirus (CMV IgG & IgM)',
        'Toxoplasma Gondii Antibodies (IgG, IgM & Avidity)',
        'Rubella Antibodies (IgG & IgM)'
      ]
    },
    {
      category: 'Microbiology & Cultures (المزارع البكتيرية والفحص الميكروبي)',
      tests: [
        'Urine Culture & Sensitivity (CFU/mL & MIC Antibiogram)',
        'Blood Culture & Sensitivity (Bact/ALERT Automated)',
        'Sputum Culture & Acid-Fast Bacilli (AFB Stain)',
        'Throat Swab Culture & Sensitivity',
        'Wound / Pus Swab Culture & Sensitivity'
      ]
    },
    {
      category: 'Molecular Biology & Genetic PCR (البيولوجيا الجزيئية وفحوصات PCR)',
      tests: [
        'HCV RNA Quantitative by Real-Time PCR (Viral Load IU/mL)',
        'HBV DNA Quantitative by Real-Time PCR (Viral Load IU/mL)',
        'Factor V Leiden (G1691A Mutation Analysis)',
        'Prothrombin G20210A Mutation Analysis',
        'MTHFR (C677T & A1298C Thrombophilia Gene Mutation)',
        'JAK2 V617F Quantitative Mutation (Myeloproliferative)'
      ]
    }
  ];

  // Helper for multiple clinical interpretations
  const handleAddInterpretation = (profileId: string) => {
    const prof = report.profiles.find(p => p.id === profileId);
    if (!prof) return;
    const currentList = prof.interpretations && prof.interpretations.length > 0 
      ? [...prof.interpretations] 
      : (prof.interpretation ? [prof.interpretation] : ['']);
    currentList.push('');
    handleUpdateProfile(profileId, { interpretations: currentList });
  };

  const handleUpdateInterpretationIndex = (profileId: string, index: number, val: string) => {
    const prof = report.profiles.find(p => p.id === profileId);
    if (!prof) return;
    const currentList = prof.interpretations && prof.interpretations.length > 0 
      ? [...prof.interpretations] 
      : (prof.interpretation ? [prof.interpretation] : ['']);
    currentList[index] = val;
    handleUpdateProfile(profileId, { interpretations: currentList, interpretation: currentList[0] || '' });
  };

  const handleDeleteInterpretationIndex = (profileId: string, index: number) => {
    const prof = report.profiles.find(p => p.id === profileId);
    if (!prof) return;
    const baseList = prof.interpretations && prof.interpretations.length > 0 
      ? [...prof.interpretations] 
      : (prof.interpretation ? [prof.interpretation] : []);
    const currentList = baseList.filter((_, i) => i !== index);
    handleUpdateProfile(profileId, { interpretations: currentList, interpretation: currentList[0] || '' });
  };

  // Helper for multiple technical comments
  const handleAddComment = (profileId: string) => {
    const prof = report.profiles.find(p => p.id === profileId);
    if (!prof) return;
    const currentList = prof.comments && prof.comments.length > 0 
      ? [...prof.comments] 
      : (prof.comment ? [prof.comment] : ['']);
    currentList.push('');
    handleUpdateProfile(profileId, { comments: currentList });
  };

  const handleUpdateCommentIndex = (profileId: string, index: number, val: string) => {
    const prof = report.profiles.find(p => p.id === profileId);
    if (!prof) return;
    const currentList = prof.comments && prof.comments.length > 0 
      ? [...prof.comments] 
      : (prof.comment ? [prof.comment] : ['']);
    currentList[index] = val;
    handleUpdateProfile(profileId, { comments: currentList, comment: currentList[0] || '' });
  };

  const handleDeleteCommentIndex = (profileId: string, index: number) => {
    const prof = report.profiles.find(p => p.id === profileId);
    if (!prof) return;
    const baseList = prof.comments && prof.comments.length > 0 
      ? [...prof.comments] 
      : (prof.comment ? [prof.comment] : []);
    const currentList = baseList.filter((_, i) => i !== index);
    handleUpdateProfile(profileId, { comments: currentList, comment: currentList[0] || '' });
  };

  // Helper for recommended follow-up investigations
  const handleToggleRecommendedTest = (profileId: string, testName: string) => {
    const prof = report.profiles.find(p => p.id === profileId);
    if (!prof) return;
    const current = prof.recommendedTests || [];
    const exists = current.includes(testName);
    const updated = exists ? current.filter(t => t !== testName) : [...current, testName];
    handleUpdateProfile(profileId, { recommendedTests: updated });
  };

  const handleAddManualRecommendedTest = (profileId: string) => {
    if (!manualRecommendInput.trim()) return;
    const prof = report.profiles.find(p => p.id === profileId);
    if (!prof) return;
    const current = prof.recommendedTests || [];
    if (!current.includes(manualRecommendInput.trim())) {
      handleUpdateProfile(profileId, { recommendedTests: [...current, manualRecommendInput.trim()] });
    }
    setManualRecommendInput('');
  };

  const handleRemoveRecommendedTest = (profileId: string, testName: string) => {
    const prof = report.profiles.find(p => p.id === profileId);
    if (!prof) return;
    const current = prof.recommendedTests || [];
    handleUpdateProfile(profileId, { recommendedTests: current.filter(t => t !== testName) });
  };

  // Activate & Verify Report
  const handleActivateReport = () => {
    const nowIso = new Date().toISOString();
    onUpdateReport({
      ...report,
      status: 'verified',
      patient: {
        ...report.patient,
        reportingDate: nowIso,
        sampleDate: report.patient.sampleDate || report.createdAt || nowIso
      },
      updatedAt: nowIso
    });
    setActivationSuccessAlert('✅ تم تفعيل واعتماد التقرير بنجاح وتحديث تاريخ الطباعة والتسليم تلقائياً!');
    setTimeout(() => setActivationSuccessAlert(null), 6000);
  };

  // Apply Package Directly to Report
  const handleApplyPackageDirectly = (pkg: ComprehensivePackage) => {
    applyPackageToReport(report.id, pkg);
    setIsPackageSelectModalOpen(false);
    setActivationSuccessAlert(`تم تطبيق باقة "${pkg.titleAr}" وتفريغ كافة جداولها وفحوصاتها بالتقرير بنجاح!`);
    setTimeout(() => setActivationSuccessAlert(null), 6000);
  };

  // Run Auto Calculations across all profiles in report
  const handleRunAllAutoCalc = () => {
    let allApplied: string[] = [];
    const updatedProfiles = report.profiles.map(prof => {
      const res = runAutomaticCalculations(prof.parameters, {
        age: report.patient.age,
        gender: report.patient.gender
      });
      if (res.calculationsApplied.length > 0) {
        allApplied = [...allApplied, ...res.calculationsApplied];
        return { ...prof, parameters: res.updatedParams };
      }
      return prof;
    });

    if (allApplied.length > 0) {
      onUpdateReport({ ...report, profiles: updatedProfiles, updatedAt: new Date().toISOString() });
      setLastCalculatedInfo(Array.from(new Set(allApplied)));
    } else {
      showEditorFeedback('warning', 'لم يتم العثور على قيم كافية لحساب المعادلات (مثل نتائج CBC، السكر والأنسولين، أو الدهون).');
    }
  };

  // Update patient field directly (syncing phlebotomist, visit coordinator & responsibleDoctor with report.staff)
  const handleUpdatePatient = (updates: Partial<typeof report.patient>) => {
    const staffPatch: Partial<LabStaffSignatures> = {};
    if (updates.phlebotomist !== undefined) {
      staffPatch.phlebotomist = updates.phlebotomist;
      staffPatch.showPhlebotomist = updates.phlebotomist.trim() !== '';
    }
    if (updates.visitSpecialist !== undefined) {
      staffPatch.visitCoordinator = updates.visitSpecialist;
      staffPatch.showVisitCoordinator = updates.visitSpecialist.trim() !== '';
    }
    if (updates.responsibleDoctor !== undefined && updates.responsibleDoctor.trim()) {
      staffPatch.pathologist = updates.responsibleDoctor;
    }
    onUpdateReport({
      ...report,
      patient: {
        ...report.patient,
        ...updates
      },
      ...(Object.keys(staffPatch).length > 0
        ? { staff: { ...report.staff, ...staffPatch } }
        : {}),
      updatedAt: new Date().toISOString()
    });
  };

  // Update profile field
  const handleUpdateProfile = (profileId: string, updates: Partial<TestProfile>) => {
    const updatedProfiles = report.profiles.map(p => {
      if (p.id === profileId) {
        return { ...p, ...updates };
      }
      return p;
    });
    onUpdateReport({ ...report, profiles: updatedProfiles, updatedAt: new Date().toISOString() });
  };

  // Add new empty profile
  const handleAddNewProfile = () => {
    const newProfId = `prof-${Date.now()}`;
    const newProfile: TestProfile = {
      id: newProfId,
      profileCode: 'CUSTOM',
      titleEn: 'New Diagnostic Profile',
      titleAr: 'بروفايل تشخيصي جديد',
      category: 'General',
      sampleType: 'Serum',
      parameters: [
        {
          id: `param-${Date.now()}`,
          name: 'New Test Parameter',
          result: '',
          unit: '',
          flag: '',
          textReference: ''
        }
      ]
    };
    onUpdateReport({
      ...report,
      profiles: [...report.profiles, newProfile],
      updatedAt: new Date().toISOString()
    });
    setActiveProfileTab(newProfId);
  };

  // Quick inline parameter add
  const handleQuickAddParameter = (profileId: string) => {
    const newParam: TestParameter = {
      id: `param-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: 'New Test',
      result: '',
      unit: '',
      flag: '',
      minNormal: undefined,
      maxNormal: undefined,
      textReference: '',
      method: ''
    };
    const updatedProfiles = report.profiles.map(prof => {
      if (prof.id === profileId) {
        return {
          ...prof,
          parameters: [...prof.parameters, newParam]
        };
      }
      return prof;
    });
    onUpdateReport({ ...report, profiles: updatedProfiles, updatedAt: new Date().toISOString() });
  };

  // Move profile up / down
  const handleMoveProfile = (index: number, direction: 'up' | 'down') => {
    const newProfiles = [...report.profiles];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newProfiles.length) return;

    const temp = newProfiles[index];
    newProfiles[index] = newProfiles[targetIdx];
    newProfiles[targetIdx] = temp;

    onUpdateReport({ ...report, profiles: newProfiles, updatedAt: new Date().toISOString() });
  };

  // Delete profile
  const handleDeleteProfile = (profileId: string) => {
    if (report.profiles.length <= 1) {
      showEditorFeedback('warning', 'يجب أن يحتوي التقرير على فحص واحد على الأقل.');
      return;
    }
    const filtered = report.profiles.filter(p => p.id !== profileId);
    onUpdateReport({ ...report, profiles: filtered, updatedAt: new Date().toISOString() });
    if (activeProfileTab === profileId) {
      setActiveProfileTab(filtered[0]?.id || '');
    }
  };

  // Trigger Automatic Calculations on active profile or across report
  const handleRunAutoCalc = (profileId: string) => {
    const currentProf = report.profiles.find(p => p.id === profileId);
    if (!currentProf) return;

    const { updatedParams, calculationsApplied } = runAutomaticCalculations(
      currentProf.parameters,
      { age: report.patient.age, gender: report.patient.gender }
    );

    if (calculationsApplied.length > 0) {
      const updatedProfiles = report.profiles.map(p => {
        if (p.id === profileId) {
          return { ...p, parameters: updatedParams };
        }
        return p;
      });
      onUpdateReport({ ...report, profiles: updatedProfiles, updatedAt: new Date().toISOString() });
      setLastCalculatedInfo(calculationsApplied);
    } else {
      showEditorFeedback('info', 'تم فحص البارامترات: لم يتم العثور على قيم جديدة بحاجة لحساب أو القيم المدخلة غير كافية.');
    }
  };

  // Update single parameter
  const handleUpdateParameter = (
    profileId: string,
    paramId: string,
    updates: Partial<TestParameter>,
    savePermanently?: boolean
  ) => {
    let affectedParamName = '';
    const updatedProfiles = report.profiles.map(prof => {
      const hasParam = prof.parameters.some(param => param.id === paramId);
      if (prof.id === profileId || hasParam) {
        let updatedParams = prof.parameters.map(param => {
          if (param.id === paramId) {
            affectedParamName = param.name;
            const merged = { ...param, ...updates };
            // Recalculate flag if result or ranges changed
            if (updates.result !== undefined || updates.minNormal !== undefined || updates.maxNormal !== undefined || updates.textReference !== undefined) {
              merged.flag = calculateFlag(merged.result, merged.minNormal, merged.maxNormal, merged.panicLow, merged.panicHigh, {
                textReference: merged.textReference,
                name: merged.name,
                profileCode: prof.profileCode
              });
            }
            return merged;
          }
          return param;
        });

        // If a result was entered/changed, automatically evaluate dependent clinical calculations!
        if (updates.result !== undefined && updates.result.trim() !== '') {
          const autoRes = runAutomaticCalculations(updatedParams, { age: report.patient.age, gender: report.patient.gender });
          if (autoRes.calculationsApplied.length > 0) {
            updatedParams = autoRes.updatedParams;
            setLastCalculatedInfo(autoRes.calculationsApplied);
          }
        }

        return { ...prof, parameters: updatedParams };
      }
      return prof;
    });

    onUpdateReport({ ...report, profiles: updatedProfiles, updatedAt: new Date().toISOString() });

    // Save permanently to catalog and templates if requested
    if (savePermanently && saveParameterNormalPermanently && (updates.minNormal !== undefined || updates.maxNormal !== undefined || updates.textReference !== undefined || updates.unit !== undefined)) {
      saveParameterNormalPermanently({
        name: updates.name || affectedParamName,
        code: (updates as any).code,
        minNormal: updates.minNormal,
        maxNormal: updates.maxNormal,
        textReference: updates.textReference,
        unit: updates.unit,
        panicLow: updates.panicLow,
        panicHigh: updates.panicHigh,
        method: updates.method
      });
    }
  };

  // Add new parameter to current profile
  const handleAddParameterToCurrentProfile = (newParam: Omit<TestParameter, 'id' | 'result' | 'flag'>) => {
    const paramWithId: TestParameter = {
      ...newParam,
      id: `param-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      result: '',
      flag: ''
    };

      if (report.profiles.length === 0) {
    const newProfileId = `prof-${Date.now()}`;
    const newProfile: TestProfile = {
      id: newProfileId,
      profileCode: 'CUSTOM',
      titleEn: 'New Diagnostic Profile',
      titleAr: 'بروفايل تشخيصي جديد',
      category: 'General',
      sampleType: 'Serum',
      parameters: [paramWithId]
    };
    onUpdateReport({ ...report, profiles: [newProfile], updatedAt: new Date().toISOString() });
    setActiveProfileTab(newProfileId);
    return;
  }

  // التبويب النشط قد يشير لبروفايل تقرير آخر — نرجع لأول بروفايل متاح
  const targetProfileId = report.profiles.some(prof => prof.id === activeProfileTab)
    ? activeProfileTab
    : report.profiles[0].id;
  const updatedProfiles = report.profiles.map(prof => {
    if (prof.id === targetProfileId) {
      return {
        ...prof,
        parameters: [...prof.parameters, paramWithId]
      };
    }
    return prof;
  });

  onUpdateReport({ ...report, profiles: updatedProfiles, updatedAt: new Date().toISOString() });
  setActiveProfileTab(targetProfileId);
};

  // Move parameter up / down inside profile
  const handleMoveParameter = (profileId: string, paramIndex: number, direction: 'up' | 'down') => {
    const updatedProfiles = report.profiles.map(prof => {
      if (prof.id === profileId) {
        const params = [...prof.parameters];
        const targetIdx = direction === 'up' ? paramIndex - 1 : paramIndex + 1;
        if (targetIdx < 0 || targetIdx >= params.length) return prof;
        const temp = params[paramIndex];
        params[paramIndex] = params[targetIdx];
        params[targetIdx] = temp;
        return { ...prof, parameters: params };
      }
      return prof;
    });
    onUpdateReport({ ...report, profiles: updatedProfiles, updatedAt: new Date().toISOString() });
  };

  // Delete single parameter
  const handleDeleteParameter = (profileId: string, paramId: string) => {
    const updatedProfiles = report.profiles.map(prof => {
      if (prof.id === profileId) {
        return {
          ...prof,
          parameters: prof.parameters.filter(p => p.id !== paramId)
        };
      }
      return prof;
    });
    onUpdateReport({ ...report, profiles: updatedProfiles, updatedAt: new Date().toISOString() });
  };

  // Staff updates
  const handleStaffChange = <K extends keyof LabStaffSignatures>(key: K, val: string) => {
    onUpdateReport({
      ...report,
      staff: {
        ...report.staff,
        [key]: val
      },
      updatedAt: new Date().toISOString()
    });
  };

  const currentProfile = report.profiles.find(p => p.id === activeProfileTab) || report.profiles[0];
  const currentProfileIdx = report.profiles.findIndex(p => p.id === (currentProfile?.id || ''));
  const profilesToRender = viewMode === 'all' ? report.profiles : (currentProfile ? [currentProfile] : []);

  return (
    <div className="space-y-6">
      {/* Patient Switcher & Instant Cloud Sync Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white rounded-xl p-3 shadow-md border border-rose-900/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <Users className="w-4 h-4 text-rose-300" />
            <span className="text-xs font-bold text-slate-200">تبديل الحالة / المريض:</span>
          </div>

          <select
            value={report.id}
            onChange={(e) => {
              const selected = reports.find(r => r.id === e.target.value);
              if (selected) {
                setSelectedReportId(selected.id);
              }
            }}
            className="text-xs font-bold bg-slate-800 text-white border border-slate-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-rose-500 max-w-[320px] truncate cursor-pointer"
            title="اختيار مريض مباشرة للانتقال لتقريره وإدخال النتائج دون الحاجة للخروج من الشاشة"
          >
            {[...reports]
              .sort((a, b) => (a.patient?.fullName || '').localeCompare(b.patient?.fullName || '', 'ar', { sensitivity: 'base' }))
              .map((r) => (
                <option key={r.id} value={r.id} className="bg-slate-900 text-white">
                  {r.patient.fullName} — [{r.patient.labNumber || r.patient.barcode || r.reportNumber}] ({r.profiles?.map(p => p.titleAr || p.titleEn).filter(Boolean).join(', ') || 'فحوصات'})
                </option>
              ))}
          </select>

          <span className="text-xs font-mono bg-rose-900/50 text-rose-200 px-2.5 py-1 rounded-md border border-rose-700/50">
            إجمالي الحالات: {reports.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isManualSyncing}
            onClick={async () => {
              setIsManualSyncing(true);
              setSyncMessage('جاري سحب الحالات المسجلة من الموبايل والاستقبال...');
              try {
                const res = await syncAllDevicesNow();
                if (res.success) {
                  setSyncMessage(`تمت المزامنة بنجاح! تم فحص وتحديث ${res.reportsCount || reports.length} حالة في النظام.`);
                } else {
                  setSyncMessage(res.message || 'البيانات محدثة مع السحابة.');
                }
              } catch {
                setSyncMessage('تعذر سحب البيانات السحابية — تأكد من الاتصال بالإنترنت.');
              } finally {
                setTimeout(() => {
                  setIsManualSyncing(false);
                  setSyncMessage(null);
                }, 4000);
              }
            }}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer shadow-sm ${
              isManualSyncing
                ? 'bg-blue-600 text-white'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'
            }`}
            title="سحب فوري لكافة الحجوزات والحالات المحجوزة من الموبايل أو أجهزة الاستقبال الأخرى"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isManualSyncing ? 'animate-spin' : ''}`} />
            <span>{isManualSyncing ? 'جاري السحب...' : 'مزامنة الحالات'}</span>
          </button>
        </div>
      </div>

      {syncMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-xs">
          <CheckCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {editorFeedback && (
        <div className={`p-3 rounded-xl text-xs font-bold flex items-center justify-between gap-2 border shadow-xs ${
          editorFeedback.type === 'success'
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
            : editorFeedback.type === 'warning'
            ? 'bg-amber-50 border-amber-300 text-amber-950'
            : 'bg-blue-50 border-blue-200 text-blue-900'
        }`}>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{editorFeedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setEditorFeedback(null)}
            className="text-slate-500 hover:text-slate-800 px-1.5 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Streamlined Top Action Ribbon */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm sticky top-28 z-30 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Primary Clinical Workflow Controls */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500">الحالة:</span>
              <select
                value={report.status}
                onChange={(e) => {
                  const newStatus = e.target.value as ReportStatus;
                  const nowIso = new Date().toISOString();
                  const isVerifiedOrReleased = newStatus === 'verified' || newStatus === 'released';
                  onUpdateReport({
                    ...report,
                    status: newStatus,
                    patient: {
                      ...report.patient,
                      reportingDate: isVerifiedOrReleased ? nowIso : (report.patient.reportingDate || nowIso),
                      sampleDate: report.patient.sampleDate || report.createdAt || nowIso
                    },
                    updatedAt: nowIso
                  });
                }}
                className={`text-xs font-bold px-3 py-2 rounded-xl border focus:outline-none cursor-pointer ${
                  report.status === 'released'
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                    : report.status === 'verified'
                    ? 'bg-blue-50 text-blue-900 border-blue-300'
                    : report.status === 'medical_review'
                    ? 'bg-orange-50 text-orange-900 border-orange-300'
                    : 'bg-amber-50 text-amber-900 border-amber-300'
                }`}
              >
                <option value="draft">مسودة (Draft)</option>
                <option value="in_progress">قيد الفحص (In Progress)</option>
                <option value="medical_review">مراجعة طبية (إدخال جزئي)</option>
                <option value="verified">معتمد وموقع (Verified)</option>
                <option value="released">تم الإصدار النهائي</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleActivateReport}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-black shadow-xs transition-colors cursor-pointer"
              title="اعتماد التقرير وتحديث تاريخ الإصدار تلقائياً"
            >
              <CheckCheck className="w-4 h-4 text-emerald-200" />
              <span>اعتماد التقرير</span>
            </button>

            <button
              type="button"
              onClick={onSaveToArchive}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-900 hover:bg-rose-800 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>حفظ</span>
            </button>
          </div>

          {/* Primary Output & Tools Drawer Trigger */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => openPatientSheet(report)}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-rose-200 border border-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              title="طباعة ورقة عمل الحالة للمعمل (Patient Sheet A4)"
            >
              <ClipboardList className="w-3.5 h-3.5 text-rose-300" />
              <span>Patient Sheet</span>
            </button>

            <button
              type="button"
              onClick={onPrintPreview}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-red-800 to-rose-700 hover:from-red-700 hover:to-rose-600 text-white text-xs font-black rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>معاينة وطباعة (A4)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMoreTools(prev => !prev)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                showMoreTools
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              <span>أدوات وتصدير</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMoreTools ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Collapsible Secondary Tools Drawer */}
        {showMoreTools && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/80 -mx-3.5 -mb-3.5 px-3.5 py-2.5 rounded-b-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPackageSelectModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-amber-50 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                <Package className="w-3.5 h-3.5 text-amber-700" />
                <span>{report.packageApplied ? `باقة: ${report.packageApplied.code}` : 'تطبيق باقة شاملة'}</span>
              </button>

              <div className="flex items-center bg-white p-0.5 rounded-lg border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('tabs')}
                  className={`px-2.5 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                    viewMode === 'tabs' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  عرض بالتبويب
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('all')}
                  className={`px-2.5 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                    viewMode === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  سرد كافة الجداول
                </button>
              </div>

              <button
                type="button"
                onClick={() => onUpdateReport({ ...report, attachInvoiceToReport: !(report.attachInvoiceToReport !== false), updatedAt: new Date().toISOString() })}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  report.attachInvoiceToReport !== false
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                    : 'bg-white text-slate-600 border-slate-300'
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>{report.attachInvoiceToReport !== false ? 'الفاتورة بآخر التقرير ✓' : 'إرفاق الفاتورة: معطل'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenInvoice && (
                <button
                  type="button"
                  onClick={onOpenInvoice}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  <Receipt className="w-3.5 h-3.5 text-amber-400" />
                  <span>فاتورة وإيصال مالي</span>
                </button>
              )}

              <button
                type="button"
                onClick={onSendWhatsApp}
                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>واتساب</span>
              </button>

              {onExportPDF && (
                <button
                  type="button"
                  onClick={onExportPDF}
                  className="flex items-center gap-1 px-3 py-1.5 bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>حفظ PDF</span>
                </button>
              )}

              <button
                type="button"
                onClick={onExportPPTX}
                className="flex items-center gap-1 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>PowerPoint</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Patient Demographics & Report Data Management Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-900 to-rose-700 text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-400 font-bold">بيانات المريض بالتقرير:</span>
                <h3 className="text-base font-extrabold text-slate-900">{report.patient.fullName}</h3>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-900 border border-rose-200">
                  {report.patient.labNumber}
                </span>
                <span className="text-xs text-slate-600 font-bold">
                  ({report.patient.age} {report.patient.ageUnit === 'years' ? 'سنة' : report.patient.ageUnit === 'months' ? 'شهر' : 'يوم'} / {formatGenderAr(report.patient.gender)})
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5 flex-wrap">
                <span>الطبيب: <strong className="text-slate-700">{report.patient.referringDoctorTitle === 'Herself' || report.patient.referringDoctorTitle === 'Himself' ? 'طلب فحص ذاتي' : `${report.patient.referringDoctorTitle} ${report.patient.referringDoctorName || ''}`}</strong></span>
                <span>•</span>
                <span>تاريخ السحب: <strong className="font-mono text-slate-700">{report.patient.sampleDate ? new Date(report.patient.sampleDate).toLocaleDateString('en-GB') : 'غير محدد'}</strong></span>
                <span>•</span>
                <span>الهاتف: <strong className="font-mono text-slate-700">{report.patient.phone}</strong></span>
                {(report.staff?.showPhlebotomist !== false && (report.staff?.phlebotomist || report.patient.phlebotomist)) && (
                  <>
                    <span>•</span>
                    <span>القائم بالسحب: <strong className="text-slate-700">{report.staff?.phlebotomist || report.patient.phlebotomist}</strong></span>
                  </>
                )}
                {(report.staff?.showVisitCoordinator !== false && (report.staff?.visitCoordinator || report.patient.visitSpecialist)) && (
                  <>
                    <span>•</span>
                    <span>مسؤول الزيارة: <strong className="text-slate-700">{report.staff?.visitCoordinator || report.patient.visitSpecialist}</strong></span>
                  </>
                )}
                {(report.patient.clinicalDiagnosis || report.patient.clinicalHistory) && (
                  <>
                    <span>•</span>
                    <span className="bg-rose-50 text-rose-900 border border-rose-200 px-2 py-0.5 rounded font-bold">
                      التشخيص: {report.patient.clinicalDiagnosis || report.patient.clinicalHistory}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPatientEditOpen(prev => !prev)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
                isPatientEditOpen
                  ? 'bg-rose-900 text-white shadow-rose-900/30'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
              }`}
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>{isPatientEditOpen ? 'إغلاق نافذة التعديل' : 'تعديل أو حذف أي بند في بيانات المريض'}</span>
            </button>
          </div>
        </div>

        {/* Expandable Full Patient Data Editor */}
        {isPatientEditOpen && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-rose-900 flex items-center gap-1.5">
                <span>تعديل وحذف أي بند في بيانات المريض:</span>
              </span>
              <span className="text-[11px] text-slate-500">كافة التعديلات تظهر فوراً في التقرير والطباعة</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
              {/* Patient Full Name */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">اسم المريض بالكامل:</label>
                <input
                  type="text"
                  value={report.patient.fullName}
                  onChange={(e) => handleUpdatePatient({ fullName: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-bold"
                />
              </div>

              {/* Age and Unit */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">السن والوحدة:</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="0"
                    value={report.patient.age}
                    onChange={(e) => handleUpdatePatient({ age: Number(e.target.value) || 0 })}
                    className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-mono font-bold"
                  />
                  <select
                    value={report.patient.ageUnit}
                    onChange={(e) => handleUpdatePatient({ ageUnit: e.target.value as any })}
                    className="flex-1 px-2 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-bold"
                  >
                    <option value="years">سنوات</option>
                    <option value="months">شهور</option>
                    <option value="days">أيام</option>
                  </select>
                </div>
              </div>

              {/* Gender */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">النوع:</label>
                <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => handleUpdatePatient({ gender: 'male' })}
                    className={`py-1 text-center font-bold rounded-md transition-all text-[11px] ${
                      report.patient.gender === 'male' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    ذكر (Male)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdatePatient({ gender: 'female' })}
                    className={`py-1 text-center font-bold rounded-md transition-all text-[11px] ${
                      report.patient.gender === 'female' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    أنثى (Female)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdatePatient({ gender: 'child' })}
                    className={`py-1 text-center font-bold rounded-md transition-all text-[11px] ${
                      report.patient.gender === 'child' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    أطفال (Child)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdatePatient({ gender: 'newborn' })}
                    className={`py-1 text-center font-bold rounded-md transition-all text-[11px] ${
                      report.patient.gender === 'newborn' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    حديثي الولادة (Newborn)
                  </button>
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">الهاتف / واتساب:</label>
                <input
                  type="text"
                  value={report.patient.phone}
                  onChange={(e) => handleUpdatePatient({ phone: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-mono"
                />
              </div>

              {/* Lab Number */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">رقم المعمل (Lab No.):</label>
                <input
                  type="text"
                  value={report.patient.labNumber}
                  onChange={(e) => handleUpdatePatient({ labNumber: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-mono font-bold"
                />
              </div>

              {/* Barcode */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">الباركود (Barcode):</label>
                <input
                  type="text"
                  value={report.patient.barcode}
                  onChange={(e) => handleUpdatePatient({ barcode: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-mono font-bold"
                />
              </div>

              {/* Referring Doctor Title & Name */}
              <div className="space-y-1 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700">الطبيب المعالج / جهة التحويل:</label>
                  <button
                    type="button"
                    onClick={() => handleUpdatePatient({ referringDoctorTitle: 'Herself', referringDoctorName: '' })}
                    className="text-[11px] text-rose-600 hover:text-rose-800 font-bold"
                  >
                    حذف الطبيب (طلب فحص ذاتي)
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={report.patient.referringDoctorTitle}
                    onChange={(e) => handleUpdatePatient({ referringDoctorTitle: e.target.value as any })}
                    className="w-32 px-2 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-bold"
                  >
                    <option value="Prof. Dr.">أ.د / Prof. Dr.</option>
                    <option value="Dr.">د / Dr.</option>
                    <option value="Herself">طلب فحص ذاتي (Self-Request)</option>
                    <option value="Custom">أخرى</option>
                  </select>
                  <input
                    type="text"
                    placeholder="اسم الطبيب المعالج"
                    value={report.patient.referringDoctorName}
                    onChange={(e) => handleUpdatePatient({ referringDoctorName: e.target.value })}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-bold"
                  />
                </div>
              </div>

              {/* Sample Date */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">تاريخ سحب العينة:</label>
                <input
                  type="datetime-local"
                  value={report.patient.sampleDate ? report.patient.sampleDate.substring(0, 16) : ''}
                  onChange={(e) => handleUpdatePatient({ sampleDate: e.target.value ? new Date(e.target.value).toISOString() : new Date().toISOString() })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-mono text-xs"
                />
              </div>

              {/* Reporting Date */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">تاريخ تسليم النتيجة:</label>
                <input
                  type="datetime-local"
                  value={report.patient.reportingDate ? report.patient.reportingDate.substring(0, 16) : ''}
                  onChange={(e) => handleUpdatePatient({ reportingDate: e.target.value ? new Date(e.target.value).toISOString() : new Date().toISOString() })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-mono text-xs"
                />
              </div>

              {/* Fasting Hours */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700">ساعات الصيام:</label>
                  {report.patient.fastingHours !== undefined && (
                    <button
                      type="button"
                      onClick={() => handleUpdatePatient({ fastingHours: undefined })}
                      className="text-[11px] text-red-600 hover:text-red-800 font-bold"
                    >
                      حذف البند
                    </button>
                  )}
                </div>
                <input
                  type="number"
                  min="0"
                  placeholder="عدد ساعات الصيام (اختياري)"
                  value={report.patient.fastingHours ?? ''}
                  onChange={(e) => handleUpdatePatient({ fastingHours: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-mono"
                />
              </div>

              {/* Phlebotomist (القائم بالسحب) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={report.staff?.showPhlebotomist !== false}
                      onChange={(e) => onUpdateReport({
                        ...report,
                        staff: { ...report.staff, showPhlebotomist: e.target.checked },
                        updatedAt: new Date().toISOString()
                      })}
                      className="w-3.5 h-3.5 accent-teal-700 rounded cursor-pointer"
                      title="تفعيل ظهور القائم بالسحب في التقرير"
                    />
                    <span>القائم بالسحب (تفعيل بالتقرير):</span>
                  </label>
                  {(report.staff?.phlebotomist || report.patient.phlebotomist) && (
                    <button
                      type="button"
                      onClick={() => handleUpdatePatient({ phlebotomist: '' })}
                      className="text-[11px] text-red-600 hover:text-red-800 font-bold cursor-pointer"
                    >
                      حذف
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  list="rt-phlebotomist-options"
                  placeholder="اسم القائم بالسحب..."
                  value={report.staff?.phlebotomist !== undefined ? report.staff.phlebotomist : (report.patient.phlebotomist || '')}
                  onChange={(e) => handleUpdatePatient({ phlebotomist: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:border-teal-600 focus:outline-none font-bold"
                />
                <datalist id="rt-phlebotomist-options">
                  {(staffSignatureOptions.phlebotomists || []).map(p => (
                    <option key={p.id} value={p.name} />
                  ))}
                </datalist>
              </div>

              {/* Visit Coordinator (مسؤول الزيارة) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={report.staff?.showVisitCoordinator !== false}
                      onChange={(e) => onUpdateReport({
                        ...report,
                        staff: { ...report.staff, showVisitCoordinator: e.target.checked },
                        updatedAt: new Date().toISOString()
                      })}
                      className="w-3.5 h-3.5 accent-amber-700 rounded cursor-pointer"
                      title="تفعيل ظهور مسؤول الزيارة في التقرير"
                    />
                    <span>مسؤول الزيارة (تفعيل بالتقرير):</span>
                  </label>
                  {(report.staff?.visitCoordinator || report.patient.visitSpecialist) && (
                    <button
                      type="button"
                      onClick={() => handleUpdatePatient({ visitSpecialist: '' })}
                      className="text-[11px] text-red-600 hover:text-red-800 font-bold cursor-pointer"
                    >
                      حذف
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  list="rt-visit-coordinator-options"
                  placeholder="اسم مسؤول الزيارة..."
                  value={report.staff?.visitCoordinator !== undefined ? report.staff.visitCoordinator : (report.patient.visitSpecialist || '')}
                  onChange={(e) => handleUpdatePatient({ visitSpecialist: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:border-amber-600 focus:outline-none font-bold"
                />
                <datalist id="rt-visit-coordinator-options">
                  {(staffSignatureOptions.visitCoordinators || []).map(v => (
                    <option key={v.id} value={v.name} />
                  ))}
                </datalist>
              </div>

              {/* موظف الاستقبال (Receptionist) */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">موظف الاستقبال:</label>
                <input
                  type="text"
                  list="rt-receptionist-options"
                  placeholder="اسم موظف الاستقبال..."
                  value={report.patient.receptionistName || ''}
                  onChange={(e) => handleUpdatePatient({ receptionistName: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-bold"
                />
                <datalist id="rt-receptionist-options">
                  {(staffMembers || [])
                    .filter(s => s.isActive && (s.role === 'receptionist' || s.role === 'admin' || s.role === 'accountant'))
                    .map(s => (
                      <option key={s.id} value={s.name} />
                    ))}
                </datalist>
              </div>

              {/* الطبيب المسؤول (Responsible Doctor) */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">الطبيب المسؤول:</label>
                <input
                  type="text"
                  list="rt-responsible-doctor-options"
                  placeholder="الطبيب المسؤول..."
                  value={report.patient.responsibleDoctor || report.staff?.pathologist || ''}
                  onChange={(e) => handleUpdatePatient({ responsibleDoctor: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-bold"
                />
                <datalist id="rt-responsible-doctor-options">
                  {(staffSignatureOptions.consultants || []).map(d => (
                    <option key={d.id} value={d.name} />
                  ))}
                </datalist>
              </div>

              {/* Clinical Diagnosis / Indication */}
              <div className="space-y-1 lg:col-span-4 bg-rose-50/50 p-3 rounded-xl border border-rose-200">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-rose-950 flex items-center gap-1.5">
                    <span>التشخيص الإكلينيكي بالتقرير (Clinical Diagnosis / Indication):</span>
                    <span className="text-[10px] text-rose-700 font-semibold">(يظهر في هيدر التقرير المطبوع)</span>
                  </label>
                  {(report.patient.clinicalDiagnosis || report.patient.clinicalHistory) && (
                    <button
                      type="button"
                      onClick={() => handleUpdatePatient({ clinicalDiagnosis: '', clinicalHistory: '' })}
                      className="text-[11px] text-red-600 hover:text-red-800 font-bold cursor-pointer"
                    >
                      حذف التشخيص
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="مثال: Microcytic Hypochromic Anemia, Type 2 Diabetes Mellitus, Dyslipidemia, Routine Wellness..."
                  value={report.patient.clinicalDiagnosis || report.patient.clinicalHistory || ''}
                  onChange={(e) => handleUpdatePatient({ clinicalDiagnosis: e.target.value, clinicalHistory: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:border-rose-600 focus:outline-none font-bold text-slate-900 bg-white"
                />
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[10px] text-slate-500 font-semibold">اقتراحات سريعة:</span>
                  {[
                    'Microcytic Hypochromic Anemia',
                    'Iron Deficiency Anemia (IDA)',
                    'Beta Thalassemia Trait',
                    'Type 2 Diabetes Mellitus (T2DM)',
                    'Dyslipidemia & Atherosclerosis Risk',
                    'Thyroid Dysfunction (Hypo/Hyperthyroidism)',
                    'Suspected Bacterial Sepsis',
                    'Routine Comprehensive Health Checkup'
                  ].map((diag) => (
                    <button
                      key={diag}
                      type="button"
                      onClick={() => handleUpdatePatient({ clinicalDiagnosis: diag, clinicalHistory: diag })}
                      className="text-[10px] bg-white hover:bg-rose-100 text-rose-900 border border-rose-200 px-2 py-0.5 rounded cursor-pointer transition-colors"
                    >
                      + {diag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Activation Success Alert */}
      {activationSuccessAlert && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-4 rounded-2xl shadow-md flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
            <span className="font-extrabold text-sm">{activationSuccessAlert}</span>
          </div>
          <button
            type="button"
            onClick={() => setActivationSuccessAlert(null)}
            className="p-1 text-emerald-200 hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Package Applied Banner / Package Quick Selector */}
      {report.packageApplied ? (
        <div className="bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-amber-500/10 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Package className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-200 text-amber-900 border border-amber-300">
                    باقة الفحص الطبي المطبقة
                  </span>
                  <span className="font-mono font-bold text-xs bg-white text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                    {report.packageApplied.code}
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                    {report.packageApplied.packagePrice} ج.م{report.packageApplied.originalPrice ? ` (بدلاً من ${report.packageApplied.originalPrice} ج.م)` : ''}
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  {report.packageApplied.titleAr}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  تم تفريغ كافة جداول وفحوصات هذه الباقة أدناه. يمكنك إدخال النتائج مباشرة أو حساب المعادلات آلياً ثم تفعيل التقرير.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
              <button
                type="button"
                onClick={handleRunAllAutoCalc}
                className="flex items-center gap-1.5 px-3 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
                title="حساب كافة معادلات فحوصات الباقة تلقائياً"
              >
                <Calculator className="w-3.5 h-3.5 text-blue-200" />
                <span>⚡ حساب معادلات الباقة</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPackageSelectModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-amber-50 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer"
                title="تغيير أو اختيار باقة أخرى"
              >
                <Package className="w-3.5 h-3.5 text-amber-700" />
                <span>تغيير الباقة</span>
              </button>
              <button
                type="button"
                onClick={handleActivateReport}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-black shadow-xs transition-all active:scale-95 cursor-pointer"
                title="تفعيل واعتماد التقرير وجداول النتائج"
              >
                <CheckCheck className="w-4 h-4 text-emerald-200" />
                <span>تفعيل واعتماد التقرير</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-amber-200/60 flex-wrap gap-2">
            <span>
              عدد الجداول المفرغة: <strong className="text-slate-900 font-bold">{report.profiles.length} بروفايل</strong> • 
              إجمالي النتائج: <strong className="text-slate-900 font-bold">{report.profiles.reduce((sum, p) => sum + p.parameters.length, 0)} فحص معملي</strong>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500 font-medium">نمط عرض الجداول:</span>
              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'tabs' ? 'all' : 'tabs')}
                className="text-[11px] font-bold text-rose-800 hover:text-rose-950 underline cursor-pointer"
              >
                {viewMode === 'tabs' ? 'تبديل إلى سرد كافة جداول الباقة معاً' : 'تبديل إلى عرض التبويبات الفردية'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <Package className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="text-slate-700">
              يمكنك تطبيق إحدى <strong>باقات الفحص الشامل الـ 15 الجاهزة</strong> على هذا التقرير لتفريغ كافة جداول التحاليل والفحوصات المطلوبة تلقائياً مع النورمال والوحدات.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsPackageSelectModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold transition-all shrink-0 cursor-pointer shadow-xs"
          >
            <Package className="w-3.5 h-3.5 text-amber-200" />
            <span>اختيار وتطبيق باقة شاملة</span>
          </button>
        </div>
      )}

      {/* Profiles Tabs & Switcher */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 p-2 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5">
            {report.profiles.map((profile, idx) => (
              <button
                key={profile.id}
                onClick={() => setActiveProfileTab(profile.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  (currentProfile?.id === profile.id)
                    ? 'bg-rose-900 text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-black/20 flex items-center justify-center text-[10px]">
                  {idx + 1}
                </span>
                <span>{profile.titleEn}</span>
                <span className="text-[10px] opacity-75">({profile.parameters.length})</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleAddNewProfile}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold shadow-2xs transition-all cursor-pointer"
              title="إنشاء بروفايل فحص جديد فارغ وتسميته بنفسك"
            >
              <Plus className="w-3.5 h-3.5 text-rose-400" />
              <span>+ بروفايل فحص جديد</span>
            </button>

            <button
              onClick={onOpenCatalog}
              className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-900 rounded-lg text-xs font-bold border border-rose-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة بروفايل من الكتالوج</span>
            </button>
          </div>
        </div>

        {/* Current Active Profile Editor or All Profiles Editor */}
        {profilesToRender.map((currentProfile, currentProfileIdx) => (
          <div key={currentProfile.id} className="p-5 space-y-5 border-b border-slate-200 last:border-b-0">
            {/* Profile Header Controls: Title, category, auto-calculate & delete */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono-numbers font-semibold">
                    {currentProfile.profileCode || 'CUSTOM'}
                  </span>
                  <input
                    type="text"
                    value={currentProfile.titleEn}
                    onChange={(e) => handleUpdateProfile(currentProfile.id, { titleEn: e.target.value })}
                    className="text-base font-black text-slate-900 border-b border-dashed border-slate-300 hover:border-rose-600 focus:border-rose-600 focus:outline-none px-1"
                    placeholder="Profile Name (English)"
                  />
                  <span className="text-slate-400">/</span>
                  <input
                    type="text"
                    value={currentProfile.titleAr}
                    onChange={(e) => handleUpdateProfile(currentProfile.id, { titleAr: e.target.value })}
                    className="text-sm font-bold text-slate-700 border-b border-dashed border-slate-300 hover:border-rose-600 focus:border-rose-600 focus:outline-none px-1"
                    placeholder="اسم البروفايل (عربي)"
                  />
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>نوع العينة (Sample):</span>
                  <input
                    type="text"
                    value={currentProfile.sampleType}
                    onChange={(e) => handleUpdateProfile(currentProfile.id, { sampleType: e.target.value })}
                    className="border-b border-slate-200 text-slate-700 px-1 py-0.5 font-medium"
                    placeholder="e.g. EDTA Whole Blood, Serum, Urine"
                  />
                </div>
              </div>

              {/* Action Buttons: Auto-Calculate, Add Parameter, Profile Reordering & Delete */}
              <div className="flex items-center gap-2 flex-wrap text-xs">
                {/* Auto Calculate Button */}
                <button
                  type="button"
                  onClick={() => handleRunAutoCalc(currentProfile.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white rounded-lg font-bold shadow-xs active:scale-95 transition-all"
                  title="حساب المعادلات تلقائياً (CBC Indices, HOMA-IR, eAG, VLDL, LDL, ACR, Corrected Ca...)"
                >
                  <Calculator className="w-3.5 h-3.5 text-blue-200" />
                  <span>⚡ حساب المعادلات تلقائياً</span>
                </button>

                {/* Add Parameter to Profile */}
                <button
                  type="button"
                  onClick={() => setIsAddParamModalOpen(true)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200 rounded-lg font-bold transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة تحليل هنا</span>
                </button>

                {/* Attach Disease Illustration Button */}
                {onOpenIllustrationsModal && (
                  <button
                    type="button"
                    onClick={() => onOpenIllustrationsModal(currentProfile.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white rounded-lg font-bold shadow-xs active:scale-95 transition-all"
                    title="إرفاق رسم توضيحي لأمراض الدم أو إنفوجرام للأعضاء والتحاليل"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                    <span>🎨 أطلس الرسومات المرضية</span>
                  </button>
                )}

                {/* Auto Suggest Hematology Illustration for CBC */}
                {(currentProfile.profileCode === 'CBC' || currentProfile.titleEn.toLowerCase().includes('blood')) && (
                  <button
                    type="button"
                    onClick={() => {
                      const { updatedParams } = runAutomaticCalculations(currentProfile.parameters, {
                        age: report.patient.age,
                        gender: report.patient.gender
                      });
                      const suggested = suggestHematologicalIllustration(updatedParams);
                      handleUpdateProfile(currentProfile.id, {
                        attachedIllustration: suggested,
                        parameters: updatedParams
                      });
                      showEditorFeedback('success', `تم اقتراح وربط شريحة مرضية تلقائياً: ${suggested.titleAr} (${suggested.titleEn})`);
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg font-bold shadow-xs transition-all text-xs cursor-pointer"
                    title="فحص مؤشرات الدم واقتراح شريحة مجهرية مطابقة لنتائج المريض آلياً"
                  >
                    <span>💡 اقتراح شريحة آلية</span>
                  </button>
                )}

                {/* Smart Clinical Report Button */}
                {onOpenSmartReport && (
                  <button
                    type="button"
                    onClick={onOpenSmartReport}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-600 via-orange-600 to-rose-700 hover:from-amber-500 hover:to-rose-600 text-white rounded-lg font-bold shadow-xs active:scale-95 transition-all text-xs cursor-pointer"
                    title="فتح التقرير الإكلينيكي الذكي وتحليل مؤشرات الأعضاء والمؤشرات السريرية"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                    <span>⚡ التقرير الذكي والاستشاري</span>
                  </button>
                )}

                {/* Move Profile Up/Down */}
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    disabled={currentProfileIdx === 0}
                    onClick={() => handleMoveProfile(currentProfileIdx, 'up')}
                    className="p-1 rounded text-slate-600 hover:bg-white disabled:opacity-30 disabled:pointer-events-none"
                    title="تحريك البروفايل لأعلى"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={currentProfileIdx === report.profiles.length - 1}
                    onClick={() => handleMoveProfile(currentProfileIdx, 'down')}
                    className="p-1 rounded text-slate-600 hover:bg-white disabled:opacity-30 disabled:pointer-events-none"
                    title="تحريك البروفايل لأسفل"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Delete Profile */}
                <button
                  type="button"
                  onClick={() => handleDeleteProfile(currentProfile.id)}
                  className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                  title="حذف هذا البروفايل بالكامل"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Auto Calculations Banner if any occurred */}
            {lastCalculatedInfo.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 text-blue-900 px-3.5 py-2 rounded-xl text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>تم حساب وتحديث المعادلات بنجاح: <strong>{lastCalculatedInfo.join('، ')}</strong></span>
                </div>
                <button onClick={() => setLastCalculatedInfo([])} className="text-blue-500 hover:text-blue-800 text-[11px]">✕</button>
              </div>
            )}

            {/* Attached Disease Illustration / Infogram Banner */}
            {currentProfile.attachedIllustration && (
              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  {currentProfile.attachedIllustration.imageUrl && (
                    <img
                      src={currentProfile.attachedIllustration.imageUrl}
                      alt={currentProfile.attachedIllustration.titleEn}
                      className="w-16 h-12 rounded object-cover border border-amber-300 shadow-2xs"
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-amber-950 text-sm">
                        {currentProfile.attachedIllustration.titleAr}
                      </span>
                      <span className="text-slate-500 font-serif italic text-xs">
                        ({currentProfile.attachedIllustration.titleEn})
                      </span>
                      <span className="text-[10px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                        {currentProfile.attachedIllustration.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 mt-0.5">
                      {currentProfile.attachedIllustration.descriptionAr}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {onOpenIllustrationsModal && (
                    <button
                      type="button"
                      onClick={() => onOpenIllustrationsModal(currentProfile.id)}
                      className="px-2.5 py-1 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold transition"
                    >
                      تغيير الرسم
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleUpdateProfile(currentProfile.id, { attachedIllustration: undefined })}
                    className="p-1 text-red-600 hover:text-red-800 text-xs font-bold"
                    title="إزالة الرسم من التقرير"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {/* OGTT Live Protocol, Sampling Guide (75g Glucose), and Dynamic Auto-Generated Curve */}
            {isOgttProfile(currentProfile) && (
              <OGTTEditorSection
                profile={currentProfile}
                onUpdateProfile={(upd) => handleUpdateProfile(currentProfile.id, upd)}
                onUpdateParameters={(params) => handleUpdateProfile(currentProfile.id, { parameters: params })}
              />
            )}

            {/* CBC Dynamic Histograms (RBC Size Curve, PLT, WBC) & Blood Cell Morphology */}
            {isCBCProfile(currentProfile) && (
              <CBCEditorSection
                profile={currentProfile}
                patient={report.patient}
                onUpdateProfile={(upd) => handleUpdateProfile(currentProfile.id, upd)}
                onUpdateParameters={(params) => handleUpdateProfile(currentProfile.id, { parameters: params })}
              />
            )}

            {/* DFI Detailed Report Editor (Manual SCD / Automated SCSA · LifeLabs / Cleveland / Mayo) */}
            {isDfiProfile(currentProfile) && (
              <DFIEditorSection
                profile={currentProfile}
                onUpdateProfile={(upd) => handleUpdateProfile(currentProfile.id, upd)}
                onUpdateParameters={(params) => handleUpdateProfile(currentProfile.id, { parameters: params })}
              />
            )}

            {/* CBC Peripheral Blood Film Findings Editor */}
            {(currentProfile.profileCode === 'CBC' || currentProfile.titleEn.toLowerCase().includes('blood')) && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Microscope className="w-4 h-4 text-rose-700" />
                    <span>فحص شريحة وفيلم الدم المجهري (Peripheral Blood Film & Morphology)</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 text-[11px]">الخلايا الشبكية (Reticulocytes %):</span>
                    <input
                      type="text"
                      value={currentProfile.bloodFilmFindings?.reticulocytesPercent || ''}
                      onChange={(e) => {
                        const cur = currentProfile.bloodFilmFindings || { rbcMorphology: '', wbcMorphology: '', plateletMorphology: '' };
                        handleUpdateProfile(currentProfile.id, {
                          bloodFilmFindings: { ...cur, reticulocytesPercent: e.target.value }
                        });
                      }}
                      placeholder="e.g. 0.5 - 2.0 %"
                      className="px-2 py-0.5 text-xs bg-white border border-slate-300 rounded font-semibold w-24 text-center"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">فحص كرات الدم الحمراء (RBCs Morphology):</label>
                    <input
                      type="text"
                      value={currentProfile.bloodFilmFindings?.rbcMorphology || ''}
                      onChange={(e) => {
                        const cur = currentProfile.bloodFilmFindings || { rbcMorphology: '', wbcMorphology: '', plateletMorphology: '' };
                        handleUpdateProfile(currentProfile.id, {
                          bloodFilmFindings: { ...cur, rbcMorphology: e.target.value }
                        });
                      }}
                      placeholder="Normocytic normochromic, no anisocytosis"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">فحص كرات الدم البيضاء (WBCs Morphology):</label>
                    <input
                      type="text"
                      value={currentProfile.bloodFilmFindings?.wbcMorphology || ''}
                      onChange={(e) => {
                        const cur = currentProfile.bloodFilmFindings || { rbcMorphology: '', wbcMorphology: '', plateletMorphology: '' };
                        handleUpdateProfile(currentProfile.id, {
                          bloodFilmFindings: { ...cur, wbcMorphology: e.target.value }
                        });
                      }}
                      placeholder="Normal differential, mature cells"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">فحص الصفائح (Platelets Morphology):</label>
                    <input
                      type="text"
                      value={currentProfile.bloodFilmFindings?.plateletMorphology || ''}
                      onChange={(e) => {
                        const cur = currentProfile.bloodFilmFindings || { rbcMorphology: '', wbcMorphology: '', plateletMorphology: '' };
                        handleUpdateProfile(currentProfile.id, {
                          bloodFilmFindings: { ...cur, plateletMorphology: e.target.value }
                        });
                      }}
                      placeholder="Adequate in number, normal morphology"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Test Parameters Table:
                User requested exact order from left to right:
                Investigations / results / coloured chart / flags / references
            */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-2xs">
              <table className="w-full text-right border-collapse" dir="ltr">
                <thead>
                  <tr className="bg-gradient-to-r from-red-950 via-slate-900 to-slate-900 text-white text-xs font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-3 text-left w-10">#</th>
                    <th className="py-2.5 px-3 text-left">Investigation</th>
                    <th className="py-2.5 px-3 text-center w-44">Result</th>
                    <th className="py-2.5 px-3 text-center w-28">Unit</th>
                    <th className="py-2.5 px-3 text-center w-36">Range Bar (رسم بياني)</th>
                    <th className="py-2.5 px-3 text-center w-28">Flags</th>
                    <th className="py-2.5 px-3 text-left w-52">References</th>
                    <th className="py-2.5 px-2 text-center w-28">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white text-sm">
                  {currentProfile.parameters.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-8 text-slate-400 text-xs">
                        لا توجد تحاليل في هذا البروفايل حالياً. اضغط "إضافة تحليل هنا" للبدء.
                      </td>
                    </tr>
                  ) : (
                    currentProfile.parameters.map((param, pIdx) => {
                      const isAbnormal = param.flag && param.flag !== 'NORMAL';
                      return (
                        <tr
                          key={param.id}
                          className={`hover:bg-rose-50/20 transition-colors ${
                            isAbnormal ? 'bg-rose-50/10' : ''
                          }`}
                        >
                          {/* Row Index */}
                          <td className="py-2.5 px-3 text-xs text-slate-400 font-mono-numbers text-left">
                            {pIdx + 1}
                          </td>

                          {/* 1. Test */}
                          <td className="py-2.5 px-3 text-left">
                            <div>
                              <input
                                type="text"
                                value={param.name}
                                onChange={(e) => handleUpdateParameter(currentProfile.id, param.id, { name: e.target.value })}
                                className="w-full font-bold text-slate-900 bg-transparent hover:bg-slate-50 focus:bg-white rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-rose-500 border border-transparent focus:border-rose-400 text-sm"
                              />
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 px-1 font-mono">
                                {param.method && <span>Method: {param.method}</span>}
                                {param.notes && <span className="text-rose-700 font-semibold">• {param.notes}</span>}
                              </div>
                            </div>
                          </td>

                          {/* 2. Result & Quick Selector */}
                          <td className="py-2.5 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <QuickResultPicker
                                paramName={param.name}
                                currentValue={param.result}
                                onSelect={(val) => handleUpdateParameter(currentProfile.id, param.id, { result: val })}
                              />

                              <input
                                type="text"
                                placeholder="النتيجة"
                                value={param.result}
                                onChange={(e) => handleUpdateParameter(currentProfile.id, param.id, { result: e.target.value })}
                                className={`w-28 text-center font-black font-mono-numbers text-sm rounded-md px-2 py-1 border transition-all ${
                                  param.flag === 'HIGH' || param.flag === 'PANIC_HIGH' || param.flag === 'ABNORMAL'
                                    ? 'bg-rose-50 text-rose-900 border-rose-400 font-extrabold'
                                    : param.flag === 'LOW' || param.flag === 'PANIC_LOW'
                                    ? 'bg-amber-50 text-amber-900 border-amber-400 font-extrabold'
                                    : 'bg-slate-50 text-slate-900 border-slate-300 focus:bg-white focus:border-rose-600'
                                } focus:outline-none focus:ring-2 focus:ring-rose-500/20`}
                              />
                            </div>
                          </td>

                          {/* 3. Unit */}
                          <td className="py-2.5 px-2 text-center">
                            <input
                              type="text"
                              value={param.unit || ''}
                              onChange={(e) => handleUpdateParameter(currentProfile.id, param.id, { unit: e.target.value })}
                              placeholder="Unit"
                              className="w-24 text-center font-mono text-xs text-slate-700 bg-slate-50 hover:bg-white border border-slate-200 rounded px-1.5 py-1 focus:bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                            />
                          </td>

                          {/* 4. Coloured Range Bar Chart */}
                          <td className="py-2.5 px-2 text-center">
                            <ColouredRangeChart
                              resultStr={param.result}
                              minNormal={param.minNormal}
                              maxNormal={param.maxNormal}
                              flag={param.flag}
                              textReference={param.textReference}
                            />
                          </td>

                          {/* 5. Flags */}
                          <td className="py-2.5 px-3 text-center">
                            <FlagBadge flag={param.flag} />
                          </td>

                          {/* 6. References */}
                          <td className="py-2.5 px-3 text-left">
                            <span className="text-xs text-slate-700 font-mono-numbers block font-medium whitespace-pre-line leading-snug">
                              {formatReferenceDisplay(param)}
                            </span>
                          </td>

                          {/* 6. Actions: Edit, Up, Down, Delete */}
                          <td className="py-2 px-2 text-center">
                            <div className="flex items-center justify-center gap-1">
                              {/* Edit Modal Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  setModalParamToEdit(param);
                                  setModalParamProfileId(currentProfile.id);
                                }}
                                className="p-1.5 text-slate-500 hover:text-rose-900 hover:bg-rose-50 rounded-md transition-colors"
                                title="تعديل اسم التحليل والمعدل الطبيعي ووحدة القياس"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Move Up */}
                              <button
                                type="button"
                                disabled={pIdx === 0}
                                onClick={() => handleMoveParameter(currentProfile.id, pIdx, 'up')}
                                className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                                title="تحريك لأعلى"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>

                              {/* Move Down */}
                              <button
                                type="button"
                                disabled={pIdx === currentProfile.parameters.length - 1}
                                onClick={() => handleMoveParameter(currentProfile.id, pIdx, 'down')}
                                className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                                title="تحريك لأسفل"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>

                              {/* Delete Parameter */}
                              <button
                                type="button"
                                onClick={() => handleDeleteParameter(currentProfile.id, param.id)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                                title="حذف هذا التحليل"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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

            {/* Bottom Add Parameter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickAddParameter(currentProfile.id)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-rose-900 hover:bg-rose-800 text-white text-xs font-bold rounded-lg shadow-sm transition-all active:scale-95 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-rose-300" />
                  <span>+ إضافة سطر تحليل جديد فوراً</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAddParamModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg border border-slate-300 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-slate-600" />
                  <span>إضافة تحليل بالمعدلات الطبيعية الكاملة</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleRunAutoCalc(currentProfile.id)}
                className="flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>إعادة تشغيل الحسابات الآلية (Auto Calc)</span>
              </button>
            </div>

            {/* 1. Multiple Clinical Interpretations Section */}
            {(() => {
              const currentInterps = currentProfile.interpretations && currentProfile.interpretations.length > 0
                ? currentProfile.interpretations
                : (currentProfile.interpretation ? [currentProfile.interpretation] : ['']);

              const currentComms = currentProfile.comments && currentProfile.comments.length > 0
                ? currentProfile.comments
                : (currentProfile.comment ? [currentProfile.comment] : []);

              const attachedAtlas = currentProfile.attachedIllustration ||
                (currentProfile.selectedIllustrationId ? DISEASE_ILLUSTRATIONS.find(d => d.id === currentProfile.selectedIllustrationId) : undefined);

              const currentRecs = currentProfile.recommendedTests || [];

              return (
                <div className="space-y-4">
                  {/* Medical Interpretation & Recommended Tests Library Picker (Activated for every profile) */}
                  <MedicalLibraryPicker
                    profile={currentProfile}
                    patient={report.patient}
                    onApply={(upd) => handleUpdateProfile(currentProfile.id, upd)}
                  />

                  {/* Clinical Interpretations (Multiple) */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-rose-950 font-bold text-xs">
                        <MessageSquare className="w-4 h-4 text-rose-700" />
                        <span>التشخيص والتعليقات الإكلينيكية المعتمدة (Clinical Interpretations):</span>
                        <span className="text-[10px] bg-rose-100 text-rose-900 px-2 py-0.5 rounded-full font-bold">
                          {currentInterps.filter(t => Boolean(t.trim())).length} تعليق
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddInterpretation(currentProfile.id)}
                        className="flex items-center gap-1 text-xs font-bold bg-rose-900 hover:bg-rose-800 text-white px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ إضافة تفسير تشخيصي إضافي</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {currentInterps.map((text, idx) => (
                        <div key={idx} className="bg-white p-3 rounded-lg border border-slate-200 space-y-1.5 shadow-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-rose-900">
                              تفسير تشخيصي #{idx + 1} (Clinical Interpretation #{idx + 1}):
                            </span>
                            {currentInterps.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteInterpretationIndex(currentProfile.id, idx)}
                                className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>حذف هذا التفسير</span>
                              </button>
                            )}
                          </div>
                          <textarea
                            rows={2}
                            value={text}
                            onChange={(e) => handleUpdateInterpretationIndex(currentProfile.id, idx, e.target.value)}
                            placeholder="اكتب التفسير التشخيصي للنتائج (يظهر في تقرير المريض المطبوع)..."
                            className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Quick Interpretation Snippets */}
                    {COMMON_INTERPRETATIONS[currentProfile.profileCode] && (
                      <div className="space-y-1 pt-1 border-t border-slate-200">
                        <div className="text-[11px] font-semibold text-slate-500">
                          عبارات تشخيصية استرشادية جاهزة للاختيار:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {COMMON_INTERPRETATIONS[currentProfile.profileCode].map((snippet, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => {
                                const currentList = currentProfile.interpretations && currentProfile.interpretations.length > 0
                                  ? [...currentProfile.interpretations]
                                  : (currentProfile.interpretation ? [currentProfile.interpretation] : []);
                                if (currentList.length === 0 || (currentList.length === 1 && !currentList[0].trim())) {
                                  handleUpdateProfile(currentProfile.id, { interpretations: [snippet], interpretation: snippet });
                                } else {
                                  handleUpdateProfile(currentProfile.id, { interpretations: [...currentList, snippet] });
                                }
                              }}
                              className="text-[11px] bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-900 border border-slate-200 px-2.5 py-1 rounded-md text-right transition-colors cursor-pointer"
                            >
                              + {snippet.slice(0, 55)}...
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. Technical / Specimen Comments (Multiple) */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                        <BookOpen className="w-4 h-4 text-blue-700" />
                        <span>ملاحظات فنية ومخبرية حول العينة (Technical Notes):</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddComment(currentProfile.id)}
                        className="flex items-center gap-1 text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ إضافة ملاحظة فنية</span>
                      </button>
                    </div>

                    {currentComms.length > 0 ? (
                      <div className="space-y-2">
                        {currentComms.map((text, idx) => (
                          <div key={idx} className="bg-white p-2.5 rounded-lg border border-slate-200 space-y-1 shadow-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-blue-900">ملاحظة فنية #{idx + 1}:</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteCommentIndex(currentProfile.id, idx)}
                                className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>حذف</span>
                              </button>
                            </div>
                            <textarea
                              rows={1}
                              value={text}
                              onChange={(e) => handleUpdateCommentIndex(currentProfile.id, idx, e.target.value)}
                              placeholder="ملاحظات فنية (مثل: تم تأكيد النتيجة بإعادة الفحص، عينة غير مصلوبة، إلخ)..."
                              className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-400">
                        لا توجد ملاحظات فنية حالياً. اضغط على الزر أعلاه لإضافة أي ملاحظة مخبرية.
                      </div>
                    )}
                  </div>

                  {/* 3. Medical Atlas & Infographic Selector */}
                  <div className="bg-rose-50/60 rounded-xl p-4 border border-rose-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-rose-950 font-bold text-xs">
                        <Microscope className="w-4 h-4 text-rose-700" />
                        <span>الأطلس الطبي والإنفوجرافيك التشخيصي (Diagnostic Medical Atlas):</span>
                        <span className="text-[10px] text-rose-600 font-semibold">(يظهر كشريحة / رسم توضيحي بالتقرير المطبوع)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileForIllustration(currentProfile.id);
                          setIsIllustrationsModalOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-rose-900 to-rose-700 hover:from-rose-800 hover:to-rose-600 text-white rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>{attachedAtlas ? 'تغيير رسم الأطلس' : 'اختيار رسم / إنفوجرافيك من الأطلس'}</span>
                      </button>
                    </div>

                    {attachedAtlas ? (
                      <div className="bg-white p-3 rounded-xl border border-rose-200 flex items-start gap-4 shadow-xs">
                        <div className="w-32 h-20 rounded-lg overflow-hidden bg-slate-950 shrink-0 border border-slate-300 flex items-center justify-center">
                          <img src={attachedAtlas.imageUrl || ''} alt={attachedAtlas.titleEn} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-extrabold text-rose-950">{attachedAtlas.titleEn}</h4>
                            <button
                              type="button"
                              onClick={() => handleUpdateProfile(currentProfile.id, { selectedIllustrationId: undefined, attachedIllustration: undefined })}
                              className="text-red-600 hover:text-red-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>إلغاء الرسم من هذا التقرير</span>
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-700 mt-1 leading-relaxed">{attachedAtlas.pathologySummaryEn}</p>
                          <div className="text-[10px] text-slate-500 mt-1 font-mono">
                            الكود: {attachedAtlas.code} | الفئة: {attachedAtlas.category}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-500 bg-white/70 p-3 rounded-lg border border-dashed border-rose-300 flex items-center justify-between">
                        <span>لم يتم إرفاق إنفوجرافيك بعد. يمكنك اختيار رسم مجهري أو إنفوجرام يشرح نتيجة المريض بوضوح.</span>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileForIllustration(currentProfile.id);
                            setIsIllustrationsModalOpen(true);
                          }}
                          className="text-xs font-bold text-rose-800 hover:text-rose-950 underline cursor-pointer"
                        >
                          تصفح الأطلس الطبي الآن
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 4. Recommended Follow-up Investigations (قائمة التحاليل المقترحة للمتابعة) */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>فحوصات مقترحة للمتابعة (Recommended Follow-up Investigations):</span>
                        <span className="text-[10px] bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full font-bold">
                          {currentRecs.length} فحص مختار
                        </span>
                      </div>
                    </div>

                    {/* Active Selected Badges */}
                    {currentRecs.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 p-2 bg-white rounded-lg border border-emerald-200">
                        {currentRecs.map((testName, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-emerald-50 text-emerald-900 border border-emerald-300 px-2.5 py-1 rounded-md"
                          >
                            <span>{testName}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveRecommendedTest(currentProfile.id, testName)}
                              className="text-emerald-700 hover:text-red-700 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Manual Custom Test Adder */}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="إضافة أي تحليل مقترح يدوي (Manual Investigation)..."
                        value={manualRecommendInput}
                        onChange={(e) => setManualRecommendInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddManualRecommendedTest(currentProfile.id);
                          }
                        }}
                        className="flex-1 text-xs px-3 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-emerald-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddManualRecommendedTest(currentProfile.id)}
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                      >
                        + إضافة للتقرير
                      </button>
                    </div>

                    {/* Comprehensive Searchable Dropdown & Selector (سرد واختيار من قائمة منسدلة مصنفة) */}
                    <div className="bg-white rounded-xl p-3 border border-emerald-200/80 shadow-xs space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <div className="sm:col-span-7">
                          <label className="text-[10px] font-extrabold text-emerald-950 mb-1 flex items-center gap-1">
                            <span>📋 قائمة سرد واختيار الفحوصات المقترحة (150+ فحص تشخيصي مصنف):</span>
                          </label>
                          <select
                            onChange={(e) => {
                              if (e.target.value) {
                                handleToggleRecommendedTest(currentProfile.id, e.target.value);
                                e.target.value = '';
                              }
                            }}
                            className="w-full text-xs font-semibold bg-emerald-50/50 border border-emerald-300 rounded-lg p-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                            defaultValue=""
                          >
                            <option value="" disabled>-- اضغط لاختيار فحص مقترح من القائمة الشاملة --</option>
                            {RECOMMENDED_INVESTIGATIONS_CATALOG.map((group, gIdx) => (
                              <optgroup key={gIdx} label={group.category}>
                                {group.tests.map((testName, tIdx) => (
                                  <option key={tIdx} value={testName}>
                                    {currentRecs.includes(testName) ? `✓ [مضاف حالياً] ${testName}` : `+ ${testName}`}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-5">
                          <label className="text-[10px] font-extrabold text-slate-700 mb-1 block">
                            🔍 بحث سريع داخل الفحوصات المقترحة:
                          </label>
                          <input
                            type="text"
                            placeholder="اكتب اسم الفحص (مثال: Troponin, TSH, Ferritin)..."
                            value={investigationFilter}
                            onChange={(e) => setInvestigationFilter(e.target.value)}
                            className="w-full text-xs px-2.5 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Categorized Test Selector Pills */}
                    <div className="space-y-2 pt-1 border-t border-slate-200">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-500 block">
                          تصفح واختيار الفحوصات المقترحة بالبطاقات السريعة:
                        </span>
                        {investigationFilter && (
                          <button
                            type="button"
                            onClick={() => setInvestigationFilter('')}
                            className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            إلغاء التصفية
                          </button>
                        )}
                      </div>
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {RECOMMENDED_INVESTIGATIONS_CATALOG
                          .map(group => ({
                            ...group,
                            tests: investigationFilter.trim()
                              ? group.tests.filter(t => t.toLowerCase().includes(investigationFilter.trim().toLowerCase()) || group.category.toLowerCase().includes(investigationFilter.trim().toLowerCase()))
                              : group.tests
                          }))
                          .filter(group => group.tests.length > 0)
                          .map((group, gIdx) => (
                          <div key={gIdx} className="space-y-1">
                            <span className="text-[10px] font-extrabold text-slate-700 block">{group.category}</span>
                            <div className="flex flex-wrap gap-1">
                              {group.tests.map((testName, tIdx) => {
                                const isSelected = currentRecs.includes(testName);
                                return (
                                  <button
                                    key={tIdx}
                                    type="button"
                                    onClick={() => handleToggleRecommendedTest(currentProfile.id, testName)}
                                    className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition-colors cursor-pointer border ${
                                      isSelected
                                        ? 'bg-emerald-700 text-white border-emerald-800'
                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                                    }`}
                                  >
                                    {isSelected ? '✓ ' : '+ '}
                                    {testName}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        ))}
      </div>

      {/* General Overall Report Comment */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-rose-700" />
            <span>ملاحظات عامة تشخيصية تظهر بنهاية التقرير (General Report Comment):</span>
          </span>
          {report.generalComment && (
            <button
              type="button"
              onClick={() => onUpdateReport({ ...report, generalComment: '', updatedAt: new Date().toISOString() })}
              className="text-red-600 hover:text-red-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>حذف الملاحظات العامة</span>
            </button>
          )}
        </div>
        <textarea
          rows={2}
          value={report.generalComment || ''}
          onChange={(e) => onUpdateReport({ ...report, generalComment: e.target.value, updatedAt: new Date().toISOString() })}
          placeholder="اكتب أي ملاحظات سريرية عامة أو تعليمات متابعة تظهر في أسفل التقرير المطبوع..."
          className="w-full text-xs p-3 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
        />
      </div>

      {/* Staff Signatures Box with Dropdown Selection & Add New Member */}
      <StaffSignaturesPicker
        signatures={report.staff}
        onChange={(updated) => onUpdateReport({
          ...report,
          staff: updated,
          patient: {
            ...report.patient,
            phlebotomist: updated.phlebotomist !== undefined ? updated.phlebotomist : report.patient.phlebotomist,
            visitSpecialist: updated.visitCoordinator !== undefined ? updated.visitCoordinator : report.patient.visitSpecialist
          },
          updatedAt: new Date().toISOString()
        })}
      />

      {/* Parameter Edit Modal */}
      <ParameterEditModal
        isOpen={!!modalParamToEdit}
        onClose={() => {
          setModalParamToEdit(null);
          setModalParamProfileId('');
        }}
        parameter={modalParamToEdit}
        onSave={(updated, savePermanently) => {
          if (modalParamToEdit) {
            handleUpdateParameter(modalParamProfileId || currentProfile.id, modalParamToEdit.id, updated, savePermanently);
          }
        }}
      />

      {/* Add Parameter Modal */}
      <AddParameterModal
        isOpen={isAddParamModalOpen}
        onClose={() => setIsAddParamModalOpen(false)}
        onAdd={handleAddParameterToCurrentProfile}
      />

      {/* Package Selection Modal */}
      {isPackageSelectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    اختيار وتطبيق باقة فحص شامل على التقرير
                  </h3>
                  <p className="text-xs text-slate-500">
                    عند اختيار الباقة، سيتم تفريغ كافة بروفايلاتها وفحوصاتها في جدول نتائج جاهز للتعبئة والتفعيل
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPackageSelectModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              <input
                type="text"
                value={packageSearchTerm}
                onChange={(e) => setPackageSearchTerm(e.target.value)}
                placeholder="ابحث في أسماء الباقات الـ 15 أو الكود..."
                className="w-full text-xs pr-9 pl-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>

            {/* Packages List */}
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 space-y-2 pr-1">
              {packages
                .filter(p => 
                  (p.titleAr || '').includes(packageSearchTerm) || 
                  (p.titleEn || '').toLowerCase().includes(packageSearchTerm.toLowerCase()) ||
                  (p.code || '').toLowerCase().includes(packageSearchTerm.toLowerCase())
                )
                .map(pkg => {
                  const isCurrent = report.packageApplied?.code.toUpperCase() === pkg.code.toUpperCase();
                  return (
                    <div
                      key={pkg.id}
                      className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-400/50'
                          : 'bg-white hover:bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                            {pkg.code}
                          </span>
                          <span className="font-bold text-xs text-slate-900">
                            {pkg.titleAr}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            ({pkg.titleEn})
                          </span>
                          {pkg.isPopular && (
                            <span className="text-[9px] font-black bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded">
                              الأكثر طلباً
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-2">
                          {pkg.descriptionAr}
                        </p>
                        <div className="flex items-center gap-3 text-[10px] text-slate-500 font-medium pt-1">
                          <span>البروفايلات: <strong>{pkg.includedProfiles.length}</strong></span>
                          <span>•</span>
                          <span>فحوصات إضافية: <strong>{pkg.includedIndividualTestCodes.length}</strong></span>
                          <span>•</span>
                          <span>{pkg.fastingRequired}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <div className="text-right sm:text-left">
                          <div className="font-mono font-black text-sm text-emerald-700">
                            {pkg.packagePrice} ج.م
                          </div>
                          <div className="font-mono text-[10px] text-slate-400 line-through">
                            {pkg.originalPrice} ج.م
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleApplyPackageDirectly(pkg)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 ${
                            isCurrent
                              ? 'bg-amber-600 hover:bg-amber-700 text-white'
                              : 'bg-rose-900 hover:bg-rose-800 text-white'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isCurrent ? 'إعادة تفريغ الباقة' : 'تطبيق وسرد الجداول'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
              <span>متاح {packages.length} باقة فحص شامل معتمدة</span>
              <button
                type="button"
                onClick={() => setIsPackageSelectModalOpen(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disease Illustrations & Medical Atlas Modal */}
      <DiseaseIllustrationsModal
        isOpen={isIllustrationsModalOpen}
        onClose={() => {
          setIsIllustrationsModalOpen(false);
          setProfileForIllustration('');
        }}
        selectedIllustrationId={
          report.profiles.find(p => p.id === profileForIllustration)?.selectedIllustrationId
        }
        onSelectIllustration={(illustration) => {
          if (profileForIllustration) {
            handleUpdateProfile(profileForIllustration, {
              selectedIllustrationId: illustration.id,
              attachedIllustration: illustration
            });
          }
          setIsIllustrationsModalOpen(false);
          setProfileForIllustration('');
        }}
      />
    </div>
  );
};
