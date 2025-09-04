import axios from "axios";
import {
  Category,
  Map,
  GeoJSON,
  MapUpdatePayload,
  MapUpdateResponse,
  LegendItem,
} from "../types";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for authentication
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error);
    return Promise.reject(error);
  }
);

// Categories API
export const categoriesApi = {
  getAll: () => api.get<Category[]>("/categories/"),
  getColors: () => api.get<Record<string, string>>("/categories/colors/"),
};

// Maps API
export const mapsApi = {
  getAll: () => api.get<Map[]>("/maps/"),
  getById: (id: number) => api.get<Map>(`/maps/${id}/`),
  create: (data: Partial<Map>) => api.post<Map>("/maps/", data),
  update: (id: number, data: Partial<Map>) =>
    api.put<Map>(`/maps/${id}/`, data),
  delete: (id: number) => api.delete(`/maps/${id}/`),
  getGeoJSON: (id: number) => api.get<GeoJSON>(`/maps/${id}/geojson/`),
  getLegend: (id: number) => api.get<LegendItem[]>(`/maps/${id}/legend/`),
  updatePolygons: (id: number, payload: MapUpdatePayload) =>
    api.put<MapUpdateResponse>(`/maps/${id}/update_polygons/`, payload),
};

// Polygons API
export const polygonsApi = {
  getByMapId: (mapId: number) => api.get(`/maps/${mapId}/polygons/`),
  create: (mapId: number, data: any) =>
    api.post(`/maps/${mapId}/polygons/`, data),
  update: (mapId: number, polygonId: number, data: any) =>
    api.put(`/maps/${mapId}/polygons/${polygonId}/`, data),
  delete: (mapId: number, polygonId: number) =>
    api.delete(`/maps/${mapId}/polygons/${polygonId}/`),
};

export default api;
