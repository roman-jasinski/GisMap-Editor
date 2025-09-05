import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../store";
import { LegendItem } from "../types";

interface MapLegendProps {
  className?: string;
}

const MapLegend: React.FC<MapLegendProps> = ({ className = "" }) => {
  const { polygons, categories } = useSelector((state: RootState) => state.map);
  const { showLegend } = useSelector((state: RootState) => state.ui);

  // Calculate legend data from polygons
  const legendData = useMemo(() => {
    const categoryMap = new Map<string, LegendItem>();

    // Initialize with all categories
    categories.forEach((category) => {
      categoryMap.set(category.name, {
        name: category.name,
        color: category.color,
        area: 0,
        count: 0,
      });
    });

    // Calculate areas and counts from polygons
    polygons.forEach((polygon) => {
      const categoryName = polygon.category_name;
      const existing = categoryMap.get(categoryName);

      if (existing) {
        existing.area += polygon.area;
        existing.count += 1;
      } else {
        // Handle unknown categories
        categoryMap.set(categoryName, {
          name: categoryName,
          color: polygon.category_color,
          area: polygon.area,
          count: 1,
        });
      }
    });

    // Filter out categories with no polygons and sort by area
    return Array.from(categoryMap.values())
      .filter((item) => item.count > 0)
      .sort((a, b) => b.area - a.area);
  }, [polygons, categories]);

  // Format area for display
  const formatArea = (area: number): string => {
    if (area < 1000) {
      return `${area.toFixed(0)} m²`;
    } else if (area < 1000000) {
      return `${(area / 1000).toFixed(1)} km²`;
    } else {
      return `${(area / 1000000).toFixed(2)} km²`;
    }
  };

  // Format category name for display
  const formatCategoryName = (name: string): string => {
    return name.charAt(0).toUpperCase() + name.slice(1).replace(/_/g, " ");
  };

  if (!showLegend || legendData.length === 0) {
    return null;
  }

  return (
    <div className={`map-legend ${className}`}>
      <div className="legend-header">
        <h3>Map Legend</h3>
        <div className="legend-stats">
          <span className="total-polygons">
            {polygons.length} polygon{polygons.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      <div className="legend-items">
        {legendData.map((item) => (
          <div key={item.name} className="legend-item">
            <div className="legend-color-sample">
              <div
                className="color-square"
                style={{ backgroundColor: item.color }}
                title={`${formatCategoryName(item.name)} - ${formatArea(
                  item.area
                )}`}
              />
            </div>

            <div className="legend-info">
              <div className="category-name">
                {formatCategoryName(item.name)}
              </div>
              <div className="category-stats">
                <span className="area">{formatArea(item.area)}</span>
                <span className="count">
                  ({item.count} polygon{item.count !== 1 ? "s" : ""})
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {legendData.length === 0 && (
        <div className="legend-empty">
          <p>No polygons to display</p>
        </div>
      )}
    </div>
  );
};

export default MapLegend;
