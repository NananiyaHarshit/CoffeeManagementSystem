import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiPlus, FiEdit2, FiTrash2, FiX, FiTruck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import {
  getDeliveryPartnersAdminApi,
  createDeliveryPartnerAdminApi,
  updateDeliveryPartnerAdminApi,
  deleteDeliveryPartnerAdminApi,
} from '../../services/admin.service';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  password: '',
  isActive: true,
};

const AdminDeliveryPartners = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const fetchPartners = async () => {
    try {
      setLoading(true);
      const res = await getDeliveryPartnersAdminApi();
      setPartners(res.partners || []);
    } catch (err) {
      toast.error('Failed to load delivery partners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (partner) => {
    setEditingId(partner._id);
    setFormData({
      name: partner.name || '',
      email: partner.email || '',
      phone: partner.phone || '',
      password: '',
      isActive: partner.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editingId) {
        const payload = {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          isActive: formData.isActive,
        };
        if (formData.password.trim()) {
          payload.password = formData.password;
        }
        await updateDeliveryPartnerAdminApi(editingId, payload);
        toast.success('Delivery partner updated successfully');
      } else {
        await createDeliveryPartnerAdminApi({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password,
        });
        toast.success('Delivery partner added successfully');
      }
      setModalOpen(false);
      fetchPartners();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save delivery partner');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteDeliveryPartnerAdminApi(id);
      toast.success('Delivery partner deleted');
      setPartners((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete delivery partner');
    }
  };

  return (
    <div className="pt-28 pb-16 min-h-screen bg-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-bold text-caramel hover:underline mb-2">
              <FiArrowLeft className="h-4 w-4" /> Back to Admin Dashboard
            </Link>
            <h1 className="heading-serif text-3xl font-extrabold text-dark-espresso">
              Delivery Partners ({partners.length})
            </h1>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-full bg-caramel px-6 py-3 text-xs font-bold text-cream shadow-md hover:bg-coffee-brown transition-colors self-start sm:self-auto"
          >
            <FiPlus className="h-4 w-4" /> Add Delivery Partner
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-caramel border-t-transparent mb-2"></div>
            <p className="text-xs font-bold text-dark-espresso">Loading delivery partners...</p>
          </div>
        ) : partners.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-card border border-caramel/15">
            <FiTruck className="mx-auto h-12 w-12 text-caramel mb-3" />
            <p className="text-sm font-bold text-dark-espresso">No delivery partners added yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {partners.map((partner) => (
              <div
                key={partner._id}
                className="rounded-3xl bg-white p-6 shadow-card border border-caramel/15 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <FiTruck className="h-5 w-5" />
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        partner.isActive !== false
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {partner.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <h3 className="heading-serif text-lg font-bold text-dark-espresso">{partner.name}</h3>
                  <p className="text-xs text-coffee-brown/80 mt-1">{partner.email}</p>
                  <p className="text-xs text-coffee-brown/80 mt-0.5">{partner.phone || 'No phone provided'}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-cream flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(partner)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-caramel/30 bg-cream px-4 py-2 text-xs font-bold text-dark-espresso hover:bg-caramel/10 transition-colors"
                  >
                    <FiEdit2 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(partner._id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-red-100 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-200 transition-colors"
                  >
                    <FiTrash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add / Edit Partner Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-xl relative">
              <button
                onClick={() => setModalOpen(false)}
                className="absolute right-5 top-5 text-coffee-brown hover:text-dark-espresso"
              >
                <FiX className="h-5 w-5" />
              </button>

              <h2 className="heading-serif text-2xl font-bold text-dark-espresso mb-6">
                {editingId ? 'Edit Delivery Partner' : 'Add Delivery Partner'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-dark-espresso mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-dark-espresso mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-dark-espresso mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-dark-espresso mb-1">
                    {editingId ? 'New Password (leave blank to keep current)' : 'Password *'}
                  </label>
                  <input
                    type="password"
                    required={!editingId}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                  />
                </div>

                {editingId && (
                  <label className="flex items-center gap-2 text-xs font-bold text-dark-espresso cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="rounded border-caramel text-caramel focus:ring-caramel"
                    />
                    Account Active
                  </label>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-cream">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-full border border-caramel/30 px-5 py-2.5 text-xs font-bold text-dark-espresso hover:bg-cream"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-caramel px-6 py-2.5 text-xs font-bold text-cream hover:bg-coffee-brown disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : editingId ? 'Update Partner' : 'Create Partner'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDeliveryPartners;
