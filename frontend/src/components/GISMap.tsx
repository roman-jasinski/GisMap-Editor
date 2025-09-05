import React, { useEffect, useRef, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../store";
import {
  setSelectedPolygon,
  setIsDrawing,
  setIsEditing,
} from "../store/slices/uiSlice";
import {
  addPolygon,
  updatePolygon,
  deletePolygon,
  updatePolygonCategory,
} from "../store/slices/mapSlice";
import { pushState } from "../store/slices/historySlice";
import { Polygon, Category } from "../types";
import Map from "ol/Map";
import View from "ol/View";
import { Tile as TileLayer, Vector as VectorLayer } from "ol/layer";
import { OSM, Vector as VectorSource } from "ol/source";
import { Style, Fill, Stroke } from "ol/style";
import { GeoJSON } from "ol/format";
import { Draw, Modify, Select } from "ol/interaction";
import { Geometry } from "ol/geom";
import { Feature } from "ol";
import { Coordinate } from "ol/coordinate";
import { v4 as uuidv4 } from "uuid";

interface GISMapProps {
  mapId?: number;
  className?: string;
}

const GISMap: React.FC<GISMapProps> = ({ mapId, className = "" }) => {
  const dispatch = useDispatch();
  const mapRef = useRef<HTMLDivElement>(null);
  const olMapRef = useRef<Map | null>(null);
  const vectorSourceRef = useRef<VectorSource | null>(null);
  const drawRef = useRef<Draw | null>(null);
  const modifyRef = useRef<Modify | null>(null);
  const selectRef = useRef<Select | null>(null);

  const { polygons, categories, isLoading } = useSelector(
    (state: RootState) => state.map
  );
  const { selectedPolygon, selectedCategory, isDrawing, isEditing } =
    useSelector((state: RootState) => state.ui);

  const [isMapReady, setIsMapReady] = useState(false);

  // Initialize OpenLayers map
  useEffect(() => {
    if (!mapRef.current || olMapRef.current) return;

    // Create vector source for polygons
    const vectorSource = new VectorSource();
    vectorSourceRef.current = vectorSource;

    // Create vector layer
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: (feature) => {
        const category = feature.get("category");
        const categoryData = categories.find((c) => c.name === category);
        const color = categoryData?.color || "#FF0000";

        return new Style({
          fill: new Fill({
            color: `${color}40`, // 40% opacity
          }),
          stroke: new Stroke({
            color: color,
            width: 2,
          }),
        });
      },
    });

    // Create map
    const map = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
        vectorLayer,
      ],
      view: new View({
        center: [0, 0],
        zoom: 2,
        projection: "EPSG:3857",
      }),
    });

    olMapRef.current = map;
    setIsMapReady(true);

    // Cleanup
    return () => {
      map.setTarget(undefined);
    };
  }, []);

  // Load polygons into map
  useEffect(() => {
    if (!isMapReady || !vectorSourceRef.current) return;

    const vectorSource = vectorSourceRef.current;
    vectorSource.clear();

    const geoJSON = new GeoJSON();
    const features = polygons.map((polygon) => {
      const feature = geoJSON.readFeature(polygon.geometry);
      feature.setId(polygon.id);
      feature.set("polygonData", polygon);
      feature.set("category", polygon.category_name);
      return feature;
    });

    vectorSource.addFeatures(features);
  }, [polygons, categories, isMapReady]);

  // Setup interactions
  useEffect(() => {
    if (!isMapReady || !olMapRef.current) return;

    const map = olMapRef.current;
    const vectorSource = vectorSourceRef.current!;

    // Remove existing interactions
    if (drawRef.current) map.removeInteraction(drawRef.current);
    if (modifyRef.current) map.removeInteraction(modifyRef.current);
    if (selectRef.current) map.removeInteraction(selectRef.current);

    // Select interaction
    const select = new Select({
      style: (feature) => {
        const category = feature.get("category");
        const categoryData = categories.find((c) => c.name === category);
        const color = categoryData?.color || "#FF0000";

        return new Style({
          fill: new Fill({
            color: `${color}60`, // 60% opacity for selected
          }),
          stroke: new Stroke({
            color: color,
            width: 3,
          }),
        });
      },
    });

    select.on("select", (event) => {
      const selectedFeatures = event.selected;
      if (selectedFeatures.length > 0) {
        const feature = selectedFeatures[0];
        const polygonData = feature.get("polygonData") as Polygon;
        dispatch(setSelectedPolygon(polygonData));
      } else {
        dispatch(setSelectedPolygon(null));
      }
    });

    selectRef.current = select;
    map.addInteraction(select);

    // Modify interaction
    const modify = new Modify({
      source: vectorSource,
    });

    modify.on("modifyend", (event) => {
      const features = event.features.getArray();
      features.forEach((feature) => {
        const polygonData = feature.get("polygonData") as Polygon;
        const geometry = feature.getGeometry() as Geometry;
        const geoJSON = new GeoJSON();
        const geometryData = geoJSON.writeGeometry(geometry);

        dispatch(
          updatePolygon({
            id: polygonData.id,
            updates: { geometry: geometryData },
          })
        );
      });

      // Push state to history
      dispatch(
        pushState({
          currentMap: null,
          polygons,
          categories,
          isLoading: false,
          error: null,
        })
      );
    });

    modifyRef.current = modify;
    map.addInteraction(modify);

    // Draw interaction (when drawing mode is active)
    if (isDrawing) {
      const draw = new Draw({
        source: vectorSource,
        type: "Polygon",
      });

      draw.on("drawend", (event) => {
        const feature = event.feature;
        const geometry = feature.getGeometry() as Geometry;
        const geoJSON = new GeoJSON();
        const geometryData = geoJSON.writeGeometry(geometry);

        const newPolygon: Polygon = {
          id: Date.now(), // Temporary ID
          name: `Polygon ${polygons.length + 1}`,
          category: selectedCategory?.id || 1,
          category_name: selectedCategory?.name || "other",
          category_color: selectedCategory?.color || "#FF0000",
          geometry: geometryData,
          properties: {},
          area: 0, // Will be calculated
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        feature.set("polygonData", newPolygon);
        feature.set("category", newPolygon.category_name);

        dispatch(addPolygon(newPolygon));
        dispatch(setIsDrawing(false));

        // Push state to history
        dispatch(
          pushState({
            currentMap: null,
            polygons: [...polygons, newPolygon],
            categories,
            isLoading: false,
            error: null,
          })
        );
      });

      drawRef.current = draw;
      map.addInteraction(draw);
    }

    return () => {
      if (drawRef.current) map.removeInteraction(drawRef.current);
    };
  }, [isMapReady, isDrawing, selectedCategory, polygons, categories, dispatch]);

  // Handle polygon deletion
  const handleDeletePolygon = useCallback(
    (polygonId: number) => {
      dispatch(deletePolygon(polygonId));
      dispatch(setSelectedPolygon(null));

      // Push state to history
      dispatch(
        pushState({
          currentMap: null,
          polygons: polygons.filter((p) => p.id !== polygonId),
          categories,
          isLoading: false,
          error: null,
        })
      );
    },
    [dispatch, polygons, categories]
  );

  // Handle category change
  const handleCategoryChange = useCallback(
    (polygonId: number, category: Category) => {
      dispatch(
        updatePolygonCategory({
          id: polygonId,
          categoryId: category.id,
          categoryName: category.name,
          categoryColor: category.color,
        })
      );

      // Push state to history
      dispatch(
        pushState({
          currentMap: null,
          polygons: polygons.map((p) =>
            p.id === polygonId
              ? {
                  ...p,
                  category: category.id,
                  category_name: category.name,
                  category_color: category.color,
                }
              : p
          ),
          categories,
          isLoading: false,
          error: null,
        })
      );
    },
    [dispatch, polygons, categories]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Delete" && selectedPolygon) {
        handleDeletePolygon(selectedPolygon.id);
      }
      if (event.key === "Escape") {
        dispatch(setIsDrawing(false));
        dispatch(setIsEditing(false));
        dispatch(setSelectedPolygon(null));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPolygon, handleDeletePolygon, dispatch]);

  if (isLoading) {
    return (
      <div className={`gis-map-loading ${className}`}>
        <div className="loading-spinner">Loading map...</div>
      </div>
    );
  }

  return (
    <div className={`gis-map-container ${className}`}>
      <div ref={mapRef} className="gis-map" />

      {/* Map controls overlay */}
      <div className="map-controls">
        <button
          className={`control-btn ${isDrawing ? "active" : ""}`}
          onClick={() => dispatch(setIsDrawing(!isDrawing))}
          title="Draw new polygon"
        >
          ✏️ Draw
        </button>

        <button
          className={`control-btn ${isEditing ? "active" : ""}`}
          onClick={() => dispatch(setIsEditing(!isEditing))}
          title="Edit polygons"
        >
          ✏️ Edit
        </button>

        {selectedPolygon && (
          <button
            className="control-btn delete"
            onClick={() => handleDeletePolygon(selectedPolygon.id)}
            title="Delete selected polygon"
          >
            🗑️ Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default GISMap;
