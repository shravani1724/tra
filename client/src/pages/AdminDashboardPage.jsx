import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  LogOut,
  Package,
  CalendarCheck,
  MessageSquare,
  X,
  Search,
  Sparkles
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatINR, useRental } from '../context/RentalContext';

const CATEGORIES = [
  'Bridal Lehengas',
  'Bridesmaid Lehengas',
  'Designer Gowns',
  'Pre-Wedding Dresses',
  'Maternity Gowns',
  'Party Wear',
  'Ethnic Wear',
  'Blazers',
  'Jewellery'
];

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: 'Bridal Lehengas',
  description: '',
  fabric: 'Pure Raw Silk & Zardozi',
  color: 'Emerald & Antique Gold',
  sizes: 'S, M, L',
  rental_price: '',
  extra_day_price: '700',
  security_deposit: '3000',
  retail_price: '45000',
  stock_qty: '1',
  status: 'available',
  image_url: '',
  featured: false,
  care_instructions: 'Complimentary steam-press & dry-clean included after return.'
};

export default function AdminDashboardPage() {
  const { admin, isAuthenticated, loading: authLoading, logout } = useAuth();
  const { showToast } = useRental();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('inventory');
  const [products, setProducts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/admin/login', { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, bRes, iRes] = await Promise.all([
        api.adminGetProducts(),
        api.adminGetBookings(),
        api.adminGetInquiries()
      ]);
      setProducts(pRes.products);
      setBookings(bRes.bookings);
      setInquiries(iRes.inquiries);
    } catch (err) {
      showToast(err.message || 'Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadAll();
    }
  }, [isAuthenticated]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingId(prod.id);
    setForm({
      name: prod.name,
      sku: prod.sku,
      category: prod.category,
      description: prod.description,
      fabric: prod.fabric,
      color: prod.color,
      sizes: Array.isArray(prod.sizes) ? prod.sizes.join(', ') : '',
      rental_price: String(prod.rental_price),
      extra_day_price: String(prod.extra_day_price),
      security_deposit: String(prod.security_deposit),
      retail_price: String(prod.retail_price),
      stock_qty: String(prod.stock_qty),
      status: prod.status,
      image_url: prod.image_url,
      featured: Boolean(prod.featured),
      care_instructions: prod.care_instructions
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.adminUploadImage(file);
      setForm((prev) => ({ ...prev, image_url: res.imageUrl }));
      showToast('Product image uploaded successfully.');
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!form.image_url) {
      showToast('Please upload an outfit image or provide an image URL.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        rental_price: Number(form.rental_price),
        extra_day_price: Number(form.extra_day_price),
        security_deposit: Number(form.security_deposit),
        retail_price: Number(form.retail_price),
        stock_qty: Number(form.stock_qty),
        sizes: form.sizes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      };

      if (editingId) {
        await api.adminUpdateProduct(editingId, payload);
        showToast('Outfit updated in inventory!');
      } else {
        await api.adminCreateProduct(payload);
        showToast('New outfit added to inventory!');
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to save outfit.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (prod) => {
    if (!window.confirm(`Delete "${prod.name}" (${prod.sku}) from inventory?`)) return;
    try {
      await api.adminDeleteProduct(prod.id);
      showToast('Outfit removed from inventory.');
      loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to delete outfit.', 'error');
    }
  };

  const handleBookingStatusChange = async (bookingId, status) => {
    try {
      await api.adminUpdateBookingStatus(bookingId, status);
      showToast(`Booking status updated to "${status}".`);
      loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to update booking.', 'error');
    }
  };

  if (authLoading || !isAuthenticated) {
    return <div className="p-16 text-center text-sm text-charcoal-600">Loading Admin Portal...</div>;
  }

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalStockUnits = products.reduce((sum, p) => sum + Number(p.stock_qty || 0), 0);
  const activeBookingsCount = bookings.filter((b) =>
    ['pending', 'confirmed', 'picked_up'].includes(b.status)
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-emerald-950 text-ivory-50 p-6 sm:p-8 rounded-3xl border border-gold-400/40 shadow-boutique">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-gold-300 font-semibold">
            Admin Inventory &amp; Booking Dashboard
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
            Welcome, {admin?.displayName || admin?.username}
          </h1>
          <p className="text-xs text-ivory-200/80 mt-1">
            Manage boutique outfits, upload images, adjust pricing/stock, and track Thane customer reservations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gold-400 text-charcoal-900 text-xs font-bold hover:bg-gold-300 transition shadow-gold"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Outfit</span>
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/admin/login');
            }}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-full border border-ivory-200/30 text-ivory-100 text-xs font-semibold hover:bg-emerald-900 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-ivory-200 p-5">
          <div className="text-xs text-charcoal-600">Catalog Outfits</div>
          <div className="font-display text-3xl font-bold text-emerald-900 mt-1">{products.length}</div>
        </div>
        <div className="rounded-2xl bg-white border border-ivory-200 p-5">
          <div className="text-xs text-charcoal-600">Total Physical Pieces</div>
          <div className="font-display text-3xl font-bold text-emerald-900 mt-1">{totalStockUnits}</div>
        </div>
        <div className="rounded-2xl bg-white border border-ivory-200 p-5">
          <div className="text-xs text-charcoal-600">Active Rentals</div>
          <div className="font-display text-3xl font-bold text-gold-600 mt-1">{activeBookingsCount}</div>
        </div>
        <div className="rounded-2xl bg-white border border-ivory-200 p-5">
          <div className="text-xs text-charcoal-600">Trial Inquiries</div>
          <div className="font-display text-3xl font-bold text-charcoal-900 mt-1">{inquiries.length}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-ivory-200 pb-3">
        {[
          { id: 'inventory', label: `Inventory (${products.length})`, icon: Package },
          { id: 'bookings', label: `Bookings (${bookings.length})`, icon: CalendarCheck },
          { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-emerald-900 text-ivory-50'
                  : 'bg-white text-charcoal-700 border border-ivory-200 hover:border-gold-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="py-12 text-center text-sm text-charcoal-600">Refreshing boutique records...</div>
      ) : activeTab === 'inventory' ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative max-w-md flex-1">
              <Search className="w-4 h-4 text-charcoal-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by outfit name, SKU, or category..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-ivory-300 text-sm focus:outline-none focus:border-emerald-900"
              />
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-900 text-ivory-50 text-xs font-semibold hover:bg-emerald-800"
            >
              <Plus className="w-4 h-4 text-gold-300" />
              <span>Add Product</span>
            </button>
          </div>

          {/* Mobile Card List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
            {filteredProducts.map((prod) => (
              <div key={prod.id} className="rounded-2xl border border-ivory-200 bg-white p-4 space-y-3 shadow-sm">
                <div className="flex gap-3">
                  <img
                    src={prod.image_url}
                    alt={prod.name}
                    className="w-16 h-20 rounded-xl object-cover border border-ivory-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-charcoal-900 leading-snug">
                      {prod.name}
                    </div>
                    <div className="text-xs text-emerald-900 font-medium mt-0.5">{prod.category}</div>
                    <div className="text-[11px] text-charcoal-600 mt-0.5">
                      {prod.sku} · {prod.available_qty}/{prod.stock_qty} avail
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-ivory-200 text-xs">
                  <div>
                    <span className="font-bold text-emerald-900">{formatINR(prod.rental_price)}</span>
                    <span className="text-charcoal-600"> · Dep {formatINR(prod.security_deposit)}</span>
                  </div>
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(prod)}
                      className="p-2 rounded-lg border border-ivory-300 text-emerald-900"
                      aria-label="Update product"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod)}
                      className="p-2 rounded-lg border border-rose-200 text-rose-700"
                      aria-label="Delete product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-3xl border border-ivory-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory-100 text-xs uppercase tracking-wider text-charcoal-700">
                <tr>
                  <th className="px-5 py-3.5">Outfit</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">3-Day Rent</th>
                  <th className="px-5 py-3.5">Deposit</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-200">
                {filteredProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-ivory-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image_url}
                          alt={prod.name}
                          className="w-12 h-14 rounded-lg object-cover border border-ivory-200 shrink-0"
                        />
                        <div>
                          <div className="font-semibold text-charcoal-900 flex items-center gap-1.5">
                            <span>{prod.name}</span>
                            {prod.featured && <Sparkles className="w-3.5 h-3.5 text-gold-500" />}
                          </div>
                          <div className="text-xs text-charcoal-600">
                            {prod.sku} · Sizes: {prod.sizes?.join(', ')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-emerald-900">{prod.category}</td>
                    <td className="px-5 py-3.5 font-semibold text-charcoal-900">
                      {formatINR(prod.rental_price)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-charcoal-700">
                      {formatINR(prod.security_deposit)}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <span className="font-bold">{prod.available_qty}</span> / {prod.stock_qty} avail
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${
                          prod.status === 'available'
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {prod.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(prod)}
                          className="p-2 rounded-lg border border-ivory-300 text-emerald-900 hover:bg-ivory-100"
                          title="Update product"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod)}
                          className="p-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'bookings' ? (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="rounded-3xl bg-white border border-ivory-200 p-10 text-center text-sm text-charcoal-600">
              No customer bookings yet. When customers checkout available inventory, reservations appear here.
            </div>
          ) : (
            bookings.map((b) => (
              <div
                key={b.id}
                className="rounded-3xl bg-white border border-ivory-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-950 text-gold-300">
                      {b.booking_code}
                    </span>
                    <span className="font-display text-xl font-semibold text-charcoal-900">
                      {b.customer_name}
                    </span>
                    <span className="text-xs text-charcoal-600">· {b.customer_phone}</span>
                  </div>
                  <div className="text-xs text-charcoal-700">
                    Dates: <strong>{b.start_date}</strong> → <strong>{b.end_date}</strong> ({b.rental_days} days) ·{' '}
                    {b.delivery_mode} · {b.city}
                  </div>
                  <div className="text-xs text-emerald-900 font-medium">
                    Outfits:{' '}
                    {b.items?.map((it, idx) => (
                      <span key={idx}>
                        {it.product_name} (Size {it.size} × {it.quantity})
                        {idx < b.items.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-right text-xs mr-2">
                    <div className="text-charcoal-600">Rent + Deposit</div>
                    <div className="font-bold text-base text-emerald-900">{formatINR(b.total_payable)}</div>
                  </div>

                  <select
                    value={b.status}
                    onChange={(e) => handleBookingStatusChange(b.id, e.target.value)}
                    className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-xs font-semibold capitalize focus:outline-none focus:border-emerald-900"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="picked_up">Picked Up</option>
                    <option value="returned">Returned</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="rounded-3xl bg-white border border-ivory-200 p-10 text-center text-sm text-charcoal-600">
              No trial or contact inquiries yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="rounded-2xl bg-white border border-ivory-200 p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-display text-xl font-semibold text-charcoal-900">
                    {inq.name} <span className="text-xs font-sans text-charcoal-600">({inq.phone})</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-ivory-100 text-xs font-semibold text-emerald-900">
                    {inq.occasion} {inq.preferred_date ? `· ${inq.preferred_date}` : ''}
                  </span>
                </div>
                <p className="text-sm text-charcoal-700">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/65 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl bg-ivory-50 border border-gold-300 shadow-2xl overflow-hidden my-8">
            <div className="bg-emerald-950 text-ivory-50 px-6 py-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">
                {editingId ? 'Update Outfit Details' : 'Add New Outfit to Inventory'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-emerald-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Image Upload + URL */}
              <div className="rounded-2xl bg-white border border-ivory-200 p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-24 h-32 rounded-xl bg-ivory-100 border border-ivory-300 overflow-hidden shrink-0 flex items-center justify-center">
                  {form.image_url ? (
                    <img src={form.image_url} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[11px] text-charcoal-600 text-center px-2">No Image</span>
                  )}
                </div>

                <div className="flex-1 w-full space-y-2.5">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-900 text-ivory-50 text-xs font-semibold cursor-pointer hover:bg-emerald-800 transition">
                    <Upload className="w-4 h-4 text-gold-300" />
                    <span>{uploading ? 'Uploading...' : 'Upload Outfit Photo (JPG/PNG/WebP)'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Or paste image path/URL (e.g. /images/bridal-lehenga.jpg)"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 px-3 py-2 text-xs focus:outline-none focus:border-emerald-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Outfit Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Maharani Emerald Lehenga"
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    3-Day Rent (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="100"
                    value={form.rental_price}
                    onChange={(e) => setForm({ ...form, rental_price: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Extra Day (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.extra_day_price}
                    onChange={(e) => setForm({ ...form, extra_day_price: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Deposit (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.security_deposit}
                    onChange={(e) => setForm({ ...form, security_deposit: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Retail MRP (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.retail_price}
                    onChange={(e) => setForm({ ...form, retail_price: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="Auto-generated if blank"
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock_qty}
                    onChange={(e) => setForm({ ...form, stock_qty: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="available">Available</option>
                    <option value="maintenance">Dry-Clean / Maintenance</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                    Sizes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.sizes}
                    onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                    placeholder="S, M, L, Custom Fit"
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">Fabric</label>
                  <input
                    type="text"
                    value={form.fabric}
                    onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal-700 mb-1">Color</label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Embroidery details, silhouette, ideal occasion..."
                  className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-charcoal-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-emerald-900 w-4 h-4"
                  />
                  <span>Feature on Homepage</span>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-charcoal-700 hover:bg-ivory-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-emerald-900 text-ivory-50 text-xs font-semibold hover:bg-emerald-800 disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add to Inventory'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
