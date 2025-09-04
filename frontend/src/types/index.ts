// GIS Types
export interface Point {
  x: number;
  y: number;
}

export interface PolygonGeometry {
  type: "Polygon";
  coordinates: number[][][];
}

export interface Feature {
  type: "Feature";
  geometry: PolygonGeometry;
  properties: {
    id?: string;
    name?: string;
    category: string;
    category_color: string;
    area?: number;
    properties?: Record<string, any>;
  };
}

export interface GeoJSON {
  type: "FeatureCollection";
  features: Feature[];
  properties?: {
    map_id: number;
    map_name: string;
    total_area: number;
  };
}

// Category Types
export interface Category {
  id: number;
  name: string;
  color: string;
  description: string;
}

// Map Types
export interface Map {
  id: number;
  name: string;
  description: string;
  user: number;
  user_name: string;
  polygons: Polygon[];
  total_area: number;
  created_at: string;
  updated_at: string;
}

export interface Polygon {
  id: number;
  name: string;
  category: number;
  category_name: string;
  category_color: string;
  geometry: PolygonGeometry;
  properties: Record<string, any>;
  area: number;
  created_at: string;
  updated_at: string;
}

// Legend Types
export interface LegendItem {
  name: string;
  color: string;
  area: number;
  count: number;
}

// Undo/Redo Types
export interface MapState {
  features: Feature[];
  timestamp: number;
}

export interface UndoRedoState {
  past: MapState[];
  present: MapState;
  future: MapState[];
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface MapUpdatePayload {
  polygons: Omit<Polygon, "id" | "created_at" | "updated_at">[];
}

export interface MapUpdateResponse {
  message: string;
  map_id: number;
  polygon_count: number;
}
