from django.contrib import admin
from django.contrib.gis.admin import OSMGeoAdmin
from .models import Map, Polygon, Category


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'color', 'created_at']
    list_filter = ['created_at']
    search_fields = ['name']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Map)
class MapAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'polygon_count', 'total_area', 'updated_at']
    list_filter = ['created_at', 'updated_at']
    search_fields = ['name', 'user__username']
    readonly_fields = ['created_at', 'updated_at']
    
    def polygon_count(self, obj):
        return obj.polygons.count()
    polygon_count.short_description = 'Polygons'
    
    def total_area(self, obj):
        return f"{obj.total_area:.2f} m²"
    total_area.short_description = 'Total Area'


@admin.register(Polygon)
class PolygonAdmin(OSMGeoAdmin):
    list_display = ['name', 'map', 'category', 'area', 'created_at']
    list_filter = ['category', 'created_at', 'updated_at']
    search_fields = ['name', 'map__name', 'category__name']
    readonly_fields = ['created_at', 'updated_at']
    
    def area(self, obj):
        return f"{obj.area:.2f} m²"
    area.short_description = 'Area'
