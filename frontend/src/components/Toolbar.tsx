import React, { useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../store";
import { undo, redo } from "../store/slices/historySlice";
import { saveMap } from "../store/slices/mapSlice";
import {
  setSelectedCategory,
  setIsDrawing,
  setIsEditing,
} from "../store/slices/uiSlice";
import { Category } from "../types";

interface ToolbarProps {
  className?: string;
}

const Toolbar: React.FC<ToolbarProps> = ({ className = "" }) => {
  const dispatch = useDispatch();
  const { polygons, categories, currentMap, isLoading } = useSelector(
    (state: RootState) => state.map
  );
  const { selectedCategory, isDrawing, isEditing } = useSelector(
    (state: RootState) => state.ui
  );
  const { past, future } = useSelector((state: RootState) => state.history);

  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle"
  );

  // Undo/Redo functionality
  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const handleUndo = useCallback(() => {
    if (canUndo) {
      dispatch(undo());
    }
  }, [dispatch, canUndo]);

  const handleRedo = useCallback(() => {
    if (canRedo) {
      dispatch(redo());
    }
  }, [dispatch, canRedo]);

  // Save functionality
  const handleSave = useCallback(async () => {
    if (!currentMap || polygons.length === 0) {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 3000);
      return;
    }

    setIsSaving(true);
    setSaveStatus("idle");

    try {
      await dispatch(saveMap({ mapId: currentMap.id, polygons })).unwrap();
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch (error) {
      console.error("Save failed:", error);
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } finally {
      setIsSaving(false);
    }
  }, [dispatch, currentMap, polygons]);

  // Category selection
  const handleCategorySelect = useCallback(
    (category: Category) => {
      dispatch(setSelectedCategory(category));
    },
    [dispatch]
  );

  // Mode toggles
  const handleDrawingToggle = useCallback(() => {
    dispatch(setIsDrawing(!isDrawing));
    if (!isDrawing) {
      dispatch(setIsEditing(false));
    }
  }, [dispatch, isDrawing]);

  const handleEditingToggle = useCallback(() => {
    dispatch(setIsEditing(!isEditing));
    if (!isEditing) {
      dispatch(setIsDrawing(false));
    }
  }, [dispatch, isEditing]);

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case "z":
            if (event.shiftKey) {
              event.preventDefault();
              handleRedo();
            } else {
              event.preventDefault();
              handleUndo();
            }
            break;
          case "s":
            event.preventDefault();
            handleSave();
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo, handleSave]);

  return (
    <div className={`toolbar ${className}`}>
      <div className="toolbar-section">
        <h3>Tools</h3>

        {/* Undo/Redo */}
        <div className="toolbar-group">
          <button
            className={`toolbar-btn ${!canUndo ? "disabled" : ""}`}
            onClick={handleUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
          >
            ↶ Undo
          </button>

          <button
            className={`toolbar-btn ${!canRedo ? "disabled" : ""}`}
            onClick={handleRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
          >
            ↷ Redo
          </button>
        </div>

        {/* Drawing/Editing modes */}
        <div className="toolbar-group">
          <button
            className={`toolbar-btn ${isDrawing ? "active" : ""}`}
            onClick={handleDrawingToggle}
            title="Draw new polygons"
          >
            ✏️ Draw
          </button>

          <button
            className={`toolbar-btn ${isEditing ? "active" : ""}`}
            onClick={handleEditingToggle}
            title="Edit existing polygons"
          >
            ✏️ Edit
          </button>
        </div>

        {/* Save */}
        <div className="toolbar-group">
          <button
            className={`toolbar-btn save ${isSaving ? "loading" : ""} ${
              saveStatus === "success" ? "success" : ""
            } ${saveStatus === "error" ? "error" : ""}`}
            onClick={handleSave}
            disabled={isSaving || !currentMap || polygons.length === 0}
            title="Save changes (Ctrl+S)"
          >
            {isSaving ? "⏳ Saving..." : "💾 Save"}
          </button>

          {saveStatus === "success" && (
            <span className="status-message success">✓ Saved successfully</span>
          )}
          {saveStatus === "error" && (
            <span className="status-message error">✗ Save failed</span>
          )}
        </div>
      </div>

      {/* Category Selection */}
      <div className="toolbar-section">
        <h3>Categories</h3>
        <div className="category-selector">
          {categories.map((category) => (
            <button
              key={category.id}
              className={`category-btn ${
                selectedCategory?.id === category.id ? "selected" : ""
              }`}
              onClick={() => handleCategorySelect(category)}
              title={category.description || category.name}
            >
              <div
                className="category-color"
                style={{ backgroundColor: category.color }}
              />
              <span className="category-name">
                {category.name.charAt(0).toUpperCase() + category.name.slice(1)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Map Info */}
      {currentMap && (
        <div className="toolbar-section">
          <h3>Map Info</h3>
          <div className="map-info">
            <div className="info-item">
              <span className="label">Name:</span>
              <span className="value">{currentMap.name}</span>
            </div>
            <div className="info-item">
              <span className="label">Polygons:</span>
              <span className="value">{polygons.length}</span>
            </div>
            <div className="info-item">
              <span className="label">Total Area:</span>
              <span className="value">
                {currentMap.total_area < 1000
                  ? `${currentMap.total_area.toFixed(0)} m²`
                  : `${(currentMap.total_area / 1000).toFixed(1)} km²`}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Status */}
      <div className="toolbar-section">
        <div className="status-info">
          <div className="status-item">
            <span className="label">History:</span>
            <span className="value">
              {past.length} undo, {future.length} redo
            </span>
          </div>
          {isLoading && (
            <div className="status-item loading">
              <span className="value">Loading...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
