import * as reportService from '../services/reportService.js';
import { buildMonthlyExcel } from '../utils/excelExport.js';
import { buildMonthlyPdf } from '../utils/pdfExport.js';
import { parseReportPeriod } from '../utils/reportUtils.js';

function getFilename(label, extension) {
  const safeLabel = label.replace(/\s+/g, '_').toLowerCase();
  return `water_can_report_${safeLabel}.${extension}`;
}

export async function getMonthlyReport(req, res, next) {
  try {
    const { year, month } = req.query;
    const report = await reportService.getMonthlyReport(year, month);
    return res.status(200).json(report);
  } catch (error) {
    next(error);
  }
}

export async function exportMonthlyExcel(req, res, next) {
  try {
    const { year, month } = req.query;
    const period = parseReportPeriod(year, month);
    const report = await reportService.getMonthlyReportForExport(
      period.year,
      period.month
    );
    const buffer = await buildMonthlyExcel(report);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${getFilename(report.period.label, 'xlsx')}"`
    );

    return res.send(Buffer.from(buffer));
  } catch (error) {
    next(error);
  }
}

export async function exportMonthlyPdf(req, res, next) {
  try {
    const { year, month } = req.query;
    const period = parseReportPeriod(year, month);
    const report = await reportService.getMonthlyReportForExport(
      period.year,
      period.month
    );
    const buffer = await buildMonthlyPdf(report);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${getFilename(report.period.label, 'pdf')}"`
    );

    return res.send(buffer);
  } catch (error) {
    next(error);
  }
}
