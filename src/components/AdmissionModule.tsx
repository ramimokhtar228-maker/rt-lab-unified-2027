import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { getNextLabIdentity } from '../utils/labNumbering';
import { calculateTestsOnlyPaidAmount, pointsForAmount, getTierPalette, pointsCashValue, normalizePhoneKey, computeLoyaltyTier } from '../utils/loyaltyEngine';
import {
  UserPlus,
  Plus,
  Trash2,
  Check,
  CreditCard,
  Gift,
  Printer,
  Sparkles,
  Phone,
  User,
  Clock,
  AlertCircle,
  CheckCircle2,
  Package,
  Layers,
  FlaskConical,
  MessageCircle,
  Building2,
  Home,
  UserCheck,
  FileText,
  ClipboardList,
  Stethoscope,
  Building,
  Percent,
  Shield,
  X,
  Search
} from 'lucide-react';
import { Patient, InvoiceTestItem, PaymentMethod, LabReport } from '../types';
import { LAB_CATALOG } from '../data/labCatalog';
import { INITIAL_INDIVIDUAL_TESTS } from '../data/individualTestsData';
import { SmartTestSearch } from './SmartTestSearch';
import { WhatsAppBookingModal } from './WhatsAppBookingModal';
import { getBranchDisplaySpecialties } from '../utils/branchAccounting';

interface AdmissionModuleProps {
  onSuccess?: () => void;
  isModal?: boolean;
  onOpenInvoice?: (report: LabReport) => void;
}

const DEFAULT_CBC_PROFILE_ITEM: InvoiceTestItem = {
  id: 'prof-CBC',
  code: 'CBC',
  nameAr: 'صورة الدم الكاملة بالكمبيوتر (CBC 5-Diff)',
  nameEn: 'Complete Blood Count (CBC)',
  price: 180,
  category: 'Hematology',
  cost: 30,
  sampleType: 'EDTA Whole Blood',
  unit: 'Multi-parameter',
  itemKind: 'profile',
  textReference: 'Hb: Male 13.0-17.5 g/dL, Female 12.0-15.5 | WBC: 4.0-11.0 10^3/uL'
};

