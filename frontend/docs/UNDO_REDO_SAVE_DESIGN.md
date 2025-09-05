# Undo/Redo and Save Functionality Design

This document describes the design and implementation of the undo/redo functionality and save operations for the Gismap GIS Editor frontend.

## 🔄 Undo/Redo Functionality

### Design Overview

The undo/redo system is implemented using a state snapshot approach that captures the complete map state at each significant operation. This provides a robust and reliable way to navigate through the editing history.

### State Representation

#### History State Structure

```typescript
interface HistoryState {
  past: MapState[]; // Previous states (for undo)
  present: MapState; // Current state
  future: MapState[]; // Future states (for redo)
  maxHistorySize: number; // Maximum number of states to keep
}
```

#### Map State Snapshot

```typescript
interface MapState {
  currentMap: Map | null; // Current map metadata
  polygons: Polygon[]; // Array of all polygons
  categories: Category[]; // Available categories
  isLoading: boolean; // Loading state
  error: string | null; // Error state
}
```

### How States are Stored

1. **Automatic Tracking**: A Redux middleware automatically captures state snapshots when specific actions are dispatched:

   - `map/addPolygon`
   - `map/updatePolygon`
   - `map/deletePolygon`
   - `map/updatePolygonCategory`
   - `map/setPolygons`

2. **Deep Copying**: Each state snapshot is a deep copy of the current map state, ensuring that:

   - Polygon arrays are cloned
   - Category arrays are cloned
   - No reference sharing between states

3. **Memory Management**: The system maintains a maximum history size (default: 50 states) and automatically removes old states when the limit is exceeded.

### How Undo/Redo Works

#### Undo Operation

```typescript
const handleUndo = () => {
  if (past.length > 0) {
    // Move current state to future
    future.unshift(present);

    // Get previous state from past
    const previousState = past.pop()!;
    present = previousState;
  }
};
```

#### Redo Operation

```typescript
const handleRedo = () => {
  if (future.length > 0) {
    // Move current state to past
    past.push(present);

    // Get next state from future
    const nextState = future.shift()!;
    present = nextState;
  }
};
```

### Implementation Details

#### Redux Middleware

```typescript
export const historyMiddleware: Middleware<{}, RootState> =
  (store) => (next) => (action) => {
    const result = next(action);

    // Check if this action should be tracked
    if (HISTORY_ACTIONS.includes(action.type)) {
      const state = store.getState();

      // Create snapshot of current map state
      const mapStateSnapshot = {
        currentMap: state.map.currentMap,
        polygons: [...state.map.polygons], // Deep copy
        categories: [...state.map.categories], // Deep copy
        isLoading: state.map.isLoading,
        error: state.map.error,
      };

      // Push to history
      store.dispatch(pushState(mapStateSnapshot));
    }

    return result;
  };
```

#### Keyboard Shortcuts

- **Undo**: `Ctrl+Z` (Windows/Linux) or `Cmd+Z` (Mac)
- **Redo**: `Ctrl+Shift+Z` (Windows/Linux) or `Cmd+Shift+Z` (Mac)

#### UI Integration

- Undo/Redo buttons in the toolbar
- Visual feedback for available operations
- Disabled state when no history available

## 💾 Save Functionality

### Design Overview

The save functionality implements a bulk update approach that sends all current polygon data to the backend in a single request. This ensures data consistency and reduces the number of API calls.

### Payload Structure

#### Save Payload

```typescript
interface SavePayload {
  map_id: number;
  polygons: {
    id?: number; // Optional for new polygons
    name: string; // Polygon name
    category: number; // Category ID
    geometry: GeoJSON.Polygon; // Polygon geometry
    properties: Record<string, any>; // Additional properties
  }[];
}
```

#### Example Payload

```json
{
  "map_id": 123,
  "polygons": [
    {
      "id": 1,
      "name": "Residential Area A",
      "category": 1,
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
            [0, 0]
          ]
        ]
      },
      "properties": {
        "area_calculated": true,
        "last_modified": "2024-01-15T10:30:00Z"
      }
    },
    {
      "name": "New Commercial Zone",
      "category": 2,
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [2, 2],
            [3, 2],
            [3, 3],
            [2, 3],
            [2, 2]
          ]
        ]
      },
      "properties": {}
    }
  ]
}
```

### Backend Processing

#### Django View Implementation

