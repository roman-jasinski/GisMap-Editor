import React, { useEffect, useState } from "react";
import { Box, Container, Grid, Paper } from "@mui/material";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "./store";
import { setMapData } from "./store/slices/mapSlice";
import { showNotification } from "./store/slices/uiSlice";
import Toolbar from "./components/Toolbar";
import GISMap from "./components/GISMap";
import MapLegend from "./components/MapLegend";
import { mapsApi } from "./services/api";
import { Feature } from "./types";

const App: React.FC = () => {
  const dispatch = useDispatch();
  const [mapId, setMapId] = useState<number>(1); // Default map ID
  const [loading, setLoading] = useState(true);

  // Load initial map data
  useEffect(() => {
    const loadMapData = async () => {
      try {
        setLoading(true);

        // Load GeoJSON data for the map
        const geojson = await mapsApi.getGeoJSON(mapId);
        const features: Feature[] = geojson.features;

        dispatch(setMapData(features));

        dispatch(
          showNotification({
            message: `Loaded map: ${
              geojson.properties?.map_name || "Untitled"
            }`,
            type: "info",
          })
        );
      } catch (error) {
        console.error("Failed to load map data:", error);

        // Load sample data for demonstration
        const sampleFeatures: Feature[] = [
          {
            type: "Feature",
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [0, 0],
                  [0, 1],
                  [1, 1],
                  [1, 0],
                  [0, 0],
                ],
              ],
            },
            properties: {
              id: "sample_1",
              name: "Sample Residential Area",
              category: "residential",
              category_color: "#FF6B6B",
              properties: {},
            },
          },
          {
            type: "Feature",
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [2, 2],
                  [2, 3],
                  [3, 3],
                  [3, 2],
                  [2, 2],
                ],
              ],
            },
            properties: {
              id: "sample_2",
              name: "Sample Commercial Area",
              category: "commercial",
              category_color: "#4ECDC4",
              properties: {},
            },
          },
        ];

        dispatch(setMapData(sampleFeatures));

        dispatch(
          showNotification({
            message: "Loaded sample data for demonstration",
            type: "info",
          })
        );
      } finally {
        setLoading(false);
      }
    };

    loadMapData();
  }, [mapId, dispatch]);

  return (
    <Box sx={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <Toolbar mapId={mapId} />

      <Box sx={{ flex: 1, display: "flex", overflow: "hidden" }}>
        <Grid container spacing={2} sx={{ height: "100%", p: 2 }}>
          {/* Main Map Area */}
          <Grid item xs={12} md={9} sx={{ height: "100%" }}>
            <Paper
              elevation={2}
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <Box sx={{ flex: 1, position: "relative" }}>
                <GISMap mapId={mapId} />
              </Box>
            </Paper>
          </Grid>

          {/* Sidebar with Legend */}
          <Grid item xs={12} md={3} sx={{ height: "100%" }}>
            <Paper
              elevation={2}
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <Box sx={{ p: 2, flex: 1, overflow: "auto" }}>
                <MapLegend />
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default App;
