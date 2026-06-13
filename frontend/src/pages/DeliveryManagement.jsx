import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createDelivery,
  deleteDelivery,
  fetchDeliveries,
} from '../api/deliveries.js';
import { fetchVendors } from '../api/vendors.js';
import AppHeader from '../components/layout/AppHeader.jsx';
import ContentCard from '../components/layout/ContentCard.jsx';
import PageShell from '../components/layout/PageShell.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import TextField from '../components/ui/TextField.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const EMPTY_FORM = {
  vendorId: '',
  canCount: '',
  deliveryDate: '',
  remarks: '',
};

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export default function DeliveryManagement() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'ADMIN';

  const [deliveries, setDeliveries] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [activeVendors, setActiveVendors] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    vendorId: '',
    startDate: '',
    endDate: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const selectedVendor = useMemo(
    () => activeVendors.find((vendor) => vendor.id === form.vendorId),
    [activeVendors, form.vendorId]
  );

  const costPreview = useMemo(() => {
    const canCount = Number(form.canCount);
    if (!selectedVendor || !Number.isFinite(canCount) || canCount <= 0) {
      return 0;
    }
    return canCount * selectedVendor.pricePerCan;
  }, [form.canCount, selectedVendor]);

  const loadVendors = useCallback(async () => {
    const [allVendorData, activeVendorData] = await Promise.all([
      fetchVendors({ page: 1, limit: 100 }),
      fetchVendors({ page: 1, limit: 100, status: 'ACTIVE' }),
    ]);
    setVendors(allVendorData.vendors);
    setActiveVendors(activeVendorData.vendors);
  }, []);

  const loadDeliveries = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await fetchDeliveries({
        page,
        limit: 10,
        ...filters,
      });
      setDeliveries(data.deliveries);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    loadVendors().catch((err) => {
      setError(err.response?.data?.message || 'Failed to load vendors');
    });
  }, [loadVendors]);

  useEffect(() => {
    loadDeliveries();
  }, [loadDeliveries]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const closeFormModal = () => {
    setFormOpen(false);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const updateFormField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const updateFilter = (field) => (e) => {
    setFilters((prev) => ({ ...prev, [field]: e.target.value }));
    setPage(1);
  };

  const validateForm = () => {
    if (!form.vendorId) return 'Vendor is required';
    if (!form.deliveryDate) return 'Delivery date is required';
    if (!Number.isInteger(Number(form.canCount)) || Number(form.canCount) <= 0) {
      return 'Can count must be greater than zero';
    }
    return '';
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);

    try {
      await createDelivery({
        vendorId: form.vendorId,
        canCount: Number(form.canCount),
        deliveryDate: form.deliveryDate,
        remarks: form.remarks.trim(),
      });
      closeFormModal();
      loadDeliveries();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save delivery');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await deleteDelivery(deleteTarget.id);
      setDeleteTarget(null);
      loadDeliveries();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete delivery');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageShell>
      <AppHeader onLogout={handleLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <ContentCard title="Water Delivery Log">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
              <FilterSelect
                id="filter-vendor"
                label="Vendor"
                value={filters.vendorId}
                onChange={updateFilter('vendorId')}
                vendors={vendors}
              />
              <TextField
                id="filter-start-date"
                label="Start Date"
                type="date"
                value={filters.startDate}
                onChange={updateFilter('startDate')}
              />
              <TextField
                id="filter-end-date"
                label="End Date"
                type="date"
                value={filters.endDate}
                onChange={updateFilter('endDate')}
              />
            </div>

            <Button className="!w-auto shrink-0 px-5" onClick={openAddModal}>
              Add Delivery
            </Button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-[#e5e7eb]">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#f8f9fa] text-xs font-medium tracking-wide text-[#6b7280] uppercase">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Vendor</th>
                  <th className="px-4 py-3">Can Count</th>
                  <th className="px-4 py-3">Price Per Can</th>
                  <th className="px-4 py-3">Total Cost</th>
                  <th className="px-4 py-3">Created By</th>
                  {isAdmin && <th className="px-4 py-3">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb] bg-white">
                {loading ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 7 : 6}
                      className="px-4 py-8 text-center text-[#6b7280]"
                    >
                      Loading deliveries...
                    </td>
                  </tr>
                ) : deliveries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 7 : 6}
                      className="px-4 py-8 text-center text-[#6b7280]"
                    >
                      No deliveries found
                    </td>
                  </tr>
                ) : (
                  deliveries.map((delivery) => (
                    <tr key={delivery.id} className="hover:bg-[#f8f9fa]">
                      <td className="px-4 py-3 text-[#0f172a]">
                        {formatDate(delivery.deliveryDate)}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#0f172a]">
                        {delivery.vendor?.name || '-'}
                      </td>
                      <td className="px-4 py-3 text-[#0f172a]">
                        {delivery.canCount}
                      </td>
                      <td className="px-4 py-3 text-[#6b7280]">
                        {formatCurrency(delivery.vendor?.pricePerCan)}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#0f172a]">
                        {formatCurrency(delivery.totalCost)}
                      </td>
                      <td className="px-4 py-3 text-[#6b7280]">
                        {delivery.createdByUser?.name || '-'}
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(delivery)}
                            className="text-sm font-medium text-red-600 underline underline-offset-2"
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-[#6b7280]">
              {total} deliver{total === 1 ? 'y' : 'ies'} total
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                className="!w-auto px-4 py-2"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="min-w-16 text-center text-sm text-[#6b7280]">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                className="!w-auto px-4 py-2"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </ContentCard>
      </main>

      <Modal open={formOpen} title="Add Delivery" onClose={closeFormModal}>
        {formError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label
              htmlFor="delivery-vendor"
              className="mb-2 block text-xs font-medium tracking-wide text-[#6b7280] uppercase"
            >
              Vendor
            </label>
            <select
              id="delivery-vendor"
              value={form.vendorId}
              onChange={updateFormField('vendorId')}
              required
              className="w-full rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#0f172a]"
            >
              <option value="">Select active vendor</option>
              {activeVendors.map((vendor) => (
                <option key={vendor.id} value={vendor.id}>
                  {vendor.name} - {formatCurrency(vendor.pricePerCan)}
                </option>
              ))}
            </select>
          </div>

          <TextField
            id="delivery-can-count"
            label="Can Count"
            type="number"
            min="1"
            step="1"
            value={form.canCount}
            onChange={updateFormField('canCount')}
            placeholder="25"
            required
          />

          <TextField
            id="delivery-date"
            label="Delivery Date"
            type="date"
            value={form.deliveryDate}
            onChange={updateFormField('deliveryDate')}
            required
          />

          <TextField
            id="delivery-remarks"
            label="Remarks"
            value={form.remarks}
            onChange={updateFormField('remarks')}
            placeholder="Morning Delivery"
          />

          {selectedVendor && Number(form.canCount) > 0 && (
            <div className="rounded-xl border border-[#e5e7eb] bg-[#f8f9fa] px-4 py-3 space-y-1">
              <p className="text-sm text-[#6b7280]">
                Vendor:{' '}
                <span className="font-medium text-[#0f172a]">
                  {selectedVendor.name}
                </span>
              </p>
              <p className="text-sm text-[#6b7280]">
                Price:{' '}
                <span className="font-medium text-[#0f172a]">
                  {formatCurrency(selectedVendor.pricePerCan)}
                </span>
              </p>
              <p className="text-sm text-[#6b7280]">
                Can Count:{' '}
                <span className="font-medium text-[#0f172a]">{form.canCount}</span>
              </p>
              <p className="pt-1 text-base font-semibold text-[#0f172a]">
                Total Cost = {formatCurrency(costPreview)}
              </p>
              <p className="text-xs text-[#9ca3af]">
                Preview only. Final cost is calculated by the server.
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={saving} className="flex-1">
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={closeFormModal}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        title="Delete Delivery"
        onClose={() => setDeleteTarget(null)}
      >
        <p className="mb-6 text-sm text-[#6b7280]">
          Are you sure you want to delete this delivery entry?
        </p>
        {deleteTarget && (
          <p className="mb-6 text-sm font-medium text-[#0f172a]">
            {deleteTarget.vendor?.name || 'Delivery'} on{' '}
            {formatDate(deleteTarget.deliveryDate)}
          </p>
        )}
        <div className="flex gap-3">
          <Button
            variant="danger"
            className="flex-1"
            disabled={deleting}
            onClick={handleDelete}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setDeleteTarget(null)}
          >
            Cancel
          </Button>
        </div>
      </Modal>
    </PageShell>
  );
}

function FilterSelect({ id, label, value, onChange, vendors }) {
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
        <option value="">All vendors</option>
        {vendors.map((vendor) => (
          <option key={vendor.id} value={vendor.id}>
            {vendor.name}
          </option>
        ))}
      </select>
    </div>
  );
}