```python
@action(detail=True, methods=['put'])
def update_polygons(self, request, pk=None):
    """Update polygons for a specific map."""
    map_instance = self.get_object()
    serializer = MapUpdateSerializer(map_instance, data=request.data)

    if serializer.is_valid():
        try:
            with transaction.atomic():
                # Clear existing polygons
                map_instance.polygons.all().delete()

                # Create new polygons
                for polygon_data in polygons_data:
                    Polygon.objects.create(
                        map=instance,
                        category_id=polygon_data['category'],
                        geometry=polygon_data['geometry'],
                        name=polygon_data.get('name', ''),
                        properties=polygon_data.get('properties', {})
                    )

                return Response({
                    'message': 'Map updated successfully',
                    'map_id': map_instance.id,
                    'polygon_count': map_instance.polygons.count()
                })
        except Exception as e:
            return Response({
                'error': 'Failed to update map',
                'details': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
```

### Success Response

#### Response Structure

```typescript
interface SaveResponse {
  message: string; // Success message
  map_id: number; // Updated map ID
  polygon_count: number; // Number of polygons saved
}
```

#### Example Response

```json
{
  "message": "Map updated successfully",
  "map_id": 123,
  "polygon_count": 15
}
```

### Error Handling

#### Error Response Structure

```typescript
interface ErrorResponse {
  error: string; // Error message
  details?: string; // Additional error details
  field_errors?: {
    // Field-specific validation errors
    [field: string]: string[];
  };
}
```

#### Example Error Response

```json
{
  "error": "Validation failed",
  "field_errors": {
    "polygons.0.geometry": ["Invalid polygon coordinates"],
    "polygons.1.category": ["Invalid category ID"]
  }
}
```

### Frontend Implementation

#### Save Operation

```typescript
const handleSave = async () => {
  if (!currentMap || polygons.length === 0) {
    setSaveStatus("error");
    return;
  }

  setIsSaving(true);
  setSaveStatus("idle");

  try {
    await dispatch(saveMap({ mapId: currentMap.id, polygons })).unwrap();
    setSaveStatus("success");
  } catch (error) {
    console.error("Save failed:", error);
    setSaveStatus("error");
  } finally {
    setIsSaving(false);
  }
};
```

#### API Service

```typescript
async saveMap(mapId: number, polygons: any[]): Promise<SaveResponse> {
  const payload: SavePayload = {
    map_id: mapId,
    polygons: polygons.map(polygon => ({
      id: polygon.id,
      name: polygon.name || '',
      category: polygon.category,
      geometry: polygon.geometry,
      properties: polygon.properties || {},
    })),
  };

  const response = await api.put(`/maps/${mapId}/update_polygons/`, payload);
  return response.data;
}
```

## 🔄 Data Flow

### Complete Save Flow

1. **User Action**: User clicks save button or presses `Ctrl+S`
2. **Validation**: Check if map and polygons exist
3. **Payload Creation**: Transform Redux state to API payload format
4. **API Request**: Send PUT request to Django backend
5. **Backend Processing**:
   - Validate payload
   - Clear existing polygons
   - Create new polygons
   - Return success response
6. **Frontend Response**: Update UI with success/error status
7. **State Update**: Clear any pending changes flags

### Undo/Redo Flow

1. **User Action**: User performs edit operation (draw, modify, delete)
2. **State Update**: Redux action updates map state
3. **History Capture**: Middleware captures state snapshot
4. **History Storage**: Snapshot added to history stack
5. **UI Update**: Map and legend reflect changes
6. **Undo/Redo Available**: Buttons become enabled/disabled

## 🎯 Key Design Decisions

### Why State Snapshots?

- **Simplicity**: Easy to understand and implement
- **Reliability**: Complete state capture ensures consistency
- **Performance**: Fast undo/redo operations
- **Memory**: Controlled memory usage with size limits

### Why Bulk Save?

- **Consistency**: All changes saved atomically
- **Performance**: Single API call instead of multiple
- **Simplicity**: Easier error handling and rollback
- **Network**: Reduced network overhead

### Why Redux Middleware?

- **Automatic**: No need to remember to track actions
- **Centralized**: Single place for history logic
- **Consistent**: Same tracking for all operations
- **Maintainable**: Easy to add/remove tracked actions

## 🚀 Future Enhancements

### Potential Improvements

1. **Selective Undo**: Undo specific operations instead of all
2. **Branching History**: Multiple history branches
3. **Compression**: Compress history snapshots for memory efficiency
4. **Persistence**: Save history to localStorage
5. **Collaborative**: Real-time collaboration with conflict resolution

### Performance Optimizations

1. **Lazy Loading**: Load history states on demand
2. **Delta Compression**: Store only changes between states
3. **Background Processing**: Process history in web workers
4. **Memory Pooling**: Reuse state objects to reduce GC pressure

---

This design provides a robust foundation for undo/redo and save functionality that can scale with the application's needs while maintaining simplicity and reliability.
