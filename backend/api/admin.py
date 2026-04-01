from django.contrib import admin
from .models import Farm, Crop, SensorReading, DiseaseAlert, IrrigationRecommendation

@admin.register(Farm)
class FarmAdmin(admin.ModelAdmin):
    list_display = ["name", "owner", "location", "area_hectares", "soil_type", "is_active"]
    list_filter = ["soil_type", "is_active"]
    search_fields = ["name", "location", "owner__username"]

@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    list_display = ["crop_type", "farm", "variety", "growth_stage", "planting_date"]
    list_filter = ["crop_type", "growth_stage"]

@admin.register(SensorReading)
class SensorReadingAdmin(admin.ModelAdmin):
    list_display = ["farm", "soil_moisture", "air_temperature", "humidity", "recorded_at"]
    list_filter = ["farm"]

@admin.register(DiseaseAlert)
class DiseaseAlertAdmin(admin.ModelAdmin):
    list_display = ["disease_name", "risk_level", "farm", "is_acknowledged", "created_at"]
    list_filter = ["risk_level", "is_acknowledged"]

@admin.register(IrrigationRecommendation)
class IrrigationAdmin(admin.ModelAdmin):
    list_display = ["farm", "urgency", "water_amount_liters", "status", "created_at"]
    list_filter = ["urgency", "status"]