export const AdmissionModule: React.FC<AdmissionModuleProps> = ({ onSuccess, isModal = false, onOpenInvoice }) => {
  const {
    labInfo,
    createReportFromAdmission,
    earnLoyaltyPoints,
    redeemLoyaltyPoints,
    getLoyaltyByPhone,
    loyaltyConfig,
    currentUser,
    reports,
    setActiveTab,
    setSelectedReportId,
    packages,
    testCatalog,
    diagnosticProfiles,
    forceSyncCatalog,
    facilities,
    staffMembers,
    addStaffMember,
    deleteStaffMember,
    addFacility,
    staffSignatureOptions,
    openPatientSheet
  } = useApp();

  // Use local date (Egypt / regional timezone) instead of UTC toISOString to avoid day shift
  const today = useMemo(() => {
    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch {
      return new Date().toISOString().split('T')[0];
    }
  }, []);
  // Continue the lab-number sequence from the highest case already registered (on any device),
  // so two devices can never issue the same number and overwrite each other's cases on sync.
  const { labNumber: suggestedLabNumber, barcode: suggestedBarcode } = useMemo(
    () => getNextLabIdentity(reports),
    [reports]
  );

  const [customLabNumber, setCustomLabNumber] = useState('');
  const [customBarcode, setCustomBarcode] = useState('');
  const [isEditingIdentity, setIsEditingIdentity] = useState(false);
  const [createdReportObj, setCreatedReportObj] = useState<LabReport | null>(null);

  const nextLabNumber = customLabNumber.trim() || suggestedLabNumber;
  const nextBarcode = customBarcode.trim() || suggestedBarcode;

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState<number>(30);
  const [ageUnit, setAgeUnit] = useState<Patient['ageUnit']>('years');
  const [gender, setGender] = useState<Patient['gender']>('male');
  const [doctorSelectionType, setDoctorSelectionType] = useState<'Himself' | 'Herself' | 'Prof. Dr.' | 'manual'>('Prof. Dr.');
  const [referringDoctor, setReferringDoctor] = useState('أ.د. رامي مختار');
  const [clinicalHistory, setClinicalHistory] = useState('');
  const [fastingHours, setFastingHours] = useState<number>(0);
  const [bookingType, setBookingType] = useState<'branch' | 'home_visit'>('branch');
  const [homeAddress, setHomeAddress] = useState('');
  const [homeVisitFee, setHomeVisitFee] = useState<number>(80);
  const [appointmentDate, setAppointmentDate] = useState<string>(today);
  const [appointmentTime, setAppointmentTime] = useState<string>('09:00');
  const [deliveryNotes, setDeliveryNotes] = useState<string>('');

  // Staff & Branch Lists
  const activeBranches = useMemo(() => (facilities || []).filter(f => f.isActive !== false), [facilities]);
  const homeVisitTeam = useMemo(
    () => (staffMembers || []).filter(s => s.isActive && (s.role === 'phlebotomist' || s.role === 'chemist' || s.role === 'visit_coordinator')),
    [staffMembers]
  );
  const branchReceptionTeam = useMemo(
    () => (staffMembers || []).filter(s => s.isActive && (s.role === 'receptionist' || s.role === 'admin' || s.role === 'accountant')),
    [staffMembers]
  );
  const doctorsTeam = useMemo(
    () => (staffMembers || []).filter(s => s.isActive && (s.role === 'pathologist' || s.role === 'verifier')),
    [staffMembers]
  );

  // Branch & Representatives State
  const [selectedBranchId, setSelectedBranchId] = useState<string>(facilities?.[0]?.id || 'branch-behteem');
  const [visitSpecialist, setVisitSpecialist] = useState<string>(
    homeVisitTeam[0]?.name || 'أ/ يوسف طارق المنشاوي'
  );
  const [branchRepresentative, setBranchRepresentative] = useState<string>(
    branchReceptionTeam[0]?.name || currentUser?.nameAr || 'أ/ هدى السيد رضوان'
  );
  const [phlebotomist, setPhlebotomist] = useState<string>(
    homeVisitTeam[0]?.name || 'أ/ يوسف طارق المنشاوي'
  );
  const [responsibleDoctor, setResponsibleDoctor] = useState<string>(
    staffSignatureOptions?.consultants?.[0]?.name || doctorsTeam[0]?.name || labInfo?.directorAr || 'أ.د. رامي مختار'
  );

  // Inline Staff & Branch Quick Add State
  const [addingRole, setAddingRole] = useState<'receptionist' | 'phlebotomist' | 'pathologist' | 'visit_coordinator' | null>(null);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffTitle, setNewStaffTitle] = useState('');
  const [addingBranch, setAddingBranch] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchAddr, setNewBranchAddr] = useState('');
  const [newBranchSpecialties, setNewBranchSpecialties] = useState('');
  const [staffToDelete, setStaffToDelete] = useState<{ role: 'receptionist' | 'phlebotomist' | 'pathologist' | 'visit_coordinator'; name: string; id: string } | null>(null);

  const selectedBranch = useMemo(
    () => activeBranches.find(b => b.id === selectedBranchId) || activeBranches[0],
    [activeBranches, selectedBranchId]
  );

  useEffect(() => {
    if (activeBranches.length > 0 && !activeBranches.some(b => b.id === selectedBranchId)) {
      setSelectedBranchId(activeBranches[0].id);
    }
  }, [activeBranches, selectedBranchId]);

  // Selected Tests & Packages (multi-profile supported)
  const [selectedTests, setSelectedTests] = useState<InvoiceTestItem[]>([DEFAULT_CBC_PROFILE_ITEM]);
  const [selectedPackageId, setSelectedPackageId] = useState<string>('');
  const [quickPickTab, setQuickPickTab] = useState<'individual' | 'packages' | 'profiles' | 'smart'>('individual');
  const [individualQuery, setIndividualQuery] = useState<string>('');
  const [individualCategory, setIndividualCategory] = useState<string>('all');
  const [packageQuickFilter, setPackageQuickFilter] = useState<string>('');
  const [profileQuickFilter, setProfileQuickFilter] = useState<string>('');
  const [catalogSyncFeedback, setCatalogSyncFeedback] = useState<string | null>(null);

  // Payment & Single Exclusive Benefit State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [benefitMode, setBenefitMode] = useState<'none' | 'percentage' | 'fixed_offer' | 'loyalty_points' | 'loyalty_card'>('none');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [flatDiscount, setFlatDiscount] = useState<number>(0);
  const [redeemPoints, setRedeemPoints] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdLabNum, setCreatedLabNum] = useState<string>('');
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);

  const autoLoyaltyAppliedForPhone = useRef<string>('');
  const autoAppliedPctRef = useRef<number>(0);

  // Loyalty check by normalized phone
  const loyaltyProfile = useMemo(() => {
    return getLoyaltyByPhone(phone);
  }, [phone, getLoyaltyByPhone]);

  // Selected Package Object
  const selectedPackage = useMemo(() => {
    if (!selectedPackageId) return null;
    return packages.find(p => p.id === selectedPackageId) || null;
  }, [selectedPackageId, packages]);

  // Exclusive Benefit Selector Helper (only 1 discount/benefit allowed per patient)
  const selectBenefitMode = (mode: 'none' | 'percentage' | 'fixed_offer' | 'loyalty_points' | 'loyalty_card') => {
    setBenefitMode(mode);
    if (mode === 'none') {
      setDiscountPercent(0);
      setFlatDiscount(0);
      setRedeemPoints(false);
    } else if (mode === 'percentage') {
      setFlatDiscount(0);
      setRedeemPoints(false);
    } else if (mode === 'fixed_offer') {
      setDiscountPercent(0);
      setRedeemPoints(false);
    } else if (mode === 'loyalty_points') {
      setDiscountPercent(0);
      setFlatDiscount(0);
      setRedeemPoints(Boolean(loyaltyProfile && (loyaltyProfile.totalPoints || 0) >= 100));
    } else if (mode === 'loyalty_card') {
      setFlatDiscount(0);
      setRedeemPoints(false);
      if (loyaltyProfile) {
        const dynamicTier = computeLoyaltyTier(loyaltyProfile.totalPoints || 0, loyaltyConfig);
        const tierDiscount = loyaltyConfig?.tiers?.[dynamicTier]?.discountRate || 0;
        setDiscountPercent(tierDiscount);
      } else {
        setDiscountPercent(0);
      }
    }
  };

  // Auto apply loyalty card discount once per recognized loyalty phone (only when no other benefit or package is active)
  useEffect(() => {
    const cleanPhone = normalizePhoneKey(phone);
    if (!cleanPhone) {
      if (autoAppliedPctRef.current > 0 && benefitMode === 'loyalty_card') {
        setDiscountPercent(0);
        setBenefitMode('none');
      }
      autoLoyaltyAppliedForPhone.current = '';
      autoAppliedPctRef.current = 0;
      return;
    }
    if (!selectedPackage && autoLoyaltyAppliedForPhone.current !== cleanPhone) {
      if (loyaltyProfile) {
        const dynamicTier = computeLoyaltyTier(loyaltyProfile.totalPoints || 0, loyaltyConfig);
        const tierConfig = loyaltyConfig?.tiers?.[dynamicTier];
        const tierDiscount = tierConfig?.discountRate || 0;
        autoLoyaltyAppliedForPhone.current = cleanPhone;
        if (benefitMode === 'none' || benefitMode === 'loyalty_card') {
          setBenefitMode('loyalty_card');
          setDiscountPercent(tierDiscount);
          setFlatDiscount(0);
          setRedeemPoints(false);
          autoAppliedPctRef.current = tierDiscount;
        }
      } else if (autoLoyaltyAppliedForPhone.current && benefitMode === 'loyalty_card') {
        autoLoyaltyAppliedForPhone.current = cleanPhone;
        setDiscountPercent(0);
        setBenefitMode('none');
        autoAppliedPctRef.current = 0;
      }
    }
  }, [phone, loyaltyProfile, loyaltyConfig, benefitMode, selectedPackage]);

  // Quick Staff / Branch Add & Delete Handlers
  const handleQuickAddBranch = () => {
    if (!newBranchName.trim()) return;
    const newId = `branch-${Date.now()}`;
    const parsedSpecs = newBranchSpecialties
      .split(/[,،]+/)
      .map(s => s.trim())
      .filter(Boolean);
    addFacility({
      id: newId,
      nameAr: newBranchName.trim(),
      nameEn: newBranchName.trim(),
      branchCode: `RT-BR-0${(facilities?.length || 0) + 1}`,
      address: newBranchAddr.trim() || labInfo?.mainAddress || 'ميدان المساحة شارع الملك فيصل - الجيزة',
      city: 'القاهرة',
      phones: [labInfo?.hotline || '01100874444'],
      whatsapp: labInfo?.whatsapp || '01100874444',
      managerName: responsibleDoctor || 'أ.د. رامي مختار',
      operatingHours: 'يومياً من 8:00 ص إلى 11:00 م',
      specialties: parsedSpecs.length > 0 ? parsedSpecs : undefined,
      availableServices: parsedSpecs.length > 0 ? parsedSpecs : ['تحاليل طبية شاملة', 'سحب عينات'],
      isMainBranch: false,
      isActive: true,
      updatedAt: new Date().toISOString()
    });
    setSelectedBranchId(newId);
    setNewBranchName('');
    setNewBranchAddr('');
    setNewBranchSpecialties('');
    setAddingBranch(false);
  };

  const handleQuickAddStaff = () => {
    if (!addingRole || !newStaffName.trim()) return;
    const trimmedName = newStaffName.trim();
    const defaultTitle =
      addingRole === 'receptionist' ? 'موظف استقبال وتسجيل' :
      addingRole === 'phlebotomist' ? 'أخصائي سحب عينات' :
      addingRole === 'visit_coordinator' ? 'مسؤول زيارة منزلية' :
      'استشاري / طبيب المعمل';
    addStaffMember({
      id: `staff-${Date.now()}`,
      name: trimmedName,
      role: addingRole,
      title: newStaffTitle.trim() || defaultTitle,
      specialty: addingRole === 'pathologist' ? 'Clinical Pathology' : 'Laboratory Team',
      licenseNumber: `EGY-${Math.floor(10000 + Math.random() * 90000)}`,
      phone: '',
      branchId: selectedBranch?.id || 'branch-behteem',
      signatureLabel: trimmedName,
      isActive: true
    });
    if (addingRole === 'receptionist') setBranchRepresentative(trimmedName);
    if (addingRole === 'phlebotomist') setPhlebotomist(trimmedName);
    if (addingRole === 'visit_coordinator') setVisitSpecialist(trimmedName);
    if (addingRole === 'pathologist') setResponsibleDoctor(trimmedName);
    setNewStaffName('');
    setNewStaffTitle('');
    setAddingRole(null);
  };

  const handleQuickDeleteStaff = (role: 'receptionist' | 'phlebotomist' | 'pathologist' | 'visit_coordinator', currentName: string) => {
    const match = (staffMembers || []).find(s => s.name.trim() === currentName.trim());
    if (!match) return;
    setStaffToDelete({ role, name: match.name, id: match.id });
  };

  const confirmDeleteStaffMember = () => {
    if (!staffToDelete) return;
    deleteStaffMember(staffToDelete.id);
    const remaining = (staffMembers || []).filter(s => s.id !== staffToDelete.id && s.isActive);
    if (staffToDelete.role === 'receptionist') {
      const next = remaining.find(s => s.role === 'receptionist' || s.role === 'admin' || s.role === 'accountant');
      setBranchRepresentative(next?.name || '');
    } else if (staffToDelete.role === 'phlebotomist') {
      const next = remaining.find(s => s.role === 'phlebotomist' || s.role === 'chemist');
      setPhlebotomist(next?.name || '');
    } else if (staffToDelete.role === 'visit_coordinator') {
      const next = remaining.find(s => s.role === 'phlebotomist' || s.role === 'visit_coordinator' || s.role === 'chemist');
      setVisitSpecialist(next?.name || '');
    } else if (staffToDelete.role === 'pathologist') {
      const next = remaining.find(s => s.role === 'pathologist' || s.role === 'verifier');
      setResponsibleDoctor(next?.name || labInfo?.directorAr || 'أ.د. رامي مختار');
    }
    setStaffToDelete(null);
  };

  // Available Catalogs (Individual Tests + Profiles)
  const availableIndividualTests = useMemo(
    () => (testCatalog && testCatalog.length > 0 ? testCatalog : INITIAL_INDIVIDUAL_TESTS),
    [testCatalog]
  );

  const individualCategories = useMemo(() => {
    const cats = Array.from(new Set(availableIndividualTests.map(t => t.category).filter(Boolean)));
    return cats.sort();
  }, [availableIndividualTests]);

  const availableProfiles = useMemo(
    () => (diagnosticProfiles && diagnosticProfiles.length > 0 ? diagnosticProfiles : LAB_CATALOG),
    [diagnosticProfiles]
  );

  const isProfileTestItem = (t?: InvoiceTestItem | null) =>
    Boolean(t && (t.itemKind === 'profile' || (t.id && String(t.id).startsWith('prof-'))));

  const selectedProfileCodes = useMemo(
    () =>
      (selectedTests || [])
        .filter(isProfileTestItem)
        .map(t => String(t.code || '').toUpperCase())
        .filter(Boolean),
    [selectedTests]
  );

  const selectedIndividualCount = useMemo(
    () => (selectedTests || []).filter(t => t && !isProfileTestItem(t)).length,
    [selectedTests]
  );

  // Estimated independent A4 report pages: 1 page per profile + 1 shared page if standalone individual tests exist
  const estimatedReportPages = selectedProfileCodes.length + (selectedIndividualCount > 0 ? 1 : 0);

  // Financial Calculations
  const getTestDetails = (code?: string) => {
    if (!code) return undefined;
    const upper = code.toUpperCase();
    return testCatalog.find(t => t.code && t.code.toUpperCase() === upper)
        || INITIAL_INDIVIDUAL_TESTS.find(t => t.code && t.code.toUpperCase() === upper);
  };

  const { packageItems, extraItems } = useMemo(() => {
    if (!selectedPackage) {
      return { packageItems: [], extraItems: selectedTests || [] };
    }
    const packageCodes = new Set([
      ...(selectedPackage.includedProfiles || []).map(c => String(c || '').toUpperCase()),
      ...(selectedPackage.includedIndividualTestCodes || []).map(c => String(c || '').toUpperCase())
    ]);
    const pkg = (selectedTests || []).filter(t => t?.code && packageCodes.has(String(t.code).toUpperCase()));
    const extra = (selectedTests || []).filter(t => t?.code && !packageCodes.has(String(t.code).toUpperCase()));
    return { packageItems: pkg, extraItems: extra };
  }, [selectedPackage, selectedTests]);

  const extraTestsCost = useMemo(() => {
    if (!selectedPackage) return 0;
    return (extraItems || []).reduce((sum, t) => sum + (Number(t?.price) || 0), 0);
  }, [selectedPackage, extraItems]);

  const testsSubtotal = useMemo(() => {
    if (selectedPackage) {
      return (Number(selectedPackage.packagePrice) || 0) + extraTestsCost;
    }
    return (selectedTests || []).reduce((sum, t) => sum + (Number(t?.price) || 0), 0);
  }, [selectedPackage, selectedTests, extraTestsCost]);

  const effectiveVisitFee = bookingType === 'home_visit' ? Math.max(0, Number(homeVisitFee) || 0) : 0;
  const grossSubtotal = testsSubtotal + effectiveVisitFee;

  const grossTotalForDisplay = useMemo(() => {
    if (selectedPackage && Number(selectedPackage.originalPrice) > Number(selectedPackage.packagePrice)) {
      return Math.round(Number(selectedPackage.originalPrice) + extraTestsCost + effectiveVisitFee);
    }
    return Math.round(grossSubtotal);
  }, [selectedPackage, extraTestsCost, effectiveVisitFee, grossSubtotal]);

  const percentageDiscountAmount = selectedPackage
    ? 0
    : Math.round((testsSubtotal * Math.max(0, Math.min(100, Number(discountPercent) || 0))) / 100);

  const flatDiscountAmount = selectedPackage
    ? 0
    : Math.min(Math.max(0, testsSubtotal - percentageDiscountAmount), Math.max(0, Number(flatDiscount) || 0));

  // Points redemption value
  const pointsRedeemValue = useMemo(() => {
    if (!redeemPoints || !loyaltyProfile || loyaltyProfile.totalPoints < 100) return 0;
    const maxRedeemable100s = Math.floor(loyaltyProfile.totalPoints / 100);
    return maxRedeemable100s * loyaltyConfig.egpPer100Points;
  }, [redeemPoints, loyaltyProfile, loyaltyConfig]);

  const totalDiscount = percentageDiscountAmount + flatDiscountAmount + pointsRedeemValue;
  const netTotal = Math.max(0, grossSubtotal - totalDiscount);

  // Auto set paid amount to netTotal unless deferred payment is chosen
  useEffect(() => {
    if (paymentMethod === 'deferred') {
      setPaidAmount(0);
    } else {
      setPaidAmount(netTotal);
    }
  }, [netTotal, paymentMethod]);

  const remainingAmount = Math.max(0, netTotal - paidAmount);

  // Professional WhatsApp Booking Data Memo (Computed after all financial & package variables)
  const bookingModalData = useMemo(() => {
    const discountLabel = selectedPackage
      ? `باقة: ${selectedPackage.titleAr}`
      : (discountPercent > 0
          ? `${discountPercent}%${loyaltyProfile ? ' (خصم كارت الولاء)' : ''}`
          : (totalDiscount > 0 ? 'خصم مطبق' : 'لا يوجد'));

    const safeTests = (selectedTests || []).filter(Boolean);
    const safeExtras = (extraItems || []).filter(Boolean);

    return {
      patientName: fullName.trim() || 'العميل الكريم',
      labNumber: createdLabNum || nextLabNumber,
      barcode: nextBarcode,
      phone: phone.trim(),
      date: appointmentDate || today,
      time: appointmentTime || '09:00',
      isHomeVisit: bookingType === 'home_visit',
      address: homeAddress,
      deliveryNotes,
      visitSpecialist: visitSpecialist.trim(),
      branchRepresentative: branchRepresentative.trim(),
      branchName: selectedBranch?.nameAr || 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة',
      branchAddress: selectedBranch?.address || labInfo?.mainAddress,
      branchPhone: selectedBranch?.phones?.join(' / ') || labInfo?.phone,
      testsDetails: safeTests.map(t => ({
        nameAr: t.nameAr || t.nameEn || t.code || 'تحليل معملي',
        nameEn: t.nameEn || t.nameAr || t.code || 'Lab Test',
        code: t.code || 'TEST',
        price: Number(t.price) || 0,
        fastingInstructions: getTestDetails(t.code)?.fastingInstructions
      })),
      packageName: selectedPackage?.titleAr,
      packagePrice: selectedPackage?.packagePrice,
      packageOriginalPrice: selectedPackage?.originalPrice,
      extraTestsDetails: selectedPackage ? safeExtras.map(t => ({
        nameAr: t.nameAr || t.nameEn || t.code || 'تحليل إضافي',
        nameEn: t.nameEn || t.nameAr || t.code || 'Extra Test',
        code: t.code || 'TEST',
        price: Number(t.price) || 0
      })) : undefined,
      subtotal: grossSubtotal,
      testsSubtotal,
      grossTotal: grossTotalForDisplay,
      discountAmount: totalDiscount + (selectedPackage && selectedPackage.originalPrice > selectedPackage.packagePrice ? selectedPackage.originalPrice - selectedPackage.packagePrice : 0),
      discountLabel,
      visitFee: effectiveVisitFee,
      netAmount: netTotal,
      paidAmount,
      remainingAmount,
      paymentMethod: paymentMethod === 'cash' ? 'نقداً بالخزينة' : paymentMethod === 'visa' ? 'بطاقة ائتمانية / فيزا' : paymentMethod === 'instapay' ? 'إنستا باي InstaPay' : paymentMethod === 'deferred' ? 'آجل / غير مسدد' : String(paymentMethod),
      fastingHours: Number(fastingHours) || 0
    };
  }, [
    fullName, createdLabNum, nextLabNumber, nextBarcode, phone, appointmentDate, today,
    appointmentTime, bookingType, homeAddress, deliveryNotes, visitSpecialist, branchRepresentative,
    selectedBranch, labInfo, selectedTests, extraItems, selectedPackage, grossSubtotal,
    testsSubtotal, grossTotalForDisplay, totalDiscount, discountPercent, loyaltyProfile,
    effectiveVisitFee, netTotal, paidAmount, remainingAmount, paymentMethod, fastingHours
  ]);

  // Toggle Individual Test (keeps separate from profiles so CBC test & CBC profile don't collide)
  const handleToggleTest = (test: InvoiceTestItem) => {
    if (!test || !test.code) return;
    const testCode = String(test.code).toUpperCase();
    const exists = selectedTests.some(
      t => !isProfileTestItem(t) && t?.code && String(t.code).toUpperCase() === testCode
    );
    if (exists) {
      setSelectedTests(prev =>
        prev.filter(t => !(!isProfileTestItem(t) && t?.code && String(t.code).toUpperCase() === testCode))
      );
    } else {
      setSelectedTests(prev => [...prev, { ...test, itemKind: 'individual' }]);
    }
  };

  // Toggle Multi-Select Profile (each selected profile generates its own independent A4 page)
  const handleToggleProfile = (profile: any) => {
    if (!profile || !profile.code) return;
    const profCode = String(profile.code).toUpperCase();
    const exists = selectedTests.some(
      t => isProfileTestItem(t) && t?.code && String(t.code).toUpperCase() === profCode
    );
    if (exists) {
      setSelectedTests(prev =>
        prev.filter(t => !(isProfileTestItem(t) && t?.code && String(t.code).toUpperCase() === profCode))
      );
    } else {
      setSelectedTests(prev => [
        ...prev,
        {
          id: `prof-${profile.code}`,
          code: profile.code,
          nameAr: profile.titleAr || profile.titleEn || profile.code,
          nameEn: profile.titleEn || profile.titleAr || profile.code,
          category: profile.category || 'General Diagnostic',
          price: Number(profile.profilePrice) || 250,
          sampleType: profile.sampleType || 'Serum',
          itemKind: 'profile'
        }
      ]);
    }
  };

  const handleRemoveTest = (code: string, itemId?: string) => {
    if (itemId) {
      setSelectedTests(prev => prev.filter(t => t?.id !== itemId));
      return;
    }
    if (!code) return;
    const target = String(code).toUpperCase();
    setSelectedTests(prev => prev.filter(t => t?.code && String(t.code).toUpperCase() !== target));
  };

  // Add / Switch Package while preserving any extra user-chosen profiles or individual tests
  const handleSelectPackage = (pkgId: string) => {
    if (selectedPackageId === pkgId) {
      const currentPkg = (packages || []).find(p => p?.id === pkgId);
      const pkgCodes = new Set([
        ...((currentPkg?.includedProfiles || []).map(c => String(c || '').toUpperCase())),
        ...((currentPkg?.includedIndividualTestCodes || []).map(c => String(c || '').toUpperCase()))
      ]);
      setSelectedPackageId('');
      setSelectedTests(prev => prev.filter(t => t?.code && !pkgCodes.has(String(t.code).toUpperCase())));
      setDiscountPercent(0);
      setFlatDiscount(0);
      return;
    }

    const pkg = (packages || []).find(p => p?.id === pkgId);
    if (!pkg) return;

    const prevPkg = selectedPackageId ? (packages || []).find(p => p?.id === selectedPackageId) : null;
    const prevPkgCodes = new Set([
      ...((prevPkg?.includedProfiles || []).map(c => String(c || '').toUpperCase())),
      ...((prevPkg?.includedIndividualTestCodes || []).map(c => String(c || '').toUpperCase()))
    ]);

    setSelectedPackageId(pkg.id);

    const newPkgCodes = new Set([
      ...(pkg.includedProfiles || []).map(c => String(c || '').toUpperCase()),
      ...(pkg.includedIndividualTestCodes || []).map(c => String(c || '').toUpperCase())
    ]);

    const pkgTests: InvoiceTestItem[] = [];

    (pkg.includedProfiles || []).forEach(code => {
      if (!code) return;
      const targetCode = String(code).toUpperCase();
      const foundProfile = availableProfiles.find(p => p?.code && String(p.code).toUpperCase() === targetCode);
      if (foundProfile) {
        pkgTests.push({
          id: `prof-${foundProfile.code}`,
          code: foundProfile.code,
          nameAr: foundProfile.titleAr || foundProfile.titleEn || foundProfile.code,
          nameEn: foundProfile.titleEn || foundProfile.titleAr || foundProfile.code,
          category: foundProfile.category || 'General Diagnostic',
          price: Number(foundProfile.profilePrice) || 250,
          sampleType: foundProfile.sampleType || 'Serum',
          itemKind: 'profile'
        });
      }
    });

    (pkg.includedIndividualTestCodes || []).forEach(code => {
      if (!code) return;
      const targetCode = String(code).toUpperCase();
      const found = INITIAL_INDIVIDUAL_TESTS.find(t => t?.code && String(t.code).toUpperCase() === targetCode)
                 || (testCatalog || []).find(t => t?.code && String(t.code).toUpperCase() === targetCode);
      if (found && !pkgTests.some(t => t?.code && String(t.code).toUpperCase() === targetCode)) {
        pkgTests.push({ ...found, itemKind: 'individual' });
      }
    });

    // Preserve extra user-selected items that were NOT part of the previous package or the new package
    const keptExtras = (selectedTests || []).filter(t => {
      if (!t?.code) return false;
      const c = String(t.code).toUpperCase();
      return !prevPkgCodes.has(c) && !newPkgCodes.has(c);
    });

    setSelectedTests([...pkgTests, ...keptExtras]);
  };

  // Submit Admission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim()) {
      setFormError("يرجى إدخال اسم المريض بالكامل قبل إتمام الحفظ.");
      return;
    }
    if (!selectedTests || selectedTests.length === 0) {
      setFormError("يرجى اختيار تحليل واحد على الأقل أو باقة للمريض.");
      return;
    }
    if (bookingType === 'home_visit' && !homeAddress.trim()) {
      setFormError("يرجى إدخال عنوان الزيارة المنزلية بالكامل.");
      return;
    }

    try {
      // Safe appointment date calculation
      let safeSampleDate = new Date().toISOString();
      try {
        if (appointmentDate) {
          const timePart = (appointmentTime && appointmentTime.match(/^\d{1,2}:\d{2}$/)) ? appointmentTime : '09:00';
          const dt = new Date(`${appointmentDate}T${timePart}:00`);
          if (!isNaN(dt.getTime())) {
            safeSampleDate = dt.toISOString();
          }
        }
      } catch {
        safeSampleDate = new Date().toISOString();
      }

      const patientRecord: Patient = {
        id: `pat-${Date.now()}`,
        labNumber: nextLabNumber,
        barcode: nextBarcode,
        fullName: fullName.trim(),
        phone: phone.trim(),
        age: Number(age) || 30,
        ageUnit,
        gender,
        referringDoctorTitle: (doctorSelectionType === 'Himself' || doctorSelectionType === 'Herself') 
          ? doctorSelectionType 
          : (doctorSelectionType === 'Prof. Dr.' ? 'Prof. Dr.' : 'Dr.'),
        referringDoctorName: (doctorSelectionType === 'Himself' || doctorSelectionType === 'Herself')
          ? doctorSelectionType
          : (referringDoctor.trim() || 'أ.د. رامي مختار'),
        sampleDate: safeSampleDate,
        reportingDate: new Date().toISOString(),
        clinicalHistory: clinicalHistory.trim() || undefined,
        fastingHours: Number(fastingHours) || 0,
        bookingType,
        isHomeVisit: bookingType === 'home_visit',
        branchId: selectedBranch?.id,
        branchName: selectedBranch?.nameAr || 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة',
        visitSpecialist: bookingType === 'home_visit' ? visitSpecialist.trim() : undefined,
        branchRepresentative: branchRepresentative.trim() || undefined,
        receptionistName: branchRepresentative.trim() || undefined,
        phlebotomist: (phlebotomist.trim() || (bookingType === 'home_visit' ? visitSpecialist.trim() : '')) || undefined,
        responsibleDoctor: responsibleDoctor.trim() || undefined,
        homeAddress: bookingType === 'home_visit' ? homeAddress.trim() : undefined,
        visitFee: effectiveVisitFee,
        appointmentDate: appointmentDate || today,
        appointmentTime: appointmentTime || '09:00',
        deliveryNotes: bookingType === 'home_visit' ? deliveryNotes.trim() : undefined,
        testsSubtotal,
        totalCost: netTotal,
        discountApplied: totalDiscount,
        discountMode: selectedPackage ? 'fixed_offer' : benefitMode,
        paidAmount,
        remainingAmount,
        paymentStatus: paidAmount >= netTotal ? 'paid' : (paidAmount > 0 ? 'partial' : 'pending'),
        paymentMethod: (paymentMethod as any) || 'cash',
        loyaltyCardIssued: true,
        loyaltyCardNumber: loyaltyProfile?.cardNumber
      };

      // Create Report & Invoice via AppContext
      const createdReport = createReportFromAdmission(
        patientRecord,
        selectedTests,
        selectedPackage || undefined
      );

      // Apply loyalty points redemption or earning safely using matching INV- reference
      if (phone.trim() && createdReport) {
        try {
          const invoiceRef = `INV-${String(createdReport.reportNumber || nextLabNumber).replace(/^RT-/i, '')}`;
          if (redeemPoints && pointsRedeemValue > 0 && loyaltyProfile && (loyaltyProfile.totalPoints || 0) >= 100) {
            const pointsToRedeem = Math.floor(loyaltyProfile.totalPoints / 100) * 100;
            if (pointsToRedeem > 0) {
              redeemLoyaltyPoints(phone.trim(), pointsToRedeem, invoiceRef, pointsRedeemValue);
            }
          }
          const testsOnlyPaid = calculateTestsOnlyPaidAmount({
            paidAmount,
            visitFee: effectiveVisitFee,
            testsSubtotal,
            netAmount: netTotal
          }, loyaltyConfig);

          earnLoyaltyPoints(
            phone.trim(),
            testsOnlyPaid,
            invoiceRef,
            fullName.trim(),
            nextBarcode,
            {
              isBooking: true,
              visitFee: effectiveVisitFee,
              testsSubtotal,
              netAmount: netTotal
            }
          );
        } catch (lErr) {
          console.warn("Loyalty sync non-fatal warning:", lErr);
        }
      }

      setCreatedReportObj(createdReport);
      setCreatedLabNum(createdReport ? createdReport.reportNumber : nextLabNumber);
      setIsSubmitted(true);
      // NOTE: Do NOT immediately close the modal via onSuccess() so the user can see the confirmation and send WhatsApp/print
    } catch (err: any) {
      console.error("Admission submission error:", err);
      setFormError(`حدث خطأ أثناء حفظ وتسجيل المريض: ${err?.message || 'يرجى مراجعة البيانات'}`);
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl text-center space-y-6 max-w-2xl mx-auto my-4 animate-in zoom-in-95">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
            <Check className="w-3.5 h-3.5" />
            <span>تم التسجيل والفوترة وتأكيد الحجز</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900">تم تسجيل المريض وحجز التحاليل بنجاح!</h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            تم إصدار الفاتورة وإدراج العينة في قائمة عمل المعمل برقم كود: <strong className="text-rose-900 font-mono text-base">{createdLabNum}</strong>
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-right space-y-2.5 font-medium">
          <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
            <span className="text-slate-500">اسم المريض:</span>
            <strong className="text-slate-900 text-sm">{fullName}</strong>
          </div>
          <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
            <span className="text-slate-500">رقم التحليل بالمختبر (Lab No):</span>
            <strong className="font-mono text-rose-900 font-black text-sm">{createdLabNum}</strong>
          </div>
          <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
            <span className="text-slate-500">باركود العينة:</span>
            <strong className="font-mono text-slate-800 font-bold">{nextBarcode}</strong>
          </div>
          <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
            <span className="text-slate-500">التحاليل والصفحات بالتقرير:</span>
            <strong className="text-slate-800">
              {selectedTests.length} فحص ({createdReportObj?.profiles?.length || estimatedReportPages} صفحة A4 مستقلة)
              {selectedPackage ? ` — باقة: ${selectedPackage.titleAr}` : ''}
            </strong>
          </div>
          <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
            <span className="text-slate-500">
              {bookingType === 'home_visit' ? 'مندوب الزيارة المنزلية:' : 'مندوب استقبال الفرع:'}
            </span>
            <strong className="text-slate-800">
              {bookingType === 'home_visit' ? visitSpecialist : `${branchRepresentative} (${selectedBranch?.nameAr || 'الفرع الرئيسي'})`}
            </strong>
          </div>
          <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
            <span className="text-slate-500">الحساب المالي:</span>
            <strong className="font-mono text-emerald-700">المطلوب: {netTotal} ج.م | المدفوع: {paidAmount} ج.م | المتبقي: {remainingAmount} ج.م</strong>
          </div>
          {phone.trim() && (
            <div className="flex flex-col gap-1 border-t border-slate-200/60 pt-2 text-right">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-bold">كارت ونقاط الولاء التلقائية:</span>
                <span className="inline-flex items-center gap-1 font-mono text-amber-700 font-bold bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  <Gift className="w-3.5 h-3.5 text-amber-600" />
                  +{pointsForAmount(calculateTestsOnlyPaidAmount({ paidAmount, visitFee: effectiveVisitFee, testsSubtotal, netAmount: netTotal }, loyaltyConfig), loyaltyConfig)} نقطة
                </span>
              </div>
              <p className="text-[10px] text-slate-500">
                تم احتساب النقاط بناءً على المبلغ المدفوع للتحاليل فقط ({calculateTestsOnlyPaidAmount({ paidAmount, visitFee: effectiveVisitFee, testsSubtotal, netAmount: netTotal }, loyaltyConfig)} ج.م) {effectiveVisitFee > 0 ? `(مع استبعاد رسوم الزيارة ${effectiveVisitFee} ج.م)` : ''}، وتم إنشاء/تحديث كارت الولاء الذكي للمريض تلقائياً.
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* WhatsApp Button */}
          <button
            type="button"
            onClick={() => setIsWhatsAppModalOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black text-xs shadow-md shadow-emerald-950/20 transition-all cursor-pointer active:scale-98"
          >
            <MessageCircle className="w-4 h-4 text-emerald-200" />
            <span>إرسال رسالة الحجز عبر واتساب</span>
          </button>

          {/* Go to Diagnostic Editor */}
          <button
            type="button"
            onClick={() => {
              if (createdReportObj) {
                setSelectedReportId(createdReportObj.id);
              }
              setActiveTab('diagnostic_editor');
              if (isModal && onSuccess) onSuccess();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-rose-900 hover:bg-rose-800 text-white font-black text-xs shadow-md transition-colors cursor-pointer"
          >
            <FlaskConical className="w-4 h-4" />
            <span>الانتقال لإدخال نتائج التحاليل</span>
          </button>

          {/* Print Patient Sheet (Lab Bench A4) */}
          <button
            type="button"
            onClick={() => {
              if (createdReportObj) {
                openPatientSheet(createdReportObj);
              }
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs transition-colors cursor-pointer shadow-sm"
          >
            <ClipboardList className="w-4 h-4 text-rose-300" />
            <span>طباعة Patient Sheet للمعمل (A4)</span>
          </button>

          {/* Print Invoice */}
          <button
            type="button"
            onClick={() => {
              if (createdReportObj && onOpenInvoice) {
                if (isModal && onSuccess) onSuccess();
                onOpenInvoice(createdReportObj);
              }
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-300" />
            <span>طباعة الفاتورة والإيصال</span>
          </button>

          {/* Register Another Patient */}
          <button
            type="button"
            onClick={() => {
              setIsSubmitted(false);
              setFullName('');
              setPhone('');
              setClinicalHistory('');
              setSelectedPackageId('');
              setBenefitMode('none');
              setDiscountPercent(0);
              setFlatDiscount(0);
              setRedeemPoints(false);
              setHomeAddress('');
              setDeliveryNotes('');
              autoLoyaltyAppliedForPhone.current = '';
              setSelectedTests([DEFAULT_CBC_PROFILE_ITEM]);
              setCustomLabNumber('');
              setCustomBarcode('');
              setCreatedReportObj(null);
            }}
            className="w-full sm:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>تسجيل حالة جديدة أخرى</span>
          </button>
        </div>

        {isModal && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                if (onSuccess) onSuccess();
              }}
              className="px-4 py-2 text-xs text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
            >
              إغلاق النافذة
            </button>
          </div>
        )}

        <WhatsAppBookingModal isOpen={isWhatsAppModalOpen} onClose={() => setIsWhatsAppModalOpen(false)} bookingData={bookingModalData} />
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${isModal ? 'p-1' : ''}`}>
      {/* Header */}
      {!isModal && (
        <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-rose-900/40">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-rose-600/30 rounded-xl border border-rose-500/40 text-rose-300">
                  <UserPlus className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight">تسجيل مريض جديد وحجز التحاليل والفوترة</h1>
                  <p className="text-slate-300 text-xs sm:text-sm font-medium">
                    تسجيل شامل يربط ملف المريض مباشرة بالخزينة المالية، وقائمة عمل المعمل، ونظام كروت ونقاط الولاء
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/80 px-4 py-2.5 rounded-xl border border-slate-700 text-left font-mono">
              <span className="text-[10px] text-slate-400 block">رقم المعمل المقترح:</span>
              <span className="font-bold text-rose-300 text-sm">{nextLabNumber}</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {formError && (
          <div className="lg:col-span-12 p-4 bg-rose-50 border-2 border-rose-300 text-rose-900 rounded-2xl text-xs font-bold flex items-start gap-2.5 shadow-sm animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-black text-rose-950 block text-sm">تنبيه في استكمال البيانات:</span>
              <span>{formError}</span>
            </div>
            <button
              type="button"
              onClick={() => setFormError(null)}
              className="text-rose-500 hover:text-rose-800 text-xs font-bold px-2 py-0.5 rounded cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Left Column: Demographics & Test Selector (Col 7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Patient Demographics */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <User className="w-5 h-5 text-rose-700" />
              <h2 className="font-black text-slate-800 text-base">البيانات الشخصية والطبية للمريض</h2>
            </div>

            {/* Lab Number & Barcode Identity Row */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 font-bold">رقم المعمل:</span>
                  <span className="font-mono font-black text-rose-900 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-xs">
                    {nextLabNumber}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 font-bold">باركود العينة:</span>
                  <span className="font-mono font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 text-xs">
                    {nextBarcode}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditingIdentity(!isEditingIdentity)}
                className="text-[11px] font-bold text-rose-700 hover:text-rose-900 underline cursor-pointer"
              >
                {isEditingIdentity ? 'إلغاء التعديل اليدوي' : 'تعديل رقم المعمل أو الباركود يدوياً'}
              </button>
            </div>

            {isEditingIdentity && (
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs animate-in fade-in">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">رقم المعمل اليدوي:</label>
                  <input
                    type="text"
                    value={customLabNumber}
                    onChange={(e) => setCustomLabNumber(e.target.value)}
                    placeholder={suggestedLabNumber}
                    className="w-full bg-white border border-amber-300 rounded-lg p-2 font-mono text-xs"
                  />
                  <span className="text-[10px] text-slate-500">اتركه فارغاً للاعتماد على التسلسل التلقائي</span>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">باركود العينة اليدوي:</label>
                  <input
                    type="text"
                    value={customBarcode}
                    onChange={(e) => setCustomBarcode(e.target.value)}
                    placeholder={suggestedBarcode}
                    className="w-full bg-white border border-amber-300 rounded-lg p-2 font-mono text-xs"
                  />
                  <span className="text-[10px] text-slate-500">اتركه فارغاً للاعتماد على باركود المعمل التلقائي</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  الاسم الرباعي للمريض: <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: محمد السيد إبراهيم الشناوي"
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  رقم الهاتف / الواتساب:
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010XXXXXXXX"
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none text-left"
                    dir="ltr"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                </div>
                {loyaltyProfile && (
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>مشترك في نادي الولاء: كارت {loyaltyProfile.tier} ({loyaltyProfile.totalPoints} نقطة)</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700 mb-1">السن:</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
                <div className="w-24">
                  <label className="block text-xs font-bold text-slate-700 mb-1">الوحدة:</label>
                  <select
                    value={ageUnit}
                    onChange={(e) => setAgeUnit(e.target.value as any)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  >
                    <option value="years">سنة</option>
                    <option value="months">شهر</option>
                    <option value="days">يوم</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الجنس:</label>
                <select
                  value={gender}
                  onChange={(e) => {
                    const g = e.target.value as any;
                    setGender(g);
                    if (g === 'female' && doctorSelectionType === 'Himself') {
                      setDoctorSelectionType('Herself');
                      setReferringDoctor('Herself');
                    } else if (g === 'male' && doctorSelectionType === 'Herself') {
                      setDoctorSelectionType('Himself');
                      setReferringDoctor('Himself');
                    }
                  }}
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                >
                  <option value="male">ذكر (Male)</option>
                  <option value="female">أنثى (Female)</option>
                  <option value="child">أطفال (Child)</option>
                  <option value="newborn">حديثي الولادة (Newborn)</option>
                </select>
              </div>

              {/* Referring Doctor: Himself / Herself / Prof. Dr / خانة الإضافة اليدوية */}
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  الطبيب المعالج / جهة التحويل:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-5">
                    <select
                      value={doctorSelectionType}
                      onChange={(e) => {
                        const val = e.target.value as 'Himself' | 'Herself' | 'Prof. Dr.' | 'manual';
                        setDoctorSelectionType(val);
                        if (val === 'Himself') {
                          setReferringDoctor('Himself');
                        } else if (val === 'Herself') {
                          setReferringDoctor('Herself');
                        } else if (val === 'Prof. Dr.') {
                          if (referringDoctor === 'Himself' || referringDoctor === 'Herself' || !referringDoctor) {
                            setReferringDoctor('أ.د. رامي مختار');
                          }
                        }
                      }}
                      className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    >
                      <option value="Himself">Himself (طلب فحص ذاتي)</option>
                      <option value="Herself">Herself (طلب فحص ذاتي)</option>
                      <option value="Prof. Dr.">Prof. Dr. (أستاذ دكتور)</option>
                      <option value="manual">خانة الإضافة اليدوية (كتابة اسم الطبيب)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-7">
                    {doctorSelectionType === 'Himself' || doctorSelectionType === 'Herself' ? (
                      <div className="flex items-center gap-2 h-full px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>طلب فحص ذاتي ({doctorSelectionType}) — تم اعتماده بدون طبيب خارجي</span>
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={referringDoctor}
                        onChange={(e) => setReferringDoctor(e.target.value)}
                        placeholder={doctorSelectionType === 'Prof. Dr.' ? 'اسم الطبيب (مثال: أ.د. رامي مختار)' : 'اكتب اسم الطبيب أو العيادة أو المستشفى يدوياً...'}
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none font-semibold text-slate-800"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ساعات الصيام:</label>
                <input
                  type="number"
                  min={0}
                  max={24}
                  value={fastingHours}
                  onChange={(e) => setFastingHours(Number(e.target.value))}
                  placeholder="0 إذا غير صائم"
                  className="w-full text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">التاريخ المرضي / ملاحظات الطبيب:</label>
                <input
                  type="text"
                  value={clinicalHistory}
                  onChange={(e) => setClinicalHistory(e.target.value)}
                  placeholder="مثال: مريض سكر وضغط، يعاني من إجهاد وشحوب..."
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Tests & Packages Selection */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-rose-700" />
                <h2 className="font-black text-slate-800 text-base">التحاليل والباقات المطلوبة للحجز</h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-rose-50 text-rose-900 border border-rose-200">
                  {selectedTests.length} فحص مختار
                </span>
                {selectedTests.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPackageId('');
                      setSelectedTests([]);
                    }}
                    className="text-[11px] font-bold text-red-600 hover:text-red-800 p-1 cursor-pointer"
                  >
                    تفريغ الكل
                  </button>
                )}
              </div>
            </div>

            {/* Tabbed Quick-Pick Bar (Individual Tests | Packages | Profiles | Smart Search) */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 flex-1">
                  <button
                    type="button"
                    onClick={() => setQuickPickTab('individual')}
                    className={`px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      quickPickTab === 'individual' ? 'bg-rose-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>التحاليل المنفردة ({availableIndividualTests.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickPickTab('packages')}
                    className={`px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      quickPickTab === 'packages' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>الباقات الشاملة ({packages.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickPickTab('profiles')}
                    className={`px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      quickPickTab === 'profiles' ? 'bg-indigo-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>البروفايلات ({availableProfiles.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickPickTab('smart')}
                    className={`px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      quickPickTab === 'smart' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>بحث ذكي موحد</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const res = forceSyncCatalog();
                    setCatalogSyncFeedback(`تم تحديث ومزامنة الكتالوج (${res.testsCount} فحص + ${res.profilesCount} بروفايل + ${res.packagesCount} باقة).`);
                    setTimeout(() => setCatalogSyncFeedback(null), 4500);
                  }}
                  className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-2 rounded-xl border border-emerald-200 flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                  title="مزامنة فورية للكتالوج"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>تحديث الكتالوج</span>
                </button>
              </div>

              {catalogSyncFeedback && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-[11px] font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{catalogSyncFeedback}</span>
                </div>
              )}

              {/* Active Selected Package Banner */}
              {selectedPackage && (
                <div className="bg-gradient-to-br from-amber-50 via-rose-50 to-amber-50/50 p-4 rounded-2xl border-2 border-amber-300/80 shadow-sm space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-amber-500 text-white font-black text-[10px]">
                          باقة الحجز المعتمدة
                        </span>
                        <span className="font-mono font-bold text-xs text-slate-600 bg-white/80 px-2 py-0.5 rounded border border-amber-200">
                          {selectedPackage.code}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                          خصم {selectedPackage.discountPercentage}%
                        </span>
                      </div>
                      <h3 className="font-black text-slate-900 text-sm">{selectedPackage.titleAr}</h3>
                    </div>

                    <div className="text-left flex-shrink-0">
                      <div className="font-mono font-black text-base text-emerald-700">
                        {selectedPackage.packagePrice} <span className="text-xs font-sans">ج.م</span>
                      </div>
                      <div className="text-[11px] line-through text-slate-400 font-mono">
                        {selectedPackage.originalPrice} ج.م
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectPackage(selectedPackage.id)}
                        className="text-[11px] font-bold text-red-600 hover:text-red-800 mt-1 cursor-pointer block text-left"
                      >
                        إلغاء الباقة ✕
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 1: Quick-Pick Individual Tests */}
              {quickPickTab === 'individual' && (
                <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-3.5 space-y-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                    <input
                      type="text"
                      value={individualQuery}
                      onChange={(e) => setIndividualQuery(e.target.value)}
                      placeholder="بحث سريع في التحاليل المنفردة بالاسم العربي أو الإنجليزي أو الكود (Hb, TSH, Vit D...)"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl pr-9 pl-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  {/* Category Filter Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    <button
                      type="button"
                      onClick={() => setIndividualCategory('all')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                        individualCategory === 'all'
                          ? 'bg-rose-900 text-white'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      الكل ({availableIndividualTests.length})
                    </button>
                    {individualCategories.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setIndividualCategory(cat)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                          individualCategory === cat
                            ? 'bg-rose-900 text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Quick-Pick Individual Tests Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-64 overflow-y-auto pr-0.5">
                    {availableIndividualTests
                      .filter(t => {
                        const matchCat = individualCategory === 'all' || t.category === individualCategory;
                        if (!matchCat) return false;
                        const q = individualQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          (t.code || '').toLowerCase().includes(q) ||
                          (t.nameAr || '').toLowerCase().includes(q) ||
                          (t.nameEn || '').toLowerCase().includes(q)
                        );
                      })
                      .slice(0, 80)
                      .map(test => {
                        const codeUpper = String(test.code || '').toUpperCase();
                        const isPicked = selectedTests.some(
                          st => !isProfileTestItem(st) && st.code && String(st.code).toUpperCase() === codeUpper
                        );
                        return (
                          <button
                            key={test.id || test.code}
                            type="button"
                            onClick={() => handleToggleTest(test as InvoiceTestItem)}
                            className={`p-2 rounded-xl border text-right transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              isPicked
                                ? 'bg-rose-900 text-white border-rose-900 shadow-xs'
                                : 'bg-white hover:bg-rose-50/70 text-slate-800 border-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                                  isPicked
                                    ? 'bg-emerald-500 border-emerald-400 text-white'
                                    : 'bg-slate-50 border-slate-300'
                                }`}
                              >
                                {isPicked && <Check className="w-3 h-3" />}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`font-mono text-[10px] font-black px-1.5 py-0.2 rounded ${
                                      isPicked ? 'bg-white/20 text-white' : 'bg-rose-50 text-rose-900'
                                    }`}
                                  >
                                    {test.code}
                                  </span>
                                  <span className="text-[11px] font-bold truncate">{test.nameAr}</span>
                                </div>
                                <span
                                  className={`text-[10px] block truncate ${isPicked ? 'text-rose-200' : 'text-slate-500'}`}
                                  dir="ltr"
                                >
                                  {test.nameEn}
                                </span>
                              </div>
                            </div>
                            <span
                              className={`font-mono text-[11px] font-black shrink-0 ${
                                isPicked ? 'text-emerald-300' : 'text-emerald-700'
                              }`}
                            >
                              {test.price} ج.م
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* TAB 2: Quick-Pick All Packages */}
              {quickPickTab === 'packages' && (
                <div className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-3.5 space-y-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                    <input
                      type="text"
                      value={packageQuickFilter}
                      onChange={(e) => setPackageQuickFilter(e.target.value)}
                      placeholder="تصفية سريعة للباقات الشاملة..."
                      className="w-full text-xs bg-white border border-amber-200 rounded-xl pr-9 pl-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-0.5">
                    {packages
                      .filter(pkg => {
                        const q = packageQuickFilter.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          (pkg.titleAr || '').toLowerCase().includes(q) ||
                          (pkg.titleEn || '').toLowerCase().includes(q) ||
                          (pkg.code || '').toLowerCase().includes(q)
                        );
                      })
                      .map(pkg => {
                        const isActive = selectedPackageId === pkg.id;
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => handleSelectPackage(pkg.id)}
                            className={`p-3 rounded-xl border text-right transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              isActive
                                ? 'bg-gradient-to-r from-amber-600 to-rose-800 text-white border-amber-600 shadow-sm'
                                : 'bg-white hover:bg-amber-50 text-slate-800 border-amber-200/80'
                            }`}
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <Package className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-amber-200' : 'text-amber-700'}`} />
                                <span className="text-xs font-black truncate">{pkg.titleAr}</span>
                              </div>
                              <p className={`text-[10px] truncate ${isActive ? 'text-amber-100' : 'text-slate-500'}`}>
                                {(pkg.includedProfiles?.length || 0) + (pkg.includedIndividualTestCodes?.length || 0)} فحص وبروفايل · خصم {pkg.discountPercentage}%
                              </p>
                            </div>
                            <div className="text-left shrink-0">
                              <span className={`font-mono text-xs font-black block ${isActive ? 'text-white' : 'text-emerald-700'}`}>
                                {pkg.packagePrice} ج.م
                              </span>
                              <span className={`font-mono text-[10px] line-through ${isActive ? 'text-amber-200' : 'text-slate-400'}`}>
                                {pkg.originalPrice}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* TAB 3: Quick-Pick Multi-Profile Grid */}
              {quickPickTab === 'profiles' && (
                <div className="bg-indigo-50/50 border border-indigo-200/80 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-indigo-950">
                      اختيار البروفايلات التشخيصية (كل بروفايل يُطبع في صفحة A4 مستقلة):
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-indigo-700 text-white font-mono">
                      {selectedProfileCodes.length} بروفايل ({estimatedReportPages} {estimatedReportPages === 1 ? 'صفحة' : 'صفحات'})
                    </span>
                  </div>

                  <input
                    type="text"
                    value={profileQuickFilter}
                    onChange={(e) => setProfileQuickFilter(e.target.value)}
                    placeholder="تصفية سريعة للبروفايلات (مثال: CBC, LFT, KFT, LIPID, THYROID...)"
                    className="w-full text-[11px] bg-white border border-indigo-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-0.5">
                    {availableProfiles
                      .filter(p => {
                        const q = profileQuickFilter.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          (p.code || '').toLowerCase().includes(q) ||
                          (p.titleEn || '').toLowerCase().includes(q) ||
                          (p.titleAr || '').toLowerCase().includes(q)
                        );
                      })
                      .map(profile => {
                        const isChecked = selectedProfileCodes.includes(String(profile.code).toUpperCase());
                        return (
                          <button
                            key={profile.code}
                            type="button"
                            onClick={() => handleToggleProfile(profile)}
                            className={`p-2 rounded-xl border text-right transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              isChecked
                                ? 'bg-indigo-900 text-white border-indigo-900 shadow-xs'
                                : 'bg-white hover:bg-indigo-50 text-slate-800 border-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                                  isChecked
                                    ? 'bg-emerald-500 border-emerald-400 text-white'
                                    : 'bg-slate-50 border-slate-300'
                                }`}
                              >
                                {isChecked && <Check className="w-3 h-3" />}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`font-mono text-[10px] font-black px-1.5 py-0.2 rounded ${
                                      isChecked ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-900'
                                    }`}
                                  >
                                    {profile.code}
                                  </span>
                                  <span className="text-[11px] font-bold truncate">
                                    {profile.titleAr || profile.titleEn}
                                  </span>
                                </div>
                                <span
                                  className={`text-[10px] block truncate ${
                                    isChecked ? 'text-indigo-200' : 'text-slate-500'
                                  }`}
                                  dir="ltr"
                                >
                                  {profile.titleEn} · {(profile.parameters || []).length} params · صفحة مستقلة
                                </span>
                              </div>
                            </div>
                            <span
                              className={`font-mono text-[11px] font-black shrink-0 ${
                                isChecked ? 'text-emerald-300' : 'text-emerald-700'
                              }`}
                            >
                              {Number(profile.profilePrice) || 250} ج.م
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* TAB 4: Smart Unified Search */}
              {quickPickTab === 'smart' && (
                <SmartTestSearch
                  packages={packages}
                  profiles={availableProfiles}
                  individualTests={availableIndividualTests as any}
                  selectedItemCodes={(selectedTests || []).filter(t => !isProfileTestItem(t)).map(t => t?.code || '').filter(Boolean)}
                  selectedProfileCodes={selectedProfileCodes}
                  selectedPackageId={selectedPackageId}
                  onToggleTest={handleToggleTest}
                  onSelectPackage={(pkg) => handleSelectPackage(pkg.id)}
                  onToggleProfile={handleToggleProfile}
                  compact={true}
                />
              )}
            </div>

            {/* Selected Tests List */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800">
                  قائمة الفحوصات المختارة للحجز ({selectedTests.length} فحص):
                </span>
                <span className="text-xs font-mono font-black text-rose-900">
                  الإجمالي: {testsSubtotal} ج.م
                </span>
              </div>

              {selectedTests.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                  لم يتم اختيار أي تحاليل بعد. استخدم شريط البحث الذكي أعلاه أو اختر باقة شاملة.
                </div>
              ) : selectedPackage ? (
                <div className="space-y-3">
                  {/* Group 1: Tests included in the approved package */}
                  <div className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-3 space-y-2">
                    <div className="flex items-center justify-between pb-1.5 border-b border-amber-200/60">
                      <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-amber-700" />
                        <span>فحوصات الباقة المعتمدة ({packageItems.length} فحص):</span>
                      </span>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                        مشمولة ضمن سعر الباقة ({selectedPackage.packagePrice} ج.م)
                      </span>
                    </div>

                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {packageItems.map(test => {
                        const details = getTestDetails(test.code);
                        const normalDisplay = details?.textReference 
                          || (details?.minNormal !== undefined && details?.maxNormal !== undefined 
                              ? `${details.minNormal} - ${details.maxNormal} ${details.unit || ''}`.trim()
                              : 'معتمد طبياً');
                        const unitDisplay = details?.unit || test.unit || 'Score / Units';
                        const sampleDisplay = details?.sampleType || test.sampleType || 'Serum';

                        return (
                          <div
                            key={test.code}
                            className="p-2 rounded-xl bg-white border border-amber-100 text-xs flex items-center justify-between hover:border-amber-300 transition-colors"
                          >
                            <div className="flex-1 min-w-0 pr-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px]">
                                  {test.code}
                                </span>
                                <span className="font-bold text-slate-900">{test.nameAr}</span>
                                <span className="text-[10px] text-slate-500">({test.nameEn})</span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                  {test.category}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 text-[10px] text-slate-600 mt-1 flex-wrap">
                                <span className="text-rose-900 font-semibold">
                                  النورمال: <strong className="font-mono text-slate-900">{normalDisplay}</strong>
                                </span>
                                <span>•</span>
                                <span className="text-indigo-900 font-semibold">
                                  الوحدة: <strong className="font-mono text-slate-900">{unitDisplay}</strong>
                                </span>
                                <span>•</span>
                                <span className="text-slate-500">
                                  العينة: {sampleDisplay}
                                </span>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md shrink-0">
                              ✓ مشمول
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Group 2: Additional individual tests on top of package if any */}
                  {extraItems.length > 0 && (
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
                      <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <FlaskConical className="w-3.5 h-3.5 text-rose-700" />
                          <span>تحاليل إضافية منفردة مطلوبة ({extraItems.length}):</span>
                        </span>
                        <span className="text-xs font-mono font-bold text-rose-900">
                          +{extraItems.reduce((sum, t) => sum + t.price, 0)} ج.م
                        </span>
                      </div>

                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {extraItems.map(test => {
                          const details = getTestDetails(test.code);
                          const normalDisplay = details?.textReference 
                            || (details?.minNormal !== undefined && details?.maxNormal !== undefined 
                                ? `${details.minNormal} - ${details.maxNormal} ${details.unit || ''}`.trim()
                                : 'معتمد طبياً');
                          const unitDisplay = details?.unit || test.unit || 'Score / Units';
                          const sampleDisplay = details?.sampleType || test.sampleType || 'Serum';

                          return (
                            <div
                              key={test.id || test.code}
                              className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs flex items-center justify-between hover:border-slate-300 transition-colors"
                            >
                              <div className="flex-1 min-w-0 pr-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-[10px]">
                                    {test.code}
                                  </span>
                                  {isProfileTestItem(test) && (
                                    <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-900 font-bold text-[10px]">
                                      بروفايل (صفحة مستقلة)
                                    </span>
                                  )}
                                  <span className="font-bold text-slate-900">{test.nameAr}</span>
                                  <span className="text-[10px] text-slate-500">({test.nameEn})</span>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                    {test.category}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 text-[10px] text-slate-600 mt-1 flex-wrap">
                                  <span className="text-rose-900 font-semibold">
                                    النورمال: <strong className="font-mono text-slate-900">{normalDisplay}</strong>
                                  </span>
                                  <span>•</span>
                                  <span className="text-indigo-900 font-semibold">
                                    الوحدة: <strong className="font-mono text-slate-900">{unitDisplay}</strong>
                                  </span>
                                  <span>•</span>
                                  <span className="text-slate-500">
                                    العينة: {sampleDisplay}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0 mr-2">
                                <span className="font-mono font-bold text-slate-900">{test.price} ج.م</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveTest(test.code, test.id)}
                                  className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                                  title="حذف هذا التحليل"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Pure profiles & individual tests list */
                <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                  {selectedTests.map(test => {
                    const details = getTestDetails(test.code);
                    const isProf = isProfileTestItem(test);
                    const normalDisplay = details?.textReference 
                      || (details?.minNormal !== undefined && details?.maxNormal !== undefined 
                          ? `${details.minNormal} - ${details.maxNormal} ${details.unit || ''}`.trim()
                          : (isProf ? 'جداول البروفايل الكاملة (صفحة مستقلة)' : 'معتمد طبياً'));
                    const unitDisplay = details?.unit || test.unit || 'Multi-parameter';
                    const sampleDisplay = details?.sampleType || test.sampleType || 'Serum';

                    return (
                      <div
                        key={test.id || test.code}
                        className={`p-2.5 rounded-xl border text-xs flex items-center justify-between transition-colors shadow-2xs ${
                          isProf ? 'border-indigo-200 bg-indigo-50/30 hover:border-indigo-300' : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex-1 min-w-0 pr-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`font-mono font-bold px-1.5 py-0.5 rounded border text-[10px] ${
                              isProf ? 'bg-indigo-100 text-indigo-900 border-indigo-200' : 'bg-rose-50 text-rose-900 border-rose-200'
                            }`}>
                              {test.code}
                            </span>
                            {isProf && (
                              <span className="px-1.5 py-0.5 rounded bg-indigo-700 text-white font-bold text-[10px]">
                                صفحة A4 مستقلة
                              </span>
                            )}
                            <span className="font-bold text-slate-900">{test.nameAr}</span>
                            <span className="text-[10px] text-slate-500">({test.nameEn})</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {test.category}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-[10px] text-slate-600 mt-1 flex-wrap">
                            <span className="text-rose-900 font-semibold">
                              المعدل الطبيعي: <strong className="font-mono text-slate-900">{normalDisplay}</strong>
                            </span>
                            <span>•</span>
                            <span className="text-indigo-900 font-semibold">
                              الوحدة: <strong className="font-mono text-slate-900">{unitDisplay}</strong>
                            </span>
                            <span>•</span>
                            <span className="text-slate-500">
                              العينة: {sampleDisplay}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 mr-2">
                          <span className="font-mono font-bold text-slate-900">{test.price} ج.م</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTest(test.code, test.id)}
                            className="text-slate-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                            title="حذف هذا التحليل"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Financial Billing & Loyalty Cards (Col 5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5 sticky top-28">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <CreditCard className="w-5 h-5 text-emerald-700" />
              <h2 className="font-black text-slate-800 text-base">الفوترة والخزينة ونقاط الولاء</h2>
            </div>

            {/* Booking Type: Branch or Home Visit */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-slate-700">نوع الحجز ومقر السحب والمندوب المسؤول:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setBookingType('branch')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    bookingType === 'branch'
                      ? 'bg-rose-900 text-white border-rose-900 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>حضور لفرع المعمل</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBookingType('home_visit')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    bookingType === 'home_visit'
                      ? 'bg-rose-900 text-white border-rose-900 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span>زيارة منزلية (+{homeVisitFee} ج.م)</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1 text-xs">يوم الحجز:</label>
                  <input type="date" value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1 text-xs">ساعة الحجز:</label>
                  <input type="time" value={appointmentTime} onChange={(e) => setAppointmentTime(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-mono" />
                </div>
              </div>

              {/* Branch + Staff + Responsible Doctor (Available for BOTH Branch & Home Visit) */}
              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3 text-xs">
                {/* Branch Selection + Specialties + Inline Add Branch */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-emerald-700" />
                      <span>الفرع المسجل به المريض (لربط الحسابات والتقارير):</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setAddingBranch(prev => !prev)}
                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                    >
                      {addingBranch ? 'إغلاق' : '+ إضافة فرع'}
                    </button>
                  </div>
                  <select
                    value={selectedBranch?.id || ''}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="w-full bg-white border border-emerald-300 rounded-lg p-2 text-xs font-black text-slate-900"
                  >
                    {activeBranches.map(b => (
                      <option key={b.id} value={b.id}>{b.nameAr}{b.branchCode ? ` (${b.branchCode})` : ''}</option>
                    ))}
                  </select>
                  {selectedBranch && (
                    <div className="bg-white/90 border border-emerald-200/80 rounded-lg p-2 space-y-1">
                      <div className="text-[10px] text-slate-600 flex items-center justify-between gap-2">
                        <span className="truncate">{selectedBranch.address}</span>
                        {selectedBranch.phones?.[0] && (
                          <span className="font-mono font-bold text-emerald-800 shrink-0">{selectedBranch.phones[0]}</span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-[10px] font-bold text-emerald-900">تخصصات الفرع:</span>
                        {getBranchDisplaySpecialties(selectedBranch).map(spec => (
                          <span key={spec} className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900">
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {addingBranch && (
                    <div className="mt-2 p-2.5 bg-white border border-emerald-300 rounded-lg space-y-1.5">
                      <input
                        type="text"
                        value={newBranchName}
                        onChange={(e) => setNewBranchName(e.target.value)}
                        placeholder="اسم الفرع الجديد..."
                        className="w-full p-1.5 border border-slate-200 rounded text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={newBranchAddr}
                        onChange={(e) => setNewBranchAddr(e.target.value)}
                        placeholder="عنوان الفرع..."
                        className="w-full p-1.5 border border-slate-200 rounded text-xs"
                      />
                      <input
                        type="text"
                        value={newBranchSpecialties}
                        onChange={(e) => setNewBranchSpecialties(e.target.value)}
                        placeholder="تخصصات الفرع (افصل بفاصلة: أمراض الدم، كيمياء، هرمونات...)"
                        className="w-full p-1.5 border border-slate-200 rounded text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleQuickAddBranch}
                        className="w-full py-1.5 rounded bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                      >
                        حفظ الفرع واختياره
                      </button>
                    </div>
                  )}
                </div>

                {/* Receptionist */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                      <span>موظف الاستقبال:</span>
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setAddingRole(addingRole === 'receptionist' ? null : 'receptionist')}
                        className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                      >
                        + إضافة
                      </button>
                      {branchReceptionTeam.some(s => s.name === branchRepresentative) && (
                        <button
                          type="button"
                          onClick={() => handleQuickDeleteStaff('receptionist', branchRepresentative)}
                          title="حذف الموظف المحدد"
                          className="p-1 rounded bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <select
                      value={branchReceptionTeam.some(s => s.name === branchRepresentative) ? branchRepresentative : '__custom__'}
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') {
                          setBranchRepresentative(e.target.value);
                        }
                      }}
                      className="w-full bg-white border border-emerald-200 rounded-lg p-2 text-xs font-bold text-slate-800"
                    >
                      {branchReceptionTeam.map(m => (
                        <option key={m.id} value={m.name}>{m.name} — {m.title}</option>
                      ))}
                      <option value="__custom__">إدخال اسم موظف استقبال يدوياً...</option>
                    </select>
                    <input
                      type="text"
                      value={branchRepresentative}
                      onChange={(e) => setBranchRepresentative(e.target.value)}
                      placeholder="اسم موظف الاستقبال"
                      className="w-full bg-white border border-emerald-200 rounded-lg p-1.5 text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>

                {/* Phlebotomist */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-teal-700" />
                      <span>مسؤول السحب:</span>
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setAddingRole(addingRole === 'phlebotomist' ? null : 'phlebotomist')}
                        className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-teal-300 text-teal-800 hover:bg-teal-50 cursor-pointer"
                      >
                        + إضافة
                      </button>
                      {homeVisitTeam.some(s => s.name === phlebotomist) && (
                        <button
                          type="button"
                          onClick={() => handleQuickDeleteStaff('phlebotomist', phlebotomist)}
                          title="حذف مسؤول السحب المحدد"
                          className="p-1 rounded bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <select
                      value={homeVisitTeam.some(s => s.name === phlebotomist) ? phlebotomist : '__custom__'}
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') {
                          setPhlebotomist(e.target.value);
                        }
                      }}
                      className="w-full bg-white border border-emerald-200 rounded-lg p-2 text-xs font-bold text-slate-800"
                    >
                      {homeVisitTeam.map(m => (
                        <option key={m.id} value={m.name}>{m.name} — {m.title}</option>
                      ))}
                      <option value="__custom__">إدخال اسم مسؤول السحب يدوياً...</option>
                    </select>
                    <input
                      type="text"
                      value={phlebotomist}
                      onChange={(e) => setPhlebotomist(e.target.value)}
                      placeholder="اسم مسؤول السحب"
                      className="w-full bg-white border border-emerald-200 rounded-lg p-1.5 text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>

                {/* Responsible Doctor */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-rose-950 flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5 text-rose-700" />
                      <span>الطبيب المسؤول:</span>
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setAddingRole(addingRole === 'pathologist' ? null : 'pathologist')}
                        className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-rose-300 text-rose-800 hover:bg-rose-50 cursor-pointer"
                      >
                        + إضافة طبيب
                      </button>
                      {doctorsTeam.some(s => s.name === responsibleDoctor) && (
                        <button
                          type="button"
                          onClick={() => handleQuickDeleteStaff('pathologist', responsibleDoctor)}
                          title="حذف الطبيب المحدد"
                          className="p-1 rounded bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <select
                      value={doctorsTeam.some(s => s.name === responsibleDoctor) ? responsibleDoctor : '__custom__'}
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') {
                          setResponsibleDoctor(e.target.value);
                        }
                      }}
                      className="w-full bg-white border border-rose-200 rounded-lg p-2 text-xs font-bold text-slate-800"
                    >
                      {doctorsTeam.map(m => (
                        <option key={m.id} value={m.name}>{m.name} — {m.title}</option>
                      ))}
                      {(staffSignatureOptions?.consultants || []).filter(p => !doctorsTeam.some(d => d.name === p.name)).map(p => (
                        <option key={p.id} value={p.name}>{p.name} — {p.title}</option>
                      ))}
                      <option value="__custom__">إدخال اسم الطبيب المسؤول يدوياً...</option>
                    </select>
                    <input
                      type="text"
                      value={responsibleDoctor}
                      onChange={(e) => setResponsibleDoctor(e.target.value)}
                      placeholder="مثال: أ.د. رامي مختار"
                      className="w-full bg-white border border-rose-200 rounded-lg p-1.5 text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>

                {/* Inline Add Staff Drawer */}
                {addingRole && (
                  <div className="p-2.5 bg-white border border-slate-300 rounded-xl space-y-2 shadow-xs">
                    <div className="flex items-center justify-between font-black text-slate-800 text-[11px]">
                      <span>
                        إضافة {addingRole === 'receptionist' ? 'موظف استقبال' : addingRole === 'phlebotomist' ? 'مسؤول سحب' : addingRole === 'visit_coordinator' ? 'مسؤول زيارة' : 'طبيب مسؤول'} جديد
                      </span>
                      <button type="button" onClick={() => setAddingRole(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={newStaffName}
                      onChange={(e) => setNewStaffName(e.target.value)}
                      placeholder="الاسم الكامل للموظف..."
                      className="w-full p-1.5 border border-slate-200 rounded text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={newStaffTitle}
                      onChange={(e) => setNewStaffTitle(e.target.value)}
                      placeholder="المسمى الوظيفي (اختياري)..."
                      className="w-full p-1.5 border border-slate-200 rounded text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleQuickAddStaff}
                      className="w-full py-1.5 rounded bg-slate-900 text-white font-bold text-[11px] cursor-pointer"
                    >
                      حفظ وتعيين فوراً
                    </button>
                  </div>
                )}
              </div>

              {bookingType === 'home_visit' && (
                <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl space-y-2 text-xs">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-rose-950 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-rose-700" />
                        <span>المسؤول عن الزيارة المنزلية:</span>
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setAddingRole(addingRole === 'visit_coordinator' ? null : 'visit_coordinator')}
                          className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-rose-300 text-rose-800 hover:bg-rose-100 cursor-pointer"
                        >
                          + إضافة
                        </button>
                        {homeVisitTeam.some(s => s.name === visitSpecialist) && (
                          <button
                            type="button"
                            onClick={() => handleQuickDeleteStaff('visit_coordinator', visitSpecialist)}
                            title="حذف المسؤول المحدد"
                            className="p-1 rounded bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      <select
                        value={homeVisitTeam.some(s => s.name === visitSpecialist) ? visitSpecialist : '__custom__'}
                        onChange={(e) => {
                          if (e.target.value !== '__custom__') {
                            setVisitSpecialist(e.target.value);
                          }
                        }}
                        className="w-full bg-white border border-rose-200 rounded-lg p-2 text-xs font-bold text-slate-800"
                      >
                        {homeVisitTeam.map(m => (
                          <option key={m.id} value={m.name}>{m.name} — {m.title}</option>
                        ))}
                        <option value="__custom__">إدخال اسم مسؤول الزيارة يدوياً...</option>
                      </select>
                      <input
                        type="text"
                        value={visitSpecialist}
                        onChange={(e) => setVisitSpecialist(e.target.value)}
                        placeholder="اسم المسؤول عن الزيارة المنزلية"
                        className="w-full bg-white border border-rose-200 rounded-lg p-1.5 text-xs font-semibold text-slate-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">عنوان الزيارة المنزلية: <span className="text-rose-600">*</span></label>
                    <input type="text" value={homeAddress} onChange={(e) => setHomeAddress(e.target.value)}
                      placeholder="رقم العقار، الشارع، المنطقة، الدور، الشقة"
                      className="w-full bg-white border border-rose-200 rounded-lg p-2 text-xs" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">تفاصيل الزيارة / ملاحظات الوصول:</label>
                    <textarea value={deliveryNotes} onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder="علامة مميزة، دور، رقم شقة، مواعيد التواجد..." rows={2}
                      className="w-full bg-white border border-rose-200 rounded-lg p-2 text-xs" />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 font-bold">رسوم الزيارة المنزلية:</span>
                    <input type="number" min={0} value={homeVisitFee} onChange={(e) => setHomeVisitFee(Number(e.target.value) || 0)}
                      className="w-24 font-mono font-bold bg-white border border-rose-200 rounded-lg p-1 text-center" />
                  </div>
                </div>
              )}
            </div>

            {/* Loyalty Card & Discounts Section (Strict Single Benefit Mode) */}
            <div className="p-4 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-300 rounded-2xl space-y-3">
              {(() => {
                const activeTier = loyaltyProfile ? computeLoyaltyTier(loyaltyProfile.totalPoints || 0, loyaltyConfig) : 'Silver';
                const tierPalette = getTierPalette(activeTier);
                const cashVal = loyaltyProfile ? pointsCashValue(loyaltyProfile.totalPoints || 0, loyaltyConfig) : null;
                const estTestsPaid = calculateTestsOnlyPaidAmount({
                  paidAmount,
                  visitFee: effectiveVisitFee,
                  testsSubtotal,
                  netAmount: netTotal
                }, loyaltyConfig);
                const estEarned = pointsForAmount(estTestsPaid, loyaltyConfig);
                const tierDiscRate = loyaltyConfig?.tiers?.[activeTier]?.discountRate || 0;
                return (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-amber-950 flex items-center gap-1.5">
                        <Gift className="w-4 h-4 text-amber-700" />
                        <span>نظام الخصومات والمزايا (متاح خيار واحد فقط للمريض)</span>
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border font-mono ${loyaltyProfile ? tierPalette.badgeBgClass : 'bg-amber-200 text-amber-900 border-amber-300'}`}>
                        {loyaltyProfile ? `${tierPalette.shortLabel} • %${tierDiscRate}` : 'كارت تلقائي جديد'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-900 bg-amber-100/80 border border-amber-200 rounded-lg px-2.5 py-1.5">
                      <Shield className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>متاح للمريض اختيار ميزة واحدة فقط: (خصم % أو عرض ثابت أو نقاط ولاء أو كارت خصم).</span>
                    </div>

                    {loyaltyProfile && cashVal && (
                      <div className="text-[11px] bg-white/80 border border-amber-200 rounded-lg px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-1">
                        <span className="font-bold text-slate-700">
                          الرصيد: <strong className="text-amber-800 font-mono">{loyaltyProfile.totalPoints.toLocaleString()} نقطة</strong> (= <strong className="text-emerald-700">{cashVal.exactEGP} ج.م</strong>)
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">{loyaltyProfile.cardNumber || loyaltyProfile.barcode}</span>
                      </div>
                    )}

                    {/* Exclusive 5-way Benefit Mode Picker */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => selectBenefitMode('none')}
                        className={`py-2 px-2 rounded-xl border transition-all cursor-pointer ${
                          benefitMode === 'none'
                            ? 'bg-slate-800 text-white border-slate-800 shadow-xs'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        بدون خصم إضافي
                      </button>
                      <button
                        type="button"
                        disabled={!!selectedPackage}
                        onClick={() => selectBenefitMode('percentage')}
                        className={`py-2 px-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-1 disabled:opacity-40 ${
                          benefitMode === 'percentage'
                            ? 'bg-rose-900 text-white border-rose-900 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50'
                        }`}
                      >
                        <Percent className="w-3 h-3" />
                        <span>الخصم %</span>
                      </button>
                      <button
                        type="button"
                        disabled={!!selectedPackage}
                        onClick={() => selectBenefitMode('fixed_offer')}
                        className={`py-2 px-2 rounded-xl border transition-all cursor-pointer disabled:opacity-40 ${
                          benefitMode === 'fixed_offer'
                            ? 'bg-rose-900 text-white border-rose-900 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50'
                        }`}
                      >
                        عرض ثابت (ج.م)
                      </button>
                      <button
                        type="button"
                        disabled={!!selectedPackage || !loyaltyProfile || (loyaltyProfile.totalPoints || 0) < 100}
                        onClick={() => selectBenefitMode('loyalty_points')}
                        className={`py-2 px-2 rounded-xl border transition-all cursor-pointer disabled:opacity-40 ${
                          benefitMode === 'loyalty_points'
                            ? 'bg-amber-700 text-white border-amber-700 shadow-xs'
                            : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-50'
                        }`}
                      >
                        نقاط الولاء
                      </button>
                      <button
                        type="button"
                        disabled={!!selectedPackage || !loyaltyProfile}
                        onClick={() => selectBenefitMode('loyalty_card')}
                        className={`py-2 px-2 rounded-xl border transition-all cursor-pointer sm:col-span-2 disabled:opacity-40 ${
                          benefitMode === 'loyalty_card'
                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                            : 'bg-white text-emerald-900 border-emerald-200 hover:bg-emerald-50'
                        }`}
                      >
                        كارت خصم ({loyaltyProfile ? `${activeTier} %${tierDiscRate}` : 'غير مسجل'})
                      </button>
                    </div>

                    {/* Active Mode Input */}
                    {benefitMode === 'percentage' && !selectedPackage && (
                      <div className="p-2.5 bg-white border border-rose-200 rounded-xl flex items-center justify-between gap-2 text-xs">
                        <label className="font-bold text-slate-700">نسبة الخصم المئوية (%):</label>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={discountPercent || ''}
                            placeholder="0"
                            onChange={(e) => setDiscountPercent(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                            className="w-24 font-mono font-bold bg-slate-50 border border-slate-300 rounded-lg p-1.5 text-center text-xs"
                          />
                          <span className="font-bold text-slate-700">%</span>
                        </div>
                      </div>
                    )}

                    {benefitMode === 'fixed_offer' && !selectedPackage && (
                      <div className="p-2.5 bg-white border border-rose-200 rounded-xl flex items-center justify-between gap-2 text-xs">
                        <label className="font-bold text-slate-700">قيمة العرض الثابت (خصم ج.م):</label>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            value={flatDiscount || ''}
                            placeholder="0"
                            onChange={(e) => setFlatDiscount(Math.max(0, Number(e.target.value) || 0))}
                            className="w-24 font-mono font-bold bg-slate-50 border border-slate-300 rounded-lg p-1.5 text-center text-xs"
                          />
                          <span className="font-bold text-slate-700 text-[10px]">ج.م</span>
                        </div>
                      </div>
                    )}

                    {benefitMode === 'loyalty_points' && loyaltyProfile && (
                      <div className="p-2.5 bg-white border border-amber-300 rounded-xl flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-amber-950 block">استبدال نقاط الولاء المتاحة:</span>
                          <span className="text-[10px] text-slate-500">
                            سيتم خصم {Math.floor(loyaltyProfile.totalPoints / 100) * loyaltyConfig.egpPer100Points} ج.م مقابل النقاط
                          </span>
                        </div>
                        <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-1 rounded">مفعل ✓</span>
                      </div>
                    )}

                    {benefitMode === 'loyalty_card' && loyaltyProfile && (
                      <div className="p-2.5 bg-white border border-emerald-300 rounded-xl flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-950">تطبيق خصم كارت العضوية ({activeTier})</span>
                        <span className="font-mono font-black text-emerald-700">%{discountPercent}</span>
                      </div>
                    )}

                    {estEarned > 0 && (
                      <div className="text-[10px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1">
                        + سيكتسب المريض تلقائياً {estEarned} نقطة (= {pointsCashValue(estEarned, loyaltyConfig).exactEGP} ج.م) من هذا الحجز
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Financial Summary */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">إجمالي التحاليل:</span>
                <span className="font-mono font-bold text-slate-800">{testsSubtotal} ج.م</span>
              </div>

              {effectiveVisitFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-500">رسوم الزيارة المنزلية:</span>
                  <span className="font-mono font-bold text-slate-800">+{effectiveVisitFee} ج.م</span>
                </div>
              )}

              <div className="flex justify-between border-t border-slate-200/70 pt-1.5">
                <span className="text-slate-700 font-bold">المبلغ الكلي:</span>
                <span className="font-mono font-black text-slate-900">{grossTotalForDisplay} ج.م</span>
              </div>

              {totalDiscount > 0 && (
                <div className="flex justify-between text-rose-700">
                  <span>إجمالي الخصم الممنوح:</span>
                  <span className="font-mono font-bold">-{totalDiscount} ج.م</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline text-sm">
                <span className="font-black text-slate-900">المبلغ بعد الخصم (الصافي):</span>
                <span className="font-mono font-black text-emerald-800 text-lg">{netTotal} ج.م</span>
              </div>
            </div>

            {/* Payment Method & Paid Amount */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">طريقة السداد:</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                >
                  <option value="cash">نقداً (Cash بالخزينة)</option>
                  <option value="visa">بطاقة ائتمان / فيزا (Visa POS)</option>
                  <option value="instapay">إنستاباي (InstaPay)</option>
                  <option value="vodafone_cash">فودافون كاش / محافظ إلكترونية</option>
                  <option value="bank_transfer">تحويل بنكي</option>
                  <option value="deferred">آجل / مؤجل (Unpaid)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المبلغ المدفوع:</label>
                  <input
                    type="number"
                    min={0}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(Number(e.target.value))}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المتبقي كمديونية:</label>
                  <input
                    type="text"
                    disabled
                    value={`${remainingAmount} ج.م`}
                    className="w-full text-xs font-mono font-bold bg-slate-100 border border-slate-200 rounded-xl p-2.5 text-slate-600"
                  />
                </div>
              </div>
            </div>

            {/* Live Loyalty Points & Auto Card Indicator */}
            {phone.trim() && (
              <div className="p-3 bg-amber-50/90 rounded-2xl border border-amber-200 text-xs space-y-1.5 animate-in fade-in">
                <div className="flex items-center justify-between font-bold text-amber-950">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>نقاط الولاء المكتسبة مع هذا الحجز:</span>
                  </div>
                  <span className="font-mono text-sm font-black text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded-lg border border-amber-300/60">
                    +{pointsForAmount(calculateTestsOnlyPaidAmount({ paidAmount, visitFee: effectiveVisitFee, testsSubtotal, netAmount: netTotal }, loyaltyConfig), loyaltyConfig)} نقطة
                  </span>
                </div>
                <div className="text-[10px] text-amber-800 leading-relaxed space-y-0.5">
                  <p>
                    {loyaltyProfile 
                      ? `المريض مسجل برقم كارت (${loyaltyProfile.cardNumber || loyaltyProfile.tier}) - ستضاف النقاط مباشرة إلى رصيده.`
                      : 'سيتم تلقائياً إنشاء كارت ولاء ذكي جديد للمريض وحفظ كافة بياناته.'}
                  </p>
                  <p className="font-medium text-amber-900/90">
                    • الحساب مبني على قيمة التحاليل المدفوعة فقط ({calculateTestsOnlyPaidAmount({ paidAmount, visitFee: effectiveVisitFee, testsSubtotal, netAmount: netTotal }, loyaltyConfig)} ج.م) {effectiveVisitFee > 0 ? `| تم استبعاد رسوم الزيارة (${effectiveVisitFee} ج.م) تلقائياً` : ''}.
                  </p>
                </div>
              </div>
            )}

            {/* WhatsApp Booking Message Preview & Dispatch Button */}
            <button
              type="button"
              onClick={() => setIsWhatsAppModalOpen(true)}
              className="w-full py-3 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-300 font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-emerald-700" />
              <span>معاينة وإرسال رسالة الحجز عبر واتساب للمريض</span>
            </button>

            {formError && (
              <div className="p-3.5 bg-rose-50 border-2 border-rose-300 text-rose-900 rounded-xl text-xs font-bold flex items-start gap-2 shadow-xs animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-gradient-to-r from-rose-900 to-rose-950 hover:from-rose-800 hover:to-rose-900 text-white font-black text-sm shadow-xl shadow-rose-950/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5 text-rose-300" />
              <span>إتمام التسجيل وإصدار الفاتورة وإرسال العينة للمعمل</span>
            </button>
          </div>
        </div>
      </form>
      {/* Professional WhatsApp Booking Modal */}
      <WhatsAppBookingModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        bookingData={bookingModalData}
      />

      {/* In-App Staff Delete Confirmation Modal */}
      {staffToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-rose-100 text-rose-700 shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-slate-900">تأكيد حذف عضو الطاقم</h3>
                <p className="text-xs text-slate-600">
                  هل تريد حذف الموظف <strong className="text-slate-900">{staffToDelete.name}</strong> من قائمة طاقم المعمل؟
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStaffToDelete(null)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={confirmDeleteStaffMember}
                className="px-3.5 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black cursor-pointer"
              >
                حذف الموظف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
