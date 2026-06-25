const API_URL = import.meta.env.VITE_API_URL || '/api';

const getHeaders = () => {
  const admin = JSON.parse(localStorage.getItem('uniqueart_session') || '{}');
  return {
    ...(admin.token ? { 'Authorization': `Bearer ${admin.token}` } : {})
  };
};

export const api = {
  async get(endpoint) {
    const res = await fetch(`${API_URL}${endpoint}`, { headers: getHeaders() });
    return res.json();
  },
  async post(endpoint, data) {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders()
      },
      body: JSON.stringify(data)
    });
    return res.json();
  },
  async patch(endpoint, data) {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders()
      },
      body: JSON.stringify(data)
    });
    return res.json();
  },
  async postForm(endpoint, formData) {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: getHeaders(),
      body: formData
    });
    return res.json();
  },
  async patchForm(endpoint, formData) {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: formData
    });
    return res.json();
  },
  async delete(endpoint) {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  }
};

export function normalizePhotoUrl(photo) {
  if (!photo) return null;
  // Already a full URL or Base64
  if (photo.startsWith('http') || photo.startsWith('data:')) return photo;
  // Relative path - return as-is (works with vite proxy in dev, served statically in prod)
  return photo;
}
