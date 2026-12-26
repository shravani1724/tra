import { localStore } from './localStore';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

// Automatically falls back to localStore when hosted statically (e.g., Cloudflare Pages)
// where no /api Node server is attached, while still using the real backend whenever available.
async function withFallback(serverFn, localFn) {
  try {
    return await serverFn();
  } catch (err) {
    if (err && err.isStaticFallback) {
      return await localFn();
    }
    throw err;
  }
}

async function request(path, options = {}) {
  const token = localStorage.getItem('tra_admin_token');
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers
    });
  } catch {
    const err = new Error('Backend unreachable');
    err.isStaticFallback = true;
    throw err;
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    // Static hosts like Cloudflare Pages return HTML or 404/405 for /api routes
    const err = new Error('Static host fallback');
    err.isStaticFallback = true;
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getCategories: () =>
    withFallback(() => request('/categories'), () => localStore.getCategories()),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return withFallback(() => request(`/products${suffix}`), () => localStore.getProducts(params));
  },
  getProduct: (id, params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return withFallback(
      () => request(`/products/${id}${suffix}`),
      () => localStore.getProduct(id, params)
    );
  },
  createBooking: (payload) =>
    withFallback(
      () =>
        request('/bookings', {
          method: 'POST',
          body: JSON.stringify(payload)
        }),
      () => localStore.createBooking(payload)
    ),
  getReviews: () =>
    withFallback(() => request('/reviews'), () => localStore.getReviews()),
  createReview: (payload) =>
    withFallback(
      () =>
        request('/reviews', {
          method: 'POST',
          body: JSON.stringify(payload)
        }),
      () => localStore.createReview(payload)
    ),
  createInquiry: (payload) =>
    withFallback(
      () =>
        request('/inquiries', {
          method: 'POST',
          body: JSON.stringify(payload)
        }),
      () => localStore.createInquiry(payload)
    ),
  adminLogin: (username, password) =>
    withFallback(
      () =>
        request('/admin/login', {
          method: 'POST',
          body: JSON.stringify({ username, password })
        }),
      () => localStore.adminLogin(username, password)
    ),
  adminMe: () => withFallback(() => request('/admin/me'), () => localStore.adminMe()),
  adminUploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return withFallback(
      () =>
        request('/admin/upload', {
          method: 'POST',
          body: formData
        }),
      () => localStore.adminUploadImage(file)
    );
  },
  adminGetProducts: () =>
    withFallback(() => request('/admin/products'), () => localStore.adminGetProducts()),
  adminCreateProduct: (payload) =>
    withFallback(
      () =>
        request('/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload)
        }),
      () => localStore.adminCreateProduct(payload)
    ),
  adminUpdateProduct: (id, payload) =>
    withFallback(
      () =>
        request(`/admin/products/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        }),
      () => localStore.adminUpdateProduct(id, payload)
    ),
  adminDeleteProduct: (id) =>
    withFallback(
      () =>
        request(`/admin/products/${id}`, {
          method: 'DELETE'
        }),
      () => localStore.adminDeleteProduct(id)
    ),
  adminGetBookings: () =>
    withFallback(() => request('/admin/bookings'), () => localStore.adminGetBookings()),
  adminUpdateBookingStatus: (id, status) =>
    withFallback(
      () =>
        request(`/admin/bookings/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status })
        }),
      () => localStore.adminUpdateBookingStatus(id, status)
    ),
  adminGetInquiries: () =>
    withFallback(() => request('/admin/inquiries'), () => localStore.adminGetInquiries())
};
