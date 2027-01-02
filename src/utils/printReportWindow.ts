import { LabReport, LabInfo } from '../types';
import {
  buildReportDocument,
  getPersistedGlobalStaffSignatures,
  reportCaseFileTitle,
  type ReportRenderOptions
} from './reportTemplate';
import { DEFAULT_STAFF } from '../data/labCatalog';
import { printHtmlDirectly } from './directPrint';

/** Prints the unified A4 lab report directly inside the current app window (no popup needed). */
export function openPrintReportWindow(
  report: LabReport,
  labInfo?: LabInfo,
  showVisualChart: boolean = true,
  renderOptions?: ReportRenderOptions
): void {
  const nowIso = new Date().toISOString();
  const safeReport: LabReport = {
    ...report,
    patient: {
      ...report.patient,
      sampleDate: report.patient?.sampleDate || report.createdAt || nowIso,
      reportingDate: report.patient?.reportingDate || nowIso
    },
    staff: {
      ...DEFAULT_STAFF,
      ...getPersistedGlobalStaffSignatures(),
      ...(labInfo as any)?.staffSignatures,
      ...report.staff
    }
  };
  const caseTitle = reportCaseFileTitle(safeReport);
  // autoPrint = false because printHtmlDirectly waits for images/fonts, runs fitRtPagesToA4(), and prints ONCE
  const html = buildReportDocument(safeReport, labInfo, false, showVisualChart, renderOptions);
  printHtmlDirectly(html, caseTitle);
}
