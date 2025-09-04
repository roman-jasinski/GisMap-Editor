import React, { useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
} from "@mui/material";
import { useSelector } from "react-redux";
import { RootState } from "../store";
import { selectCurrentFeatures } from "../store/slices/mapSlice";

interface LegendItem {
  name: string;
  color: string;
  area: number;
  count: number;
}

const MapLegend: React.FC = () => {
  const features = useSelector(selectCurrentFeatures);

  const legendData = useMemo(() => {
    const categoryMap = new Map<string, LegendItem>();

    features.forEach((feature) => {
      const categoryName = feature.properties.category;
      const color = feature.properties.category_color;

      if (!categoryMap.has(categoryName)) {
        categoryMap.set(categoryName, {
          name: categoryName,
          color,
          area: 0,
          count: 0,
        });
      }

      const item = categoryMap.get(categoryName)!;
      item.count += 1;

      // Calculate area from geometry if available
      if (feature.geometry && feature.geometry.coordinates) {
        // Simple area calculation for demonstration
        // In production, use proper geometric calculations
        const coords = feature.geometry.coordinates[0];
        if (coords.length >= 3) {
          // Shoelace formula for polygon area
          let area = 0;
          for (let i = 0; i < coords.length; i++) {
            const j = (i + 1) % coords.length;
            area += coords[i][0] * coords[j][1];
            area -= coords[j][0] * coords[i][1];
          }
          item.area += Math.abs(area) / 2;
        }
      }
    });

    return Array.from(categoryMap.values()).sort((a, b) => b.area - a.area);
  }, [features]);

  const totalArea = useMemo(() => {
    return legendData.reduce((sum, item) => sum + item.area, 0);
  }, [legendData]);

  const formatArea = (area: number): string => {
    if (area < 1000) {
      return `${area.toFixed(1)} m²`;
    } else if (area < 1000000) {
      return `${(area / 1000).toFixed(1)} km²`;
    } else {
      return `${(area / 1000000).toFixed(1)} km²`;
    }
  };

  if (legendData.length === 0) {
    return (
      <Card sx={{ minWidth: 250, maxHeight: 400, overflow: "auto" }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Map Legend
          </Typography>
          <Typography variant="body2" color="text.secondary">
            No polygons found on the map.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ minWidth: 250, maxHeight: 400, overflow: "auto" }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Map Legend
        </Typography>

        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Total Area: {formatArea(totalArea)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Total Polygons: {features.length}
          </Typography>
        </Box>

        <Divider sx={{ mb: 2 }} />

        <List dense>
          {legendData.map((item, index) => (
            <ListItem key={item.name} sx={{ py: 1 }}>
              <ListItemIcon sx={{ minWidth: 40 }}>
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    backgroundColor: item.color,
                    borderRadius: 1,
                    border: "1px solid #ccc",
                  }}
                />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography
                      variant="body2"
                      sx={{ textTransform: "capitalize" }}
                    >
                      {item.name}
                    </Typography>
                    <Chip
                      label={item.count}
                      size="small"
                      variant="outlined"
                      sx={{ height: 20, fontSize: "0.75rem" }}
                    />
                  </Box>
                }
                secondary={
                  <Typography variant="caption" color="text.secondary">
                    Area: {formatArea(item.area)}
                  </Typography>
                }
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
};

export default MapLegend;
