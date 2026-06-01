import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "";

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const authService = {
  login: (email, password) => api.post("/api/auth/login", { email, password }),
  me: () => api.get("/api/auth/me"),
};

export const prospectsService = {
  getAll: (params) => api.get("/api/prospects", { params }),
  getById: (id) => api.get(`/api/prospects/${id}`),
  create: (data) => api.post("/api/prospects", data),
  update: (id, data) => api.put(`/api/prospects/${id}`, data),
  updateStatut: (id, statut) => api.patch(`/api/prospects/${id}/statut`, { statut }),
  delete: (id) => api.delete(`/api/prospects/${id}`),
};

export const activitesService = {
  create: (data) => api.post("/api/activites", data),
  delete: (id) => api.delete(`/api/activites/${id}`),
};

export const statsService = {
  dashboard: () => api.get("/api/stats/dashboard"),
};

export const usersService = {
  getAll: () => api.get("/api/users"),
  create: (data) => api.post("/api/users", data),
  delete: (id) => api.delete(`/api/users/${id}`),
};

export const integrationsService = {
  getSettings: () => api.get("/api/integrations/admin/settings"),
  updateSetting: (provider, data) => api.put(`/api/integrations/admin/settings/${provider}`, data),
  generateToken: (provider) => api.post(`/api/integrations/admin/settings/${provider}/generate-token`),
};

export default api;
