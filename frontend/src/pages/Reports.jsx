import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  downloadMonthlyExcel,
  downloadMonthlyPdf,
  fetchMonthlyReport,
} from '../api/reports.js';
import AppHeader from '../components/layout/AppHeader.jsx';
import ContentCard from '../components/layout/ContentCard.jsx';
import PageShell from '../components/layout/PageShell.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const MONTH_OPTIONS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatNumber(value) {
  return new Intl.NumberFormat('en-IN').format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

function getCurrentPeriod() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export default function Reports() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const current = getCurrentPeriod();

  const [year, setYear] = useState(current.year);
  const [month, setMonth] = useState(current.month);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState('');
  const [error, setError] = useState('');

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await fetchMonthlyReport({ year, month });
      setReport(data);
    } catch (err) {
      setReport(null);
      setError(err.response?.data?.message || 'Failed to load report');
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExcelExport = async () => {
    if (!report) return;
    setExporting('excel');
    setError('');

    try {
      await downloadMonthlyExcel({
        year,
        month,
        label: report.period.label,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to export Excel file');
    } finally {
      setExporting('');
    }
  };

  const handlePdfExport = async () => {
    if (!report) return;
    setExporting('pdf');
    setError('');

    try {
      await downloadMonthlyPdf({
        year,
        month,
        label: report.period.label,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to export PDF file');
    } finally {
      setExporting('');
    }
  };

  const yearOptions = Array.from({ length: 5 }, (_, index) => current.year - 2 + index);

  return (
    <PageShell>
      <AppHeader onLogout={handleLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 print:py-4">
        <div className="mb-6 flex flex-col gap-4 print:hidden sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#0f172a] sm:text-3xl">Reports</h1>
            <p className="mt-1 text-sm text-[#6b7280]">
              Generate and export monthly delivery reports
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <NavLink onClick={() => navigate('/dashboard')}>Dashboard</NavLink>
            <NavLink onClick={() => navigate('/deliveries')}>Deliveries</NavLink>
          </div>
        </div>

        <ContentCard title="Monthly Report" className="print:hidden">
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <PeriodSelect
              id="report-month"
              label="Month"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {MONTH_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </PeriodSelect>

            <PeriodSelect
              id="report-year"
              label="Year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {yearOptions.map((optionYear) => (
                <option key={optionYear} value={optionYear}>
                  {optionYear}
                </option>
              ))}
            </PeriodSelect>

            <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-2">
              <Button
                variant="secondary"
                className="!w-auto px-4"
                disabled={!report || exporting === 'excel'}
                onClick={handleExcelExport}
              >
                {exporting === 'excel' ? 'Exporting...' : 'Export Excel'}
              </Button>
              <Button
                variant="secondary"
                className="!w-auto px-4"
                disabled={!report || exporting === 'pdf'}
                onClick={handlePdfExport}
              >
                {exporting === 'pdf' ? 'Exporting...' : 'Export PDF'}
              </Button>
              <Button
                className="!w-auto px-4"
                disabled={!report}
                onClick={handlePrint}
              >
                Print Summary
              </Button>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </ContentCard>

        <div id="printable-report" className="mt-6">
          {loading ? (
            <ReportSkeleton />
          ) : report ? (
            <PrintableReport report={report} />
          ) : (
            <div className="rounded-2xl border border-[#e5e7eb] bg-white px-6 py-16 text-center shadow-sm">
              <p className="text-base font-medium text-[#0f172a]">
                Unable to load report for this period.
              </p>
            </div>
          )}
        </div>
      </main>
    </PageShell>
  );
}

function PrintableReport({ report }) {
  const hasData = report.deliveries.length > 0;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#e5e7eb] bg-white px-6 py-6 shadow-sm print:border-none print:shadow-none">
        <div className="border-b border-[#e5e7eb] pb-4 print:border-[#cccccc]">
          <p className="text-xs font-medium tracking-wide text-[#6b7280] uppercase print:text-black">
            Apartment Water Can Tracker
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#0f172a]">
            Monthly Report — {report.period.label}
          </h2>
          <p className="mt-1 text-sm text-[#6b7280] print:text-black">
            Generated on {formatDate(new Date())}
          </p>
        </div>

        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryTile label="Total Cans" value={formatNumber(report.summary.totalCans)} />
          <SummaryTile
            label="Total Expense"
            value={formatCurrency(report.summary.totalExpense)}
          />
          <SummaryTile
            label="Total Deliveries"
            value={formatNumber(report.summary.totalDeliveries)}
          />
          <SummaryTile
            label="Avg Cost Per Can"
            value={formatCurrency(report.summary.averageCostPerCan)}
          />
        </section>
      </div>

      {!hasData ? (
        <div className="rounded-2xl border border-[#e5e7eb] bg-white px-6 py-12 text-center shadow-sm">
          <p className="text-sm text-[#6b7280]">
            No delivery records available for {report.period.label}.
          </p>
        </div>
      ) : (
        <>
          <ReportTable
            title="Vendor Breakdown"
            headers={['Vendor', 'Total Cans', 'Total Expense', 'Deliveries']}
            rows={report.vendorBreakdown.map((item) => [
              item.vendor,
              formatNumber(item.cans),
              formatCurrency(item.expense),
              formatNumber(item.deliveries),
            ])}
          />

          <ReportTable
            title="Delivery Details"
            headers={[
              'Date',
              'Vendor',
              'Can Count',
              'Price Per Can',
              'Total Cost',
              'Created By',
              'Remarks',
            ]}
            rows={report.deliveries.map((delivery) => [
              formatDate(delivery.date),
              delivery.vendor,
              formatNumber(delivery.canCount),
              formatCurrency(delivery.pricePerCan),
              formatCurrency(delivery.totalCost),
              delivery.createdBy,
              delivery.remarks || '-',
            ])}
          />
        </>
      )}
    </div>
  );
}

function ReportTable({ title, headers, rows }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white shadow-sm print:break-inside-avoid">
      <div className="border-b border-[#e5e7eb] px-6 py-4">
        <h3 className="text-lg font-semibold text-[#0f172a]">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[#f8f9fa] text-xs font-medium tracking-wide text-[#6b7280] uppercase print:bg-white">
            <tr>
              {headers.map((header) => (
                <th key={header} className="px-4 py-3 print:text-black">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e7eb]">
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="px-4 py-3 text-[#0f172a] print:text-black"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SummaryTile({ label, value }) {
  return (
    <div className="rounded-xl border border-[#e5e7eb] bg-[#f8f9fa] px-4 py-4 print:bg-white">
      <p className="text-xs font-medium tracking-wide text-[#6b7280] uppercase print:text-black">
        {label}
      </p>
      <p className="mt-2 text-xl font-bold text-[#0f172a]">{value}</p>
    </div>
  );
}

function PeriodSelect({ id, label, value, onChange, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-medium tracking-wide text-[#6b7280] uppercase"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#0f172a]"
      >
        {children}
      </select>
    </div>
  );
}

function ReportSkeleton() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#e5e7eb] bg-white px-6 py-6 shadow-sm">
        <div className="h-6 w-48 animate-pulse rounded bg-[#e5e7eb]" />
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-xl bg-[#f3f4f6]"
            />
          ))}
        </div>
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-[#f3f4f6]" />
    </div>
  );
}

function NavLink({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl border border-[#e5e7eb] bg-white px-4 py-2 text-sm font-medium text-[#0f172a] transition hover:border-[#0f172a]"
    >
      {children}
    </button>
  );
}
