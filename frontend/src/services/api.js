import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  register: (data) => api.post("auth/register/", data),
  login: (data) => api.post("auth/login/", data),
  refresh: (data) => api.post("auth/refresh/", data),
  profile: () => api.get("auth/profile/"),
};

export const dashboardAPI = {
  summary: () => api.get("dashboard/"),
};

export const seedAPI = {
  seed: () => api.post("seed/"),
};

export const farmAPI = {
  list: () => api.get("farms/"),
  get: (id) => api.get(`farms/${id}/`),
  create: (data) => api.post("farms/", data),
  update: (id, data) => api.put(`farms/${id}/`, data),
  delete: (id) => api.delete(`farms/${id}/`),
};

export const cropAPI = {
  list: () => api.get("crops/"),
  get: (id) => api.get(`crops/${id}/`),
  create: (data) => api.post("crops/", data),
  update: (id, data) => api.put(`crops/${id}/`, data),
  delete: (id) => api.delete(`crops/${id}/`),
};

export const sensorAPI = {
  list: () => api.get("sensors/"),
  get: (id) => api.get(`sensors/${id}/`),
  create: (data) => api.post("sensors/", data),
  update: (id, data) => api.put(`sensors/${id}/`, data),
  delete: (id) => api.delete(`sensors/${id}/`),
};

export const alertAPI = {
  list: (params = {}) => api.get("alerts/", { params }),
  get: (id) => api.get(`alerts/${id}/`),
  delete: (id) => api.delete(`alerts/${id}/`),
  acknowledge: (id) => api.post(`alerts/${id}/acknowledge/`),
};

export const irrigationAPI = {
  list: (params = {}) => api.get("irrigation/", { params }),
  get: (id) => api.get(`irrigation/${id}/`),
  markApplied: (id) => api.post(`irrigation/${id}/mark_applied/`),
  markSkipped: (id) => api.post(`irrigation/${id}/mark_skipped/`),
};

export default api;