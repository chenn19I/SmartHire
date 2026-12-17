import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
const STORAGE_BASE_URL = (
  import.meta.env.VITE_STORAGE_URL ||
  API_BASE_URL.replace(/\/api\/?$/, "") + "/storage"
).replace(/\/+$/, "");

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Let browser/Axios set multipart boundary automatically for FormData
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = String(error?.config?.url || "");
    if (error?.response?.status === 401 && !requestUrl.includes("/login")) {
      localStorage.removeItem("token");
    }
    return Promise.reject(error);
  },
);

export function getStorageUrl(path?: string | null): string | null {
  if (!path) return null;
  const clean = String(path).trim();
  if (!clean) return null;
  if (/^https?:\/\//i.test(clean) || clean.startsWith("blob:") || clean.startsWith("data:")) {
    return clean;
  }
  return `${STORAGE_BASE_URL}/${clean.replace(/^\/+/, "")}`;
}
