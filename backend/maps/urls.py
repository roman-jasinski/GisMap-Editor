from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_nested import routers
from .views import MapViewSet, CategoryViewSet, PolygonViewSet

# Create the main router
router = DefaultRouter()
router.register(r'categories', CategoryViewSet)
router.register(r'maps', MapViewSet, basename='map')

# Create nested router for polygons
maps_router = routers.NestedDefaultRouter(router, r'maps', lookup='map')
maps_router.register(r'polygons', PolygonViewSet, basename='map-polygons')

urlpatterns = [
    path('', include(router.urls)),
    path('', include(maps_router.urls)),
]
