// Core data types matching Django backend models

export interface Category {
  id: number;
  name: string;
  color: string;
  description: string;
}

export interface Polygon {
  id: number;
  name: string;
  category: number; // Category ID
  category_name: string;
  category_color: string;
  geometry: GeoJSON.Polygon;
  properties: Record<string, any>;
  area: number;
  created_at: string;
  updated_at: string;
}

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

// API Response types
export interface MapListResponse {
  id: number;
  name: string;
  description: string;
  polygon_count: number;
  total_area: number;
  updated_at: string;
}

export interface MapGeoJSONResponse {
  type: "FeatureCollection";
  features: GeoJSON.Feature<
    GeoJSON.Polygon,
    {
      id: number;
      name: string;
      category: string;
      category_color: string;
      area: number;
      properties: Record<string, any>;
    }
  >[];
  properties: {
    map_id: number;
    map_name: string;
    total_area: number;
  };
}

export interface LegendItem {
  name: string;
  color: string;
  area: number;
  count: number;
}

// OpenLayers specific types
export interface MapState {
  currentMap: Map | null;
  polygons: Polygon[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
}

export interface UIState {
  selectedPolygon: Polygon | null;
  selectedCategory: Category | null;
  isDrawing: boolean;
  isEditing: boolean;
  showLegend: boolean;
  showToolbar: boolean;
}

// Undo/Redo types
export interface HistoryState {
  past: MapState[];
  present: MapState;
  future: MapState[];
  maxHistorySize: number;
}

export interface MapAction {
  type:
    | "ADD_POLYGON"
    | "UPDATE_POLYGON"
    | "DELETE_POLYGON"
    | "UPDATE_CATEGORY"
    | "BULK_UPDATE";
  payload: any;
  timestamp: number;
}

// Save operation types
export interface SavePayload {
  map_id: number;
  polygons: {
    id?: number;
    name: string;
    category: number;
    geometry: GeoJSON.Polygon;
    properties: Record<string, any>;
  }[];
}

export interface SaveResponse {
  message: string;
  map_id: number;
  polygon_count: number;
}

// GeoJSON type definitions
export namespace GeoJSON {
  export interface Position {
    0: number;
    1: number;
    2?: number;
  }

  export interface Point {
    type: "Point";
    coordinates: Position;
  }

  export interface LineString {
    type: "LineString";
    coordinates: Position[];
  }

  export interface Polygon {
    type: "Polygon";
    coordinates: Position[][];
  }

  export interface MultiPoint {
    type: "MultiPoint";
    coordinates: Position[];
  }

  export interface MultiLineString {
    type: "MultiLineString";
    coordinates: Position[][];
  }

  export interface MultiPolygon {
    type: "MultiPolygon";
    coordinates: Position[][][];
  }

  export type Geometry =
    | Point
    | LineString
    | Polygon
    | MultiPoint
    | MultiLineString
    | MultiPolygon;

  export interface Feature<T extends Geometry = Geometry> {
    type: "Feature";
    geometry: T;
    properties: Record<string, any>;
    id?: string | number;
  }

  export interface FeatureCollection<T extends Geometry = Geometry> {
    type: "FeatureCollection";
    features: Feature<T>[];
  }
}
