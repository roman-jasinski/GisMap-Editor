from rest_framework import serializers
from rest_framework_gis.serializers import GeoFeatureModelSerializer
from .models import Map, Polygon, Category


class CategorySerializer(serializers.ModelSerializer):
    """Serializer for Category model."""
    
    class Meta:
        model = Category
        fields = ['id', 'name', 'color', 'description']


class PolygonSerializer(GeoFeatureModelSerializer):
    """GeoJSON serializer for Polygon model with spatial data."""
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_color = serializers.CharField(source='category.color', read_only=True)
    area = serializers.FloatField(read_only=True)
    
    class Meta:
        model = Polygon
        geo_field = 'geometry'
        fields = [
            'id', 'name', 'category', 'category_name', 'category_color',
            'geometry', 'properties', 'area', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def validate_geometry(self, value):
        """Validate polygon geometry."""
        if value and not value.valid:
            raise serializers.ValidationError("Invalid polygon geometry")
        return value


class MapSerializer(serializers.ModelSerializer):
    """Serializer for Map model with nested polygons."""
    polygons = PolygonSerializer(many=True, read_only=True)
    total_area = serializers.FloatField(read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Map
        fields = [
            'id', 'name', 'description', 'user', 'user_name',
            'polygons', 'total_area', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']


class MapUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating maps with polygon changes."""
    polygons = PolygonSerializer(many=True)
    
    class Meta:
        model = Map
        fields = ['polygons']
    
    def update(self, instance, validated_data):
        """Handle bulk polygon updates."""
        polygons_data = validated_data.get('polygons', [])
        
        # Clear existing polygons
        instance.polygons.all().delete()
        
        # Create new polygons
        for polygon_data in polygons_data:
            Polygon.objects.create(
                map=instance,
                category_id=polygon_data['category'],
                geometry=polygon_data['geometry'],
                name=polygon_data.get('name', ''),
                properties=polygon_data.get('properties', {})
            )
        
        return instance


class MapListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for map listing."""
    polygon_count = serializers.SerializerMethodField()
    total_area = serializers.FloatField(read_only=True)
    
    class Meta:
        model = Map
        fields = ['id', 'name', 'description', 'polygon_count', 'total_area', 'updated_at']
    
    def get_polygon_count(self, obj):
        return obj.polygons.count()
