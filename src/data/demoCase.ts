import {
  AppointmentRequest,
  IncomeRecord,
  LabReport,
  PatientLoyaltyProfile
} from '../types';
import { DEFAULT_STAFF } from './labCatalog';

export const DEMO_REPORT_ID = 'rep-demo-2027-0001';
export const DEMO_INVOICE_ID = 'inv-demo-2027-0001';
export const DEMO_APPOINTMENT_ID = 'apt-demo-2027-0001';

export function buildDemoReport(): LabReport {
  const nowIso = new Date().toISOString();
  const sampleDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

  return {
    id: DEMO_REPORT_ID,
    reportNumber: 'RT-2027-0001',
    invoiceId: DEMO_INVOICE_ID,
    attachInvoiceToReport: true,
    invoiceDisplayMode: 'grouped',
    patient: {
      id: 'pat-demo-2027-0001',
      title: 'Mr.',
      fullName: 'أحمد محمود عبد الله (حالة تجريبية)',
      age: 42,
      ageUnit: 'years',
      gender: 'Male',
      phone: '01012345678',
      email: '',
      address: 'مدينة نصر — شارع عباس العقاد — القاهرة',
      referringDoctorTitle: 'Prof. Dr.',
      referringDoctorName: 'أ.د. خالد المنصور',
      labNumber: 'RT-2027-0001',
      barcode: 'RT20270001',
      sampleDate,
      reportingDate: nowIso,
      clinicalHistory: 'متابعة دورية ضمن الباقة الشاملة للاطمئنان على صورة الدم ووظائف الكبد والدهون',
      clinicalDiagnosis: 'فحص شامل دوري — حالة تجريبية',
      fastingHours: 12,
      branchName: 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة',
      phlebotomist: 'أ/ يوسف طارق المنشاوي',
      visitSpecialist: 'أ/ هدى السيد رضوان',
      receptionistName: 'أ/ هدى السيد رضوان',
      assignedPackageId: 'pkg-demo-comprehensive',
      bookingType: 'home_visit',
      isHomeVisit: true,
      totalCost: 750,
      netAmount: 750,
      paidAmount: 750,
      remainingAmount: 0,
      paymentStatus: 'paid',
      loyaltyCardIssued: true,
      loyaltyCardNumber: 'RT-SLV-202701'
    } as any,
    packageApplied: {
      code: 'PKG-COMP-2027',
      titleAr: 'الباقة الشاملة للاطمئنان (صورة دم + وظائف كبد + دهون كاملة)',
      packagePrice: 750,
      originalPrice: 1120
    } as any,
    profiles: [
      {
        id: 'prof-demo-cbc',
        profileCode: 'CBC',
        titleEn: 'Complete Blood Count (CBC)',
        titleAr: 'صورة دم كاملة (CBC)',
        category: 'Hematology',
        sampleType: 'EDTA Whole Blood',
        interpretation:
          'انخفاض طفيف في نسبة الهيموجلوبين يستدعي المتابعة الغذائية، مع قيم طبيعية لخلايا الدم البيضاء والصفائح الدموية.',
        parameters: [
          { id: 'd-cbc-1', name: 'Hemoglobin (Hb)', result: '12.4', unit: 'g/dL', minNormal: 13.5, maxNormal: 17.5, flag: 'LOW' },
          { id: 'd-cbc-2', name: 'RBCs Count', result: '4.6', unit: 'million/cmm', minNormal: 4.5, maxNormal: 5.9, flag: 'NORMAL' },
          { id: 'd-cbc-3', name: 'Hematocrit (PCV)', result: '38.2', unit: '%', minNormal: 40, maxNormal: 52, flag: 'LOW' },
          { id: 'd-cbc-4', name: 'MCV', result: '83.0', unit: 'fL', minNormal: 80, maxNormal: 100, flag: 'NORMAL' },
          { id: 'd-cbc-5', name: 'MCH', result: '27.0', unit: 'pg', minNormal: 27, maxNormal: 32, flag: 'NORMAL' },
          { id: 'd-cbc-6', name: 'MCHC', result: '32.5', unit: 'g/dL', minNormal: 32, maxNormal: 36, flag: 'NORMAL' },
          { id: 'd-cbc-7', name: 'WBCs Total Count', result: '7.2', unit: '×10³/cmm', minNormal: 4.0, maxNormal: 11.0, flag: 'NORMAL' },
          { id: 'd-cbc-8', name: 'Platelets Count', result: '268', unit: '×10³/cmm', minNormal: 150, maxNormal: 450, flag: 'NORMAL' },
          { id: 'd-cbc-9', name: 'Neutrophils', result: '58', unit: '%', minNormal: 40, maxNormal: 75, flag: 'NORMAL' },
          { id: 'd-cbc-10', name: 'Lymphocytes', result: '33', unit: '%', minNormal: 20, maxNormal: 45, flag: 'NORMAL' },
          { id: 'd-cbc-11', name: 'Monocytes', result: '6', unit: '%', minNormal: 2, maxNormal: 10, flag: 'NORMAL' },
          { id: 'd-cbc-12', name: 'Eosinophils', result: '3', unit: '%', minNormal: 1, maxNormal: 6, flag: 'NORMAL' }
        ]
      },
      {
        id: 'prof-demo-lft',
        profileCode: 'LFT',
        titleEn: 'Liver Function Tests',
        titleAr: 'وظائف الكبد الكاملة',
        category: 'Clinical Chemistry',
        sampleType: 'Serum',
        interpretation: 'إنزيمات الكبد والبيليروبين والألبومين ضمن المعدلات الطبيعية.',
        parameters: [
          { id: 'd-lft-1', name: 'ALT (SGPT)', result: '28', unit: 'U/L', minNormal: 0, maxNormal: 41, flag: 'NORMAL' },
          { id: 'd-lft-2', name: 'AST (SGOT)', result: '24', unit: 'U/L', minNormal: 0, maxNormal: 40, flag: 'NORMAL' },
          { id: 'd-lft-3', name: 'Alkaline Phosphatase (ALP)', result: '84', unit: 'U/L', minNormal: 40, maxNormal: 129, flag: 'NORMAL' },
          { id: 'd-lft-4', name: 'Total Bilirubin', result: '0.7', unit: 'mg/dL', minNormal: 0.2, maxNormal: 1.2, flag: 'NORMAL' },
          { id: 'd-lft-5', name: 'Direct Bilirubin', result: '0.2', unit: 'mg/dL', minNormal: 0, maxNormal: 0.3, flag: 'NORMAL' },
          { id: 'd-lft-6', name: 'Serum Albumin', result: '4.3', unit: 'g/dL', minNormal: 3.5, maxNormal: 5.2, flag: 'NORMAL' },
          { id: 'd-lft-7', name: 'Total Protein', result: '7.1', unit: 'g/dL', minNormal: 6.4, maxNormal: 8.3, flag: 'NORMAL' }
        ]
      },
      {
        id: 'prof-demo-lipid',
        profileCode: 'LIPID',
        titleEn: 'Lipid Profile (Fasting)',
        titleAr: 'صورة الدهون الكاملة (صائم)',
        category: 'Clinical Chemistry',
        sampleType: 'Fasting Serum',
        interpretation: 'ارتفاع طفيف في الكوليسترول الكلي والضار (LDL) — يُنصح بتقليل الدهون المشبعة ومراجعة الطبيب المعالج.',
        parameters: [
          { id: 'd-lip-1', name: 'Total Cholesterol', result: '224', unit: 'mg/dL', minNormal: 0, maxNormal: 200, flag: 'HIGH' },
          { id: 'd-lip-2', name: 'Triglycerides', result: '138', unit: 'mg/dL', minNormal: 0, maxNormal: 150, flag: 'NORMAL' },
          { id: 'd-lip-3', name: 'HDL Cholesterol', result: '48', unit: 'mg/dL', minNormal: 40, maxNormal: 80, flag: 'NORMAL' },
          { id: 'd-lip-4', name: 'LDL Cholesterol', result: '148', unit: 'mg/dL', minNormal: 0, maxNormal: 130, flag: 'HIGH' },
          { id: 'd-lip-5', name: 'VLDL Cholesterol', result: '28', unit: 'mg/dL', minNormal: 5, maxNormal: 30, flag: 'NORMAL' }
        ]
      }
    ],
    staff: {
      ...DEFAULT_STAFF,
      labChemist: 'د/ رحاب علي',
      chemistTitle: 'كيميائي تحاليل طبية',
      verifiedBy: 'د/ طارق عبد السلام',
      verifierTitle: 'المدير الطبي للفرع',
      showPhlebotomist: false,
      showVisitCoordinator: false,
      showPathologist: true
    },
    generalComment: 'حالة تجريبية متكاملة لاستعراض طباعة الباقة متتالية الصفحات والإمضاءات في آخر صفحة فقط، والفاتورة وورقة العمل (Patient Sheet).',
    status: 'medical_review',
    createdAt: sampleDate,
    updatedAt: nowIso
  };
}

