import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar as MuiToolbar,
  Button,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Typography,
  Snackbar,
  Alert,
} from "@mui/material";
import {
  Undo as UndoIcon,
  Redo as RedoIcon,
  Save as SaveIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store";
import {
  selectCanUndo,
  selectCanRedo,
  selectCurrentFeatures,
} from "../store/slices/mapSlice";
import { undo, redo } from "../store/slices/mapSlice";
import { setSelectedCategory, showNotification } from "../store/slices/uiSlice";
import { mapsApi } from "../services/api";
import { Category } from "../types";

interface ToolbarProps {
  mapId?: number;
}

const Toolbar: React.FC<ToolbarProps> = ({ mapId }) => {
  const dispatch = useDispatch();
  const canUndo = useSelector(selectCanUndo);
  const canRedo = useSelector(selectCanRedo);
  const features = useSelector(selectCurrentFeatures);
  const selectedCategory = useSelector(
    (state: RootState) => state.ui.selectedCategory
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await mapsApi.getById(1); // Assuming we have a default map
        const cats = await mapsApi.getLegend(1);
        setCategories(cats);
      } catch (error) {
        console.error("Failed to load categories:", error);
        // Fallback categories
        setCategories([
          {
            id: 1,
            name: "residential",
            color: "#FF6B6B",
            description: "Residential areas",
          },
          {
            id: 2,
            name: "commercial",
            color: "#4ECDC4",
            description: "Commercial areas",
          },
          {
            id: 3,
            name: "industrial",
            color: "#45B7D1",
            description: "Industrial areas",
          },
          {
            id: 4,
            name: "agricultural",
            color: "#96CEB4",
            description: "Agricultural areas",
          },
          {
            id: 5,
            name: "forest",
            color: "#FFEAA7",
            description: "Forest areas",
          },
          {
            id: 6,
            name: "water",
            color: "#DDA0DD",
            description: "Water bodies",
          },
          {
            id: 7,
            name: "transport",
            color: "#98D8C8",
            description: "Transport infrastructure",
          },
          {
            id: 8,
            name: "recreation",
            color: "#F7DC6F",
            description: "Recreational areas",
          },
          {
            id: 9,
            name: "protected",
            color: "#BB8FCE",
            description: "Protected areas",
          },
          {
            id: 10,
            name: "other",
            color: "#BDC3C7",
            description: "Other areas",
          },
        ]);
      }
    };

    loadCategories();
  }, []);

  const handleUndo = () => {
    dispatch(undo());
  };

  const handleRedo = () => {
    dispatch(redo());
  };

  const handleSave = async () => {
    if (!mapId) {
      dispatch(
        showNotification({
          message: "No map selected for saving",
          type: "error",
        })
      );
      return;
    }

    setLoading(true);
    try {
      const payload = {
        polygons: features.map((feature) => ({
          name: feature.properties.name || "",
          category: feature.properties.category,
          geometry: feature.geometry,
          properties: feature.properties.properties || {},
        })),
      };

      await mapsApi.updatePolygons(mapId, payload);

      dispatch(
        showNotification({
          message: "Map saved successfully",
          type: "success",
        })
      );
    } catch (error) {
      console.error("Failed to save map:", error);
      dispatch(
        showNotification({
          message: "Failed to save map",
          type: "error",
        })
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (event: any) => {
    dispatch(setSelectedCategory(event.target.value));
  };

  return (
    <>
      <AppBar position="static" color="default" elevation={1}>
        <MuiToolbar>
          <Typography variant="h6" sx={{ flexGrow: 0, mr: 3 }}>
            Gismap Editor
          </Typography>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 2, flexGrow: 1 }}
          >
            {/* Undo/Redo */}
            <IconButton
              onClick={handleUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
            >
              <UndoIcon />
            </IconButton>

            <IconButton
              onClick={handleRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
            >
              <RedoIcon />
            </IconButton>

            <Box sx={{ width: 1, height: 24, bgcolor: "divider", mx: 1 }} />

            {/* Category Selection */}
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Category</InputLabel>
              <Select
                value={selectedCategory || ""}
                onChange={handleCategoryChange}
                label="Category"
                size="small"
              >
                <MenuItem value="">
                  <em>Select category</em>
                </MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.name}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box
                        sx={{
                          width: 16,
                          height: 16,
                          backgroundColor: category.color,
                          borderRadius: 1,
                        }}
                      />
                      {category.name}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box sx={{ width: 1, height: 24, bgcolor: "divider", mx: 1 }} />

            {/* Save Button */}
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSave}
              disabled={loading || !mapId}
              title="Save map (Ctrl+S)"
            >
              Save
            </Button>
          </Box>

          {/* Status */}
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            {features.length} polygons
          </Typography>
        </MuiToolbar>
      </AppBar>
    </>
  );
};

export default Toolbar;
