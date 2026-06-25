import { api, normalizePhotoUrl } from './api';

// ── Admins ────────────────────────────────────────────
export async function saveAdmin(admin) {
  const res = await api.post('/auth/signup', admin);
  if (res.message) return { error: res.message };
  return { data: res };
}

export async function loginAdmin(email, password) {
  const res = await api.post('/auth/login', { email, password });
  if (res.message && res.message.includes('Invalid')) return { error: res.message };
  if (res.token) {
    localStorage.setItem('uniqueart_session', JSON.stringify(res));
  }
  return { data: res };
}

export function getSession() {
  const s = localStorage.getItem('uniqueart_session');
  return s ? JSON.parse(s) : null;
}

export function logout() {
  localStorage.removeItem('uniqueart_session');
}

// ── Organisations ─────────────────────────────────────
export async function getOrgs() {
  return api.get('/orgs');
}

export async function getOrgById(id) {
  return api.get(`/orgs/${id}`);
}

export async function getOrgByToken(token) {
  const res = await api.get(`/orgs/token/${token}`);
  if (res.message) return null;
  if (res.expiry && new Date(res.expiry) < new Date()) return null;
  return res;
}

export async function saveOrg(org) {
  return api.post('/orgs', org);
}

export async function deleteOrg(id) {
  return api.delete(`/orgs/${id}`);
}

export async function regenerateOrgToken(id) {
  return api.patch(`/orgs/${id}/token`);
}

export async function updateOrgTemplate(id, template) {
  return api.patch(`/orgs/${id}/template`, { template });
}

export async function updateOrgCustomTemplate(id, customTemplate) {
  return api.patch(`/orgs/${id}/custom-template`, { customTemplate });
}

// ── Students ──────────────────────────────────────────
export async function getStudents(filters = {}) {
  const params = new URLSearchParams(filters).toString();
  const students = await api.get(`/students${params ? '?' + params : ''}`);
  if (Array.isArray(students)) {
    return students.map(s => ({ ...s, photo: normalizePhotoUrl(s.photo) }));
  }
  return students;
}

export async function saveStudent({ formData, ...rest }) {
  const fd = formData || new FormData();
  if (!formData) {
    Object.entries(rest).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        fd.append(key, value);
      }
    });
  }
  const res = await api.postForm('/students', fd);
  if (res.message && res.message.includes('required')) return { error: res.message };
  if (res.message && res.message.includes('exists')) return { error: res.message };
  if (res.message) return { error: res.message };
  return { data: { ...res, photo: normalizePhotoUrl(res.photo) } };
}

export async function updateStudent(id, updates) {
  const formData = updates instanceof FormData ? updates : new FormData();
  if (!(updates instanceof FormData)) {
    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });
  }
  const res = await api.patchForm(`/students/${id}`, formData);
  if (res.message) return { error: res.message };
  return { data: { ...res, photo: normalizePhotoUrl(res.photo) } };
}

export async function deleteStudent(id) {
  return api.delete(`/students/${id}`);
}