export function buildDemoInvoice(): IncomeRecord {
  const nowIso = new Date().toISOString();
  return {
    id: DEMO_INVOICE_ID,
    invoiceNumber: 'INV-2027-0001',
    patientName: 'أحمد محمود عبد الله (حالة تجريبية)',
    patientPhone: '01012345678',
    patientAge: 42,
    patientGender: 'male',
    barcode: 'RT20270001',
    labNumber: 'RT-2027-0001',
    referringDoctor: 'أ.د. خالد المنصور',
    tests: [
      {
        id: 'pkg-demo-comprehensive',
        code: 'PKG-COMP-2027',
        nameAr: 'الباقة الشاملة للاطمئنان (صورة دم كاملة + وظائف كبد + دهون كاملة)',
        nameEn: 'Comprehensive Wellness Package',
        price: 750,
        category: 'Packages',
        itemKind: 'package'
      }
    ],
    subtotal: 750,
    testsSubtotal: 750,
    discount: 0,
    visitFee: 0,
    visitAddress: 'مدينة نصر — شارع عباس العقاد — القاهرة',
    visitSpecialist: 'أ/ هدى السيد رضوان',
    receptionistName: 'أ/ هدى السيد رضوان',
    branchName: 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة',
    netAmount: 750,
    paidAmount: 750,
    remainingAmount: 0,
    paymentMethod: 'instapay',
    paymentStatus: 'paid',
    cashierName: 'أ/ هدى السيد رضوان',
    branch: 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة',
    notes: 'فاتورة تجريبية لباقة شاملة — مدفوعة بالكامل.',
    syncStatus: 'local_only',
    createdAt: nowIso,
    updatedAt: nowIso,
    isHomeVisit: true,
    bookingType: 'home_visit',
    invoiceDisplayMode: 'grouped',
    invoiceGroupedTitleAr: 'الباقة الشاملة للاطمئنان (صورة دم + وظائف كبد + دهون كاملة)'
  };
}

