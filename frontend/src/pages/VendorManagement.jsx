import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createVendor,
  deactivateVendor,
  fetchVendors,
  updateVendor,
} from '../api/vendors.js';
import AppHeader from '../components/layout/AppHeader.jsx';
import ContentCard from '../components/layout/ContentCard.jsx';
import PageShell from '../components/layout/PageShell.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import TextField from '../components/ui/TextField.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const EMPTY_FORM = {
  name: '',
  phone: '',
  pricePerCan: '',
  status: 'ACTIVE',
};

export default function VendorManagement() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'ADMIN';

  const [vendors, setVendors] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('add');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadVendors = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await fetchVendors({ page, limit: 10, search });
      setVendors(data.vendors);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load vendors');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const openAddModal = () => {
    setFormMode('add');
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (vendor) => {
    setFormMode('edit');
    setForm({
      name: vendor.name,
      phone: vendor.phone,
      pricePerCan: String(vendor.pricePerCan),
      status: vendor.status,
    });
    setEditingId(vendor.id);
    setFormError('');
    setFormOpen(true);
  };

  const closeFormModal = () => {
    setFormOpen(false);
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFormError('');
  };

  const updateFormField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      pricePerCan: Number(form.pricePerCan),
      status: form.status,
    };

    try {
      if (formMode === 'add') {
        await createVendor(payload);
      } else {
        await updateVendor(editingId, payload);
      }
      closeFormModal();
      loadVendors();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save vendor');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await deactivateVendor(deleteTarget.id);
      setDeleteTarget(null);
      loadVendors();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to deactivate vendor');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageShell>
      <AppHeader onLogout={handleLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <ContentCard title="Vendor Management">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by vendor name..."
              className="w-full rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-[#0f172a] placeholder:text-[#9ca3af] outline-none transition focus:border-[#0f172a] sm:max-w-xs"
            />

            {isAdmin && (
              <Button
                className="!w-auto shrink-0 px-5"
                onClick={openAddModal}
              >
                Add Vendor
              </Button>
            )}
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
                  <th className="px-4 py-3">Vendor Name</th>
                  <th className="px-4 py-3">Phone Number</th>
                  <th className="px-4 py-3">Price Per Can</th>
                  <th className="px-4 py-3">Status</th>
                  {isAdmin && <th className="px-4 py-3">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb] bg-white">
                {loading ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 5 : 4}
                      className="px-4 py-8 text-center text-[#6b7280]"
                    >
                      Loading vendors...
                    </td>
                  </tr>
                ) : vendors.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 5 : 4}
                      className="px-4 py-8 text-center text-[#6b7280]"
                    >
                      No vendors found
                    </td>
                  </tr>
                ) : (
                  vendors.map((vendor) => (
                    <tr key={vendor.id} className="hover:bg-[#f8f9fa]">
                      <td className="px-4 py-3 font-medium text-[#0f172a]">
                        {vendor.name}
                      </td>
                      <td className="px-4 py-3 text-[#6b7280]">{vendor.phone}</td>
                      <td className="px-4 py-3 text-[#0f172a]">
                        ₹{vendor.pricePerCan}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={vendor.status} />
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(vendor)}
                              className="text-sm font-medium text-[#0f172a] underline underline-offset-2"
                            >
                              Edit
                            </button>
                            {vendor.status === 'ACTIVE' && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(vendor)}
                                className="text-sm font-medium text-red-600 underline underline-offset-2"
                              >
                                Delete
                              </button>
                            )}
                          </div>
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
              {total} vendor{total !== 1 ? 's' : ''} total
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

      <Modal
        open={formOpen}
        title={formMode === 'add' ? 'Add Vendor' : 'Edit Vendor'}
        onClose={closeFormModal}
      >
        {formError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <TextField
            id="vendor-name"
            label="Vendor Name"
            value={form.name}
            onChange={updateFormField('name')}
            placeholder="Aqua Water"
            required
          />

          <TextField
            id="vendor-phone"
            label="Phone Number"
            value={form.phone}
            onChange={updateFormField('phone')}
            placeholder="9876543210"
            required
          />

          <TextField
            id="vendor-price"
            label="Price Per Can"
            type="number"
            value={form.pricePerCan}
            onChange={updateFormField('pricePerCan')}
            placeholder="40"
            required
          />

          <div>
            <label
              htmlFor="vendor-status"
              className="mb-2 block text-xs font-medium tracking-wide text-[#6b7280] uppercase"
            >
              Status
            </label>
            <select
              id="vendor-status"
              value={form.status}
              onChange={updateFormField('status')}
              className="w-full rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#0f172a]"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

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
        title="Deactivate Vendor"
        onClose={() => setDeleteTarget(null)}
      >
        <p className="mb-6 text-sm text-[#6b7280]">
          Are you sure you want to deactivate this vendor?
        </p>
        {deleteTarget && (
          <p className="mb-6 text-sm font-medium text-[#0f172a]">
            {deleteTarget.name}
          </p>
        )}
        <div className="flex gap-3">
          <Button
            variant="danger"
            className="flex-1"
            disabled={deleting}
            onClick={handleDeactivate}
          >
            {deleting ? 'Deactivating...' : 'Deactivate'}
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

function StatusBadge({ status }) {
  const isActive = status === 'ACTIVE';

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        isActive
          ? 'bg-emerald-100 text-emerald-700'
          : 'bg-gray-100 text-gray-600'
      }`}
    >
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}
