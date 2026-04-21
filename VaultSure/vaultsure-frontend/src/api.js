const BASE = 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('vs_token');

const headers = (isForm = false) => {
  const h = { Authorization: `Bearer ${getToken()}` };
  if (!isForm) h['Content-Type'] = 'application/json';
  return h;
};

export const api = {
  // Auth
  login:    (data) => fetch(`${BASE}/auth/login`,    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  register: (data) => fetch(`${BASE}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  getMe:    ()     => fetch(`${BASE}/auth/me`,        { headers: headers() }),

  // Customer Documents
  getMyDocuments:  ()     => fetch(`${BASE}/documents`,          { headers: headers() }),
  getCategories:   ()     => fetch(`${BASE}/documents/categories`,{ headers: headers() }),
  getTracker:      ()     => fetch(`${BASE}/documents/tracker`,   { headers: headers() }),
  uploadDocument:  (form) => fetch(`${BASE}/documents`,          { method: 'POST', headers: headers(true), body: form }),
  deleteDocument:  (id)   => fetch(`${BASE}/documents/${id}`,    { method: 'DELETE', headers: headers() }),

  // Staff
  getStaffDashboard:    ()         => fetch(`${BASE}/staff/dashboard`,              { headers: headers() }),
  getStaffDocuments:    (params)   => fetch(`${BASE}/staff/documents?${params}`,    { headers: headers() }),
  reviewDocument:       (id, data) => fetch(`${BASE}/staff/documents/${id}/review`, { method: 'PUT', headers: headers(), body: JSON.stringify(data) }),
  getCustomers:         ()         => fetch(`${BASE}/staff/customers`,              { headers: headers() }),
};
