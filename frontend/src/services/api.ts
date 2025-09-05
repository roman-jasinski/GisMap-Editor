import axios, { AxiosResponse } from "axios";
import {
  Map,
  MapListResponse,
  MapGeoJSONResponse,
  Category,
  LegendItem,
  SavePayload,
  SaveResponse,
} from "../types";
import { authService } from "./auth";

// Configure axios defaults
const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const authHeader = authService.getAuthHeader();
  if (authHeader) {
    config.headers.Authorization = authHeader;
  }
  return config;
});

// Handle response errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh the token
        const newToken = await authService.refreshToken();
        if (newToken) {
          // Retry the original request with the new token
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        authService.logout();
        return Promise.reject(refreshError);
      }
    }

    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export class ApiService {
  // Maps endpoints
  async getMaps(): Promise<MapListResponse[]> {
    const response: AxiosResponse<MapListResponse[]> = await api.get("/maps/");
    return response.data;
  }

  async getMapById(mapId: number): Promise<Map> {
    const response: AxiosResponse<Map> = await api.get(`/maps/${mapId}/`);
    return response.data;
  }

  async getMapGeoJSON(mapId: number): Promise<MapGeoJSONResponse> {
    const response: AxiosResponse<MapGeoJSONResponse> = await api.get(
      `/maps/${mapId}/geojson/`
    );
    return response.data;
  }

  async createMap(mapData: {
    name: string;
    description?: string;
  }): Promise<Map> {
    const response: AxiosResponse<Map> = await api.post("/maps/", mapData);
    return response.data;
  }

  async updateMap(mapId: number, mapData: Partial<Map>): Promise<Map> {
    const response: AxiosResponse<Map> = await api.patch(
      `/maps/${mapId}/`,
      mapData
    );
    return response.data;
  }

  async deleteMap(mapId: number): Promise<void> {
    await api.delete(`/maps/${mapId}/`);
  }

  // Categories endpoints
  async getCategories(): Promise<Category[]> {
    const response: AxiosResponse<Category[]> = await api.get("/categories/");
    return response.data;
  }

  async getCategoryColors(): Promise<Record<string, string>> {
    const response: AxiosResponse<Record<string, string>> = await api.get(
      "/categories/colors/"
    );
    return response.data;
  }

  // Save operations
  async saveMap(mapId: number, polygons: any[]): Promise<SaveResponse> {
    const payload: SavePayload = {
      map_id: mapId,
      polygons: polygons.map((polygon) => ({
        id: polygon.id,
        name: polygon.name || "",
        category: polygon.category,
        geometry: polygon.geometry,
        properties: polygon.properties || {},
      })),
    };

    const response: AxiosResponse<SaveResponse> = await api.put(
      `/maps/${mapId}/update_polygons/`,
      payload
    );
    return response.data;
  }

  // Legend data
  async getMapLegend(mapId: number): Promise<LegendItem[]> {
    const response: AxiosResponse<LegendItem[]> = await api.get(
      `/maps/${mapId}/legend/`
    );
    return response.data;
  }

  // Polygon operations
  async createPolygon(mapId: number, polygonData: any): Promise<any> {
    const response = await api.post(`/maps/${mapId}/polygons/`, polygonData);
    return response.data;
  }

  async updatePolygon(
    mapId: number,
    polygonId: number,
    polygonData: any
  ): Promise<any> {
    const response = await api.patch(
      `/maps/${mapId}/polygons/${polygonId}/`,
      polygonData
    );
    return response.data;
  }

  async deletePolygon(mapId: number, polygonId: number): Promise<void> {
    await api.delete(`/maps/${mapId}/polygons/${polygonId}/`);
  }
}

// Export singleton instance
export const apiService = new ApiService();
