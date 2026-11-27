import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiPlus, FiEdit2, FiCheckCircle, FiXCircle, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import {
  getAllCoffeesAdminApi,
  createCoffeeApi,
  updateCoffeeApi,
} from '../../services/admin.service';
import { CATEGORIES, ROAST_LEVELS } from '../../utils/constants';
import { formatPrice } from '../../utils/formatPrice';

const INITIAL_FORM = {
  name: '',
  shortDescription: '',
  description: '',
  price: '',
  category: 'Espresso',
  roastLevel: 'Medium Roast',
  origin: 'Single Origin',
  flavorNotes: '',
  sizes: 'Small (250ml), Medium (350ml), Large (450ml)',
  image: '',
  stock: 50,
  featured: false,
  active: true,
};

const AdminCoffees = () => {
  const [coffees, setCoffees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const fetchCoffees = async () => {
    try {
      setLoading(true);
      const res = await getAllCoffeesAdminApi();
      setCoffees(res.coffees || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load coffees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoffees();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (coffee) => {
    setEditingId(coffee._id);
    setFormData({
      name: coffee.name || '',
      shortDescription: coffee.shortDescription || '',
      description: coffee.description || '',
      price: coffee.price || '',
      category: coffee.category || 'Espresso',
      roastLevel: coffee.roastLevel || 'Medium Roast',
      origin: coffee.origin || 'Single Origin',
      flavorNotes: (coffee.flavorNotes || []).join(', '),
      sizes: (coffee.sizes || []).join(', '),
      image: coffee.images?.[0] || '',
      stock: coffee.stock ?? 50,
      featured: Boolean(coffee.featured),
      active: coffee.active !== false,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        name: formData.name.trim(),
        shortDescription: formData.shortDescription.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        category: formData.category,
        roastLevel: formData.roastLevel,
        origin: formData.origin.trim() || 'Single Origin',
        flavorNotes: formData.flavorNotes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        sizes: formData.sizes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        images: formData.image.trim()
          ? [formData.image.trim()]
          : ['https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&q=80&w=800'],
        stock: Number(formData.stock),
        featured: Boolean(formData.featured),
        active: Boolean(formData.active),
      };

      if (editingId) {
        await updateCoffeeApi(editingId, payload);
        toast.success('Coffee updated successfully');
      } else {
        await createCoffeeApi(payload);
        toast.success('New coffee added successfully');
      }

      setModalOpen(false);
      fetchCoffees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save coffee');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (coffee) => {
    try {
      const nextActive = !coffee.active;
      await updateCoffeeApi(coffee._id, { active: nextActive });
      toast.success(`Coffee ${nextActive ? 'activated' : 'deactivated'}`);
      setCoffees((prev) =>
        prev.map((c) => (c._id === coffee._id ? { ...c, active: nextActive } : c))
      );
    } catch (err) {
      toast.error('Failed to update coffee status');
    }
  };

  return (
    <div className="pt-28 pb-16 min-h-screen bg-cream">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-bold text-caramel hover:underline mb-2">
              <FiArrowLeft className="h-4 w-4" /> Back to Admin Dashboard
            </Link>
            <h1 className="heading-serif text-3xl font-extrabold text-dark-espresso">
              Manage Coffees ({coffees.length})
            </h1>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-full bg-caramel px-6 py-3 text-xs font-bold text-cream shadow-md hover:bg-coffee-brown transition-colors self-start sm:self-auto"
          >
            <FiPlus className="h-4 w-4" /> Add New Coffee
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-caramel border-t-transparent mb-2"></div>
            <p className="text-xs font-bold text-dark-espresso">Loading coffee catalog...</p>
          </div>
        ) : coffees.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-card border border-caramel/15">
            <p className="text-sm font-bold text-dark-espresso">No coffees found in database.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coffees.map((coffee) => (
              <div
                key={coffee._id}
                className={`rounded-3xl bg-white p-5 shadow-card border transition-all flex flex-col justify-between ${
                  coffee.active ? 'border-caramel/15' : 'border-red-200 bg-red-50/30 opacity-85'
                }`}
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-cream mb-4">
                    <img
                      src={coffee.images?.[0]}
                      alt={coffee.name}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute top-3 right-3 rounded-full px-3 py-1 text-[10px] font-bold ${
                        coffee.active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {coffee.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold text-caramel uppercase">{coffee.category}</span>
                    <span className="text-sm font-extrabold text-dark-espresso">{formatPrice(coffee.price)}</span>
                  </div>

                  <h3 className="heading-serif text-lg font-bold text-dark-espresso">{coffee.name}</h3>
                  <p className="text-xs text-coffee-brown/80 mt-1 line-clamp-2">
                    {coffee.shortDescription || coffee.description}
                  </p>
                  <p className="text-[11px] text-coffee-brown/70 mt-2">
                    Stock: <span className="font-bold text-dark-espresso">{coffee.stock}</span> • Roast: {coffee.roastLevel}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-cream flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(coffee)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-caramel/30 bg-cream px-4 py-2 text-xs font-bold text-dark-espresso hover:bg-caramel/10 transition-colors"
                  >
                    <FiEdit2 className="h-3.5 w-3.5" /> Edit
                  </button>

                  <button
                    onClick={() => handleToggleActive(coffee)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                      coffee.active
                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {coffee.active ? (
                      <>
                        <FiXCircle className="h-3.5 w-3.5" /> Deactivate
                      </>
                    ) : (
                      <>
                        <FiCheckCircle className="h-3.5 w-3.5" /> Activate
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add / Edit Modal */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
            <div className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-xl relative my-8">
              <button
                onClick={() => setModalOpen(false)}
                className="absolute right-5 top-5 text-coffee-brown hover:text-dark-espresso"
              >
                <FiX className="h-5 w-5" />
              </button>

              <h2 className="heading-serif text-2xl font-bold text-dark-espresso mb-6">
                {editingId ? 'Edit Coffee' : 'Add New Coffee'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-dark-espresso mb-1">Coffee Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-dark-espresso mb-1">Price (INR) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-dark-espresso mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-3 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-dark-espresso mb-1">Roast Level</label>
                    <select
                      value={formData.roastLevel}
                      onChange={(e) => setFormData({ ...formData, roastLevel: e.target.value })}
                      className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-3 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                    >
                      {[...ROAST_LEVELS.filter((r) => r !== 'All'), 'N/A'].map((roast) => (
                        <option key={roast} value={roast}>{roast}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-dark-espresso mb-1">Stock</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-dark-espresso mb-1">Image URL</label>
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/..."
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-dark-espresso mb-1">Short Description</label>
                  <input
                    type="text"
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-dark-espresso mb-1">Full Description *</label>
                  <textarea
                    rows={3}
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-dark-espresso mb-1">Origin</label>
                    <input
                      type="text"
                      value={formData.origin}
                      onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                      className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-dark-espresso mb-1">Flavor Notes (comma separated)</label>
                    <input
                      type="text"
                      placeholder="Dark Chocolate, Caramel"
                      value={formData.flavorNotes}
                      onChange={(e) => setFormData({ ...formData, flavorNotes: e.target.value })}
                      className="w-full rounded-xl border border-caramel/30 bg-cream/40 px-4 py-2.5 text-xs text-dark-espresso focus:outline-none focus:border-caramel"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6 pt-1">
                  <label className="flex items-center gap-2 text-xs font-bold text-dark-espresso cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                      className="rounded border-caramel text-caramel focus:ring-caramel"
                    />
                    Featured Coffee
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-dark-espresso cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.active}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                      className="rounded border-caramel text-caramel focus:ring-caramel"
                    />
                    Active (Visible in Store)
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-cream">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-full border border-caramel/30 px-6 py-2.5 text-xs font-bold text-dark-espresso hover:bg-cream"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-caramel px-6 py-2.5 text-xs font-bold text-cream hover:bg-coffee-brown disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : editingId ? 'Update Coffee' : 'Create Coffee'}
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

export default AdminCoffees;
