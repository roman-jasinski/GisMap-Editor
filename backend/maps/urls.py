from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MapViewSet, CategoryViewSet, PolygonViewSet
from .auth_views import register_user, login_user

# Create the main router
router = DefaultRouter()
router.register(r'categories', CategoryViewSet)
router.register(r'maps', MapViewSet, basename='map')
router.register(r'polygons', PolygonViewSet, basename='polygon')

urlpatterns = [
    path('', include(router.urls)),
    # Authentication endpoints
    path('auth/register/', register_user, name='register'),
    path('auth/login/', login_user, name='login'),
]
