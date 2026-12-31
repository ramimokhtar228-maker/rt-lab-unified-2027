import { LabReport, IncomeRecord, PatientLoyaltyProfile } from "../types";
import {
  buildDemoReport,
  buildDemoInvoice,
  buildDemoLoyalty
} from "./demoCase";

// نسخة العام الجديد 2027 — محمّلة بحالة تجريبية واحدة شاملة لاختبار كافة خواص المنظومة فوراً
export const INITIAL_REPORTS: LabReport[] = [buildDemoReport()];

export const INITIAL_INCOME_RECORDS: IncomeRecord[] = [buildDemoInvoice()];

export const INITIAL_LOYALTY_DATA: PatientLoyaltyProfile[] = [buildDemoLoyalty()];
