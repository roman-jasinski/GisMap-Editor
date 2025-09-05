from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db import transaction
from django.shortcuts import get_object_or_404
from .models import Map, Polygon, Category
from .serializers import (
    MapSerializer, MapListSerializer, MapUpdateSerializer,
    PolygonSerializer, CategorySerializer
)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for Category model - read-only as categories are fixed."""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def colors(self, request):
        """Get category colors for frontend styling."""
        categories = self.get_queryset()
        colors = {cat.name: cat.color for cat in categories}
        return Response(colors)


class MapViewSet(viewsets.ModelViewSet):
    """ViewSet for Map model with full CRUD operations."""
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter maps by current user."""
        return Map.objects.filter(user=self.request.user)
    
    def get_serializer_class(self):
        """Use different serializers for different actions."""
        if self.action == 'list':
            return MapListSerializer
        elif self.action in ['update', 'partial_update']:
            return MapUpdateSerializer
        return MapSerializer
    
    def perform_create(self, serializer):
        """Set the user when creating a map."""
        serializer.save(user=self.request.user)
    
    @action(detail=True, methods=['put'])
    def update_polygons(self, request, pk=None):
        """Update polygons for a specific map."""
        map_instance = self.get_object()
        serializer = MapUpdateSerializer(map_instance, data=request.data)
        
        if serializer.is_valid():
            try:
                with transaction.atomic():
                    serializer.save()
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
    
    @action(detail=True, methods=['get'])
    def geojson(self, request, pk=None):
        """Get map data as GeoJSON for OpenLayers."""
        map_instance = self.get_object()
        polygons = map_instance.polygons.all()
        
        features = []
        for polygon in polygons:
            # Handle both GeoDjango and JSON geometry
            if hasattr(polygon.geometry, 'coords'):
                coordinates = polygon.geometry.coords
            else:
                # Assume it's stored as GeoJSON
                coordinates = polygon.geometry.get('coordinates', [])
            
            feature = {
                'type': 'Feature',
                'geometry': {
                    'type': 'Polygon',
                    'coordinates': coordinates
                },
                'properties': {
                    'id': polygon.id,
                    'name': polygon.name,
                    'category': polygon.category.name,
                    'category_color': polygon.category.color,
                    'area': polygon.area,
                    'properties': polygon.properties
                }
            }
            features.append(feature)
        
        geojson = {
            'type': 'FeatureCollection',
            'features': features,
            'properties': {
                'map_id': map_instance.id,
                'map_name': map_instance.name,
                'total_area': map_instance.total_area
            }
        }
        
        return Response(geojson)
    
    @action(detail=True, methods=['get'])
    def legend(self, request, pk=None):
        """Get legend data with category statistics."""
        map_instance = self.get_object()
        polygons = map_instance.polygons.all()
        
        # Group by category and calculate areas
        legend_data = {}
        for polygon in polygons:
            category_name = polygon.category.name
            if category_name not in legend_data:
                legend_data[category_name] = {
                    'name': polygon.category.name,
                    'color': polygon.category.color,
                    'area': 0,
                    'count': 0
                }
            
            legend_data[category_name]['area'] += polygon.area
            legend_data[category_name]['count'] += 1
        
        return Response(list(legend_data.values()))


class PolygonViewSet(viewsets.ModelViewSet):
    """ViewSet for Polygon model."""
    serializer_class = PolygonSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter polygons by map and user."""
        map_id = self.kwargs.get('map_pk')
        return Polygon.objects.filter(
            map_id=map_id,
            map__user=self.request.user
        )
    
    def perform_create(self, serializer):
        """Set the map when creating a polygon."""
        map_id = self.kwargs.get('map_pk')
        map_instance = get_object_or_404(Map, id=map_id, user=self.request.user)
        serializer.save(map=map_instance)
