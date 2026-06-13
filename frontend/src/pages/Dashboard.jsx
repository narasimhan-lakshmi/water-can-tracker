import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  fetchDashboardSummary,
  fetchMonthlyConsumption,
  fetchMonthlyExpenses,
  fetchRecentDeliveries,
  fetchVendorDistribution,
} from '../api/dashboard.js';
import AppHeader from '../components/layout/AppHeader.jsx';
import PageShell from '../components/layout/PageShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const PIE_COLORS = ['#0f172a', '#334155', '#475569', '#64748b', '#94a3b8', '#cbd5e1'];

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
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

export default function Dashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [monthlyConsumption, setMonthlyConsumption] = useState([]);
  const [monthlyExpenses, setMonthlyExpenses] = useState([]);
  const [vendorDistribution, setVendorDistribution] = useState([]);
  const [recentDeliveries, setRecentDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [
        summaryData,
        consumptionData,
        expensesData,
        distributionData,
        recentData,
      ] = await Promise.all([
        fetchDashboardSummary(),
        fetchMonthlyConsumption(),
        fetchMonthlyExpenses(),
        fetchVendorDistribution(),
        fetchRecentDeliveries(),
      ]);

      setSummary(summaryData);
      setMonthlyConsumption(consumptionData);
      setMonthlyExpenses(expensesData);
      setVendorDistribution(distributionData);
      setRecentDeliveries(recentData);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load dashboard data';
      setError(
        message === 'Route not found'
          ? 'Dashboard API not found. Restart the backend server (npm run dev in backend folder).'
          : message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const hasDeliveryData = useMemo(() => {
    if (recentDeliveries.length > 0) return true;
    if (vendorDistribution.length > 0) return true;
    return monthlyConsumption.some((item) => item.totalCans > 0);
  }, [monthlyConsumption, recentDeliveries, vendorDistribution]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <PageShell>
      <AppHeader onLogout={handleLogout} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#0f172a] sm:text-3xl">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#6b7280]">
              Business insights from water can deliveries
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <NavLink onClick={() => navigate('/vendors')}>Vendors</NavLink>
            <NavLink onClick={() => navigate('/deliveries')}>Deliveries</NavLink>
            <NavLink onClick={() => navigate('/reports')}>Reports</NavLink>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={loadDashboard}
              className="mt-3 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))
          ) : (
            <>
              <SummaryCard
                label="Total Cans This Month"
                value={formatNumber(summary?.totalCansThisMonth)}
              />
              <SummaryCard
                label="Total Expense This Month"
                value={formatCurrency(summary?.totalExpenseThisMonth)}
              />
              <SummaryCard
                label="Total Deliveries"
                value={formatNumber(summary?.totalDeliveriesThisMonth)}
              />
              <SummaryCard
                label="Active Vendors"
                value={formatNumber(summary?.activeVendors)}
              />
            </>
          )}
        </section>

        {!loading && !error && !hasDeliveryData ? (
          <div className="mt-8 rounded-2xl border border-[#e5e7eb] bg-white px-6 py-16 text-center shadow-sm">
            <p className="text-base font-medium text-[#0f172a]">
              No delivery records available.
            </p>
            <p className="mt-2 text-sm text-[#6b7280]">
              Start logging deliveries to see analytics here.
            </p>
            <button
              type="button"
              onClick={() => navigate('/deliveries')}
              className="mt-6 rounded-xl bg-[#0f172a] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#1e293b]"
            >
              Add Delivery
            </button>
          </div>
        ) : (
          <>
            <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
              <ChartCard title="Monthly Consumption" loading={loading}>
                {loading ? (
                  <ChartSkeleton />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyConsumption}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 12 }} />
                      <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
                      <Tooltip
                        formatter={(value) => [formatNumber(value), 'Total Cans']}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e5e7eb',
                        }}
                      />
                      <Bar dataKey="totalCans" fill="#0f172a" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>

              <ChartCard title="Monthly Expenses" loading={loading}>
                {loading ? (
                  <ChartSkeleton />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={monthlyExpenses}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 12 }} />
                      <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
                      <Tooltip
                        formatter={(value) => [formatCurrency(value), 'Total Expense']}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e5e7eb',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="totalExpense"
                        stroke="#0f172a"
                        strokeWidth={2}
                        dot={{ fill: '#0f172a', r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>
            </section>

            <section className="mt-8">
              <ChartCard title="Vendor Distribution" loading={loading}>
                {loading ? (
                  <ChartSkeleton />
                ) : vendorDistribution.length === 0 ? (
                  <p className="py-16 text-center text-sm text-[#6b7280]">
                    No vendor distribution data available.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie
                        data={vendorDistribution}
                        dataKey="cans"
                        nameKey="vendor"
                        cx="50%"
                        cy="50%"
                        outerRadius={110}
                        label={({ vendor, percent }) =>
                          `${vendor} (${(percent * 100).toFixed(0)}%)`
                        }
                      >
                        {vendorDistribution.map((entry, index) => (
                          <Cell
                            key={entry.vendor}
                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => [formatNumber(value), 'Cans']}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e5e7eb',
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>
            </section>

            <section className="mt-8 rounded-2xl border border-[#e5e7eb] bg-white shadow-sm">
              <div className="border-b border-[#e5e7eb] px-6 py-4">
                <h2 className="text-lg font-semibold text-[#0f172a]">
                  Recent Deliveries
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-[#f8f9fa] text-xs font-medium tracking-wide text-[#6b7280] uppercase">
                    <tr>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Vendor</th>
                      <th className="px-6 py-3">Can Count</th>
                      <th className="px-6 py-3">Total Cost</th>
                      <th className="px-6 py-3">Created By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e7eb]">
                    {loading ? (
                      Array.from({ length: 5 }).map((_, index) => (
                        <tr key={index}>
                          {Array.from({ length: 5 }).map((__, cellIndex) => (
                            <td key={cellIndex} className="px-6 py-4">
                              <div className="h-4 animate-pulse rounded bg-[#e5e7eb]" />
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : recentDeliveries.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-10 text-center text-[#6b7280]"
                        >
                          No recent deliveries found.
                        </td>
                      </tr>
                    ) : (
                      recentDeliveries.map((delivery) => (
                        <tr key={delivery.id} className="hover:bg-[#f8f9fa]">
                          <td className="px-6 py-4 text-[#0f172a]">
                            {formatDate(delivery.date)}
                          </td>
                          <td className="px-6 py-4 font-medium text-[#0f172a]">
                            {delivery.vendor}
                          </td>
                          <td className="px-6 py-4 text-[#0f172a]">
                            {delivery.canCount}
                          </td>
                          <td className="px-6 py-4 font-medium text-[#0f172a]">
                            {formatCurrency(delivery.cost)}
                          </td>
                          <td className="px-6 py-4 text-[#6b7280]">
                            {delivery.createdBy}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </PageShell>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-[#e5e7eb] bg-white px-5 py-5 shadow-sm">
      <p className="text-xs font-medium tracking-wide text-[#6b7280] uppercase">
        {label}
      </p>
      <p className="mt-3 text-2xl font-bold text-[#0f172a] sm:text-3xl">{value}</p>
    </div>
  );
}

function ChartCard({ title, children, loading }) {
  return (
    <div className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-4 text-lg font-semibold text-[#0f172a]">
        {loading ? <span className="inline-block h-6 w-40 animate-pulse rounded bg-[#e5e7eb]" /> : title}
      </h2>
      {children}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-[#e5e7eb] bg-white px-5 py-5 shadow-sm">
      <div className="h-4 w-32 animate-pulse rounded bg-[#e5e7eb]" />
      <div className="mt-4 h-8 w-24 animate-pulse rounded bg-[#e5e7eb]" />
    </div>
  );
}

function ChartSkeleton() {
  return <div className="h-[300px] animate-pulse rounded-xl bg-[#f3f4f6]" />;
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
