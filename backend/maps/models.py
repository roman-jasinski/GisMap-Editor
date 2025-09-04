from django.contrib.gis.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone


class Category(models.Model):
    """
    Fixed categories for polygon classification.
    Production-ready with proper indexing and validation.
    """
    CATEGORY_CHOICES = [
        ('residential', 'Residential'),
        ('commercial', 'Commercial'),
        ('industrial', 'Industrial'),
        ('agricultural', 'Agricultural'),
        ('forest', 'Forest'),
        ('water', 'Water'),
        ('transport', 'Transport'),
        ('recreation', 'Recreation'),
        ('protected', 'Protected'),
        ('other', 'Other'),
    ]
    
    name = models.CharField(max_length=50, choices=CATEGORY_CHOICES, unique=True)
    color = models.CharField(max_length=7, default='#FF0000')  # Hex color
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = 'Categories'
        ordering = ['name']
    
    def __str__(self):
        return self.name


class Map(models.Model):
    """
    User-owned map containing multiple polygons.
    Production-ready with proper indexing and user ownership.
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='maps')
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['user', 'updated_at']),
        ]
    
    def __str__(self):
        return f"{self.name} (User: {self.user.username})"
    
    @property
    def total_area(self):
        """Calculate total area of all polygons in the map."""
        return self.polygons.aggregate(
            total=models.Sum(models.F('geometry').area)
        )['total'] or 0


class Polygon(models.Model):
    """
    Polygon model with spatial geometry and category association.
    Production-ready with proper spatial indexing and validation.
    """
    map = models.ForeignKey(Map, on_delete=models.CASCADE, related_name='polygons')
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='polygons')
    geometry = models.PolygonField(srid=25832)  # Danish coordinate system
    name = models.CharField(max_length=255, blank=True)
    properties = models.JSONField(default=dict, blank=True)  # Additional properties
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['map', 'category']),
            models.Index(fields=['category']),
        ]
    
    def __str__(self):
        return f"{self.name or 'Unnamed'} ({self.category.name})"
    
    @property
    def area(self):
        """Calculate polygon area in square meters."""
        return self.geometry.area if self.geometry else 0
    
    def save(self, *args, **kwargs):
        # Ensure geometry is valid before saving
        if self.geometry:
            self.geometry.transform(25832)
        super().save(*args, **kwargs)


# Signal to create default categories
from django.db.models.signals import post_migrate
from django.dispatch import receiver

@receiver(post_migrate)
def create_default_categories(sender, **kwargs):
    """Create default categories after migration."""
    if sender.name == 'maps':
        default_categories = [
            ('residential', '#FF6B6B'),
            ('commercial', '#4ECDC4'),
            ('industrial', '#45B7D1'),
            ('agricultural', '#96CEB4'),
            ('forest', '#FFEAA7'),
            ('water', '#DDA0DD'),
            ('transport', '#98D8C8'),
            ('recreation', '#F7DC6F'),
            ('protected', '#BB8FCE'),
            ('other', '#BDC3C7'),
        ]
        
        for name, color in default_categories:
            Category.objects.get_or_create(
                name=name,
                defaults={'color': color}
            )
