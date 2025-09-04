import React, { useEffect, useRef, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store";
import {
  selectCurrentFeatures,
  addPolygon,
  deletePolygon,
  updatePolygon,
} from "../store/slices/mapSlice";
import { setSelectedPolygonId } from "../store/slices/uiSlice";
import { Feature } from "../types";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import OSM from "ol/source/OSM";
import GeoJSON from "ol/format/GeoJSON";
import { Draw, Modify, Select } from "ol/interaction";
import { Fill, Stroke, Style } from "ol/style";
import { Projection } from "ol/proj";
import { register } from "ol/proj/proj4";
import proj4 from "proj4";

// Register Danish coordinate system (EPSG:25832)
proj4.defs(
  "EPSG:25832",
  "+proj=utm +zone=32 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs"
);
register(proj4);

interface GISMapProps {
  mapId?: number;
}

const GISMap: React.FC<GISMapProps> = ({ mapId }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<Map | null>(null);
  const vectorSourceRef = useRef<VectorSource | null>(null);
  const vectorLayerRef = useRef<VectorLayer<VectorSource> | null>(null);
  const drawInteractionRef = useRef<Draw | null>(null);
  const modifyInteractionRef = useRef<Modify | null>(null);
  const selectInteractionRef = useRef<Select | null>(null);

  const dispatch = useDispatch();
  const features = useSelector(selectCurrentFeatures);
  const selectedCategory = useSelector(
    (state: RootState) => state.ui.selectedCategory
  );

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) return;

    const vectorSource = new VectorSource({
      format: new GeoJSON(),
    });

    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: (feature) => {
        const properties = feature.getProperties();
        const color = properties.category_color || "#FF0000";

        return new Style({
          fill: new Fill({
            color: color + "40", // Add transparency
          }),
          stroke: new Stroke({
            color: color,
            width: 2,
          }),
        });
      },
    });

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

    mapInstanceRef.current = map;
    vectorSourceRef.current = vectorSource;
    vectorLayerRef.current = vectorLayer;

    // Add interactions
    const select = new Select({
      style: (feature) => {
        const properties = feature.getProperties();
        const color = properties.category_color || "#FF0000";

        return new Style({
          fill: new Fill({
            color: color + "60",
          }),
          stroke: new Stroke({
            color: color,
            width: 3,
          }),
        });
      },
    });

    const modify = new Modify({
      features: select.getFeatures(),
    });

    map.addInteraction(select);
    map.addInteraction(modify);

    selectInteractionRef.current = select;
    modifyInteractionRef.current = modify;

    // Event listeners
    select.on("select", (event) => {
      const selectedFeature = event.selected[0];
      if (selectedFeature) {
        dispatch(setSelectedPolygonId(selectedFeature.get("id")));
      } else {
        dispatch(setSelectedPolygonId(null));
      }
    });

    modify.on("modifyend", (event) => {
      event.features.forEach((feature) => {
        const geometry = feature.getGeometry();
        if (geometry) {
          const coordinates = geometry.getCoordinates();
          const updatedFeature: Feature = {
            type: "Feature",
            geometry: {
              type: "Polygon",
              coordinates: coordinates,
            },
            properties: {
              id: feature.get("id"),
              name: feature.get("name"),
              category: feature.get("category"),
              category_color: feature.get("category_color"),
              properties: feature.get("properties") || {},
            },
          };

          dispatch(
            updatePolygon({
              id: feature.get("id"),
              feature: updatedFeature,
            })
          );
        }
      });
    });

    return () => {
      map.setTarget(undefined);
    };
  }, [dispatch]);

  // Update vector source when features change
  useEffect(() => {
    if (!vectorSourceRef.current) return;

    vectorSourceRef.current.clear();

    features.forEach((feature) => {
      const olFeature = new GeoJSON().readFeature(feature);
      olFeature.setProperties({
        id: feature.properties.id,
        name: feature.properties.name,
        category: feature.properties.category,
        category_color: feature.properties.category_color,
        properties: feature.properties.properties,
      });
      vectorSourceRef.current!.addFeature(olFeature);
    });
  }, [features]);

  // Handle category selection for drawing
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedCategory) return;

    // Remove existing draw interaction
    if (drawInteractionRef.current) {
      mapInstanceRef.current.removeInteraction(drawInteractionRef.current);
    }

    // Add new draw interaction
    const draw = new Draw({
      source: vectorSourceRef.current!,
      type: "Polygon",
    });

    draw.on("drawend", (event) => {
      const feature = event.feature;
      const geometry = feature.getGeometry();

      if (geometry) {
        const coordinates = geometry.getCoordinates();
        const newFeature: Feature = {
          type: "Feature",
          geometry: {
            type: "Polygon",
            coordinates: coordinates,
          },
          properties: {
            id: `polygon_${Date.now()}`,
            name: `New ${selectedCategory}`,
            category: selectedCategory,
            category_color: "#FF0000", // Will be updated from category data
            properties: {},
          },
        };

        dispatch(addPolygon(newFeature));
      }
    });

    mapInstanceRef.current.addInteraction(draw);
    drawInteractionRef.current = draw;
  }, [selectedCategory, dispatch]);

  // Delete selected polygon
  const deleteSelectedPolygon = useCallback(() => {
    const selectedFeatures = selectInteractionRef.current?.getFeatures();
    if (selectedFeatures && selectedFeatures.getLength() > 0) {
      const feature = selectedFeatures.item(0);
      const id = feature.get("id");
      if (id) {
        dispatch(deletePolygon(id));
        selectInteractionRef.current?.getFeatures().clear();
      }
    }
  }, [dispatch]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Delete" || event.key === "Backspace") {
        deleteSelectedPolygon();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteSelectedPolygon]);

  return (
    <div
      ref={mapRef}
      style={{
        width: "100%",
        height: "100%",
        minHeight: "500px",
      }}
    />
  );
};

export default GISMap;
