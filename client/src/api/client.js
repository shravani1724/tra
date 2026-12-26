const API_BASE = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('tra_admin_token');
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getCategories: () => request('/categories'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/products${suffix}`);
  },
  getProduct: (id, params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/products/${id}${suffix}`);
  },
  createBooking: (payload) =>
    request('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getReviews: () => request('/reviews'),
  createReview: (payload) =>
    request('/reviews', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  createInquiry: (payload) =>
    request('/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  adminLogin: (username, password) =>
    request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    }),
  adminMe: () => request('/admin/me'),
  adminUploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return request('/admin/upload', {
      method: 'POST',
      body: formData
    });
  },
  adminGetProducts: () => request('/admin/products'),
  adminCreateProduct: (payload) =>
    request('/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  adminUpdateProduct: (id, payload) =>
    request(`/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  adminDeleteProduct: (id) =>
    request(`/admin/products/${id}`, {
      method: 'DELETE'
    }),
  adminGetBookings: () => request('/admin/bookings'),
  adminUpdateBookingStatus: (id, status) =>
    request(`/admin/bookings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),
  adminGetInquiries: () => request('/admin/inquiries')
};