export function buildDemoLoyalty(): PatientLoyaltyProfile {
  const nowIso = new Date().toISOString();
  return {
    patientId: 'pat-demo-2027-0001',
    patientName: 'أحمد محمود عبد الله (حالة تجريبية)',
    phone: '01012345678',
    barcode: 'RT20270001',
    cardNumber: 'RT-SLV-202701',
    bloodGroup: 'O+',
    totalPoints: 75,
    tier: 'Silver',
    lifetimeSpent: 750,
    issueDate: nowIso,
    updatedAt: nowIso,
    transactions: [
      {
        id: 'ltx-demo-1',
        date: nowIso,
        type: 'earn',
        points: 75,
        description: 'نقاط الباقة الشاملة — فاتورة INV-2027-0001',
        invoiceNumber: 'INV-2027-0001'
      } as any
    ]
  };
}

export function buildDemoAppointment(): AppointmentRequest {
  const nowIso = new Date().toISOString();
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const dateStr = tomorrow.toISOString().split('T')[0];
  return {
    id: DEMO_APPOINTMENT_ID,
    appointmentNumber: 'APT-2027-0001',
    patientName: 'منى إبراهيم سالم (موعد تجريبي)',
    phone: '01122334455',
    age: 35,
    ageUnit: 'years',
    gender: 'female',
    visitType: 'home_visit',
    branchName: 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة',
    address: 'المعادي — دجلة — عمارة 14 الدور الثالث',
    requestedTests: 'صورة دم كاملة، سكر صائم، سكر تراكمي، صورة دهون كاملة، وظائف غدة درقية',
    medicalSecretary: 'أ/ هدى السيد رضوان',
    phlebotomist: 'أ/ يوسف طارق المنشاوي',
    scheduledDay: tomorrow.toLocaleDateString('ar-EG', { weekday: 'long' }),
    scheduledDate: dateStr,
    scheduledTime: '09:30',
    status: 'awaiting_confirmation',
    notes: 'صيام 12 ساعة قبل موعد السحب مع مسموحية شرب الماء فقط.',
    createdAt: nowIso,
    updatedAt: nowIso
  };
}
