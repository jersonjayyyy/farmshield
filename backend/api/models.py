"""
FarmShield AI - Database Models
Covers: Farms, Crops, Sensor Readings, Disease Alerts, Irrigation Recommendations
"""

from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


class Farm(models.Model):
    """Represents a registered farm owned by a user."""

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="farms",
    )
    name = models.CharField(max_length=200)
    location = models.CharField(
        max_length=300,
        help_text="Barangay, municipality, province",
    )
    area_hectares = models.DecimalField(
        max_digits=8, decimal_places=2, default=1.00,
        validators=[MinValueValidator(0.01)],
    )
    soil_type = models.CharField(
        max_length=50,
        choices=[
            ("clay", "Clay"),
            ("sandy", "Sandy"),
            ("loam", "Loam"),
            ("silt", "Silt"),
            ("peat", "Peat"),
            ("chalky", "Chalky"),
        ],
        default="loam",
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.owner.username})"


class Crop(models.Model):
    """Crop planted in a specific farm."""

    CROP_CHOICES = [
        ("rice", "Rice (Palay)"),
        ("corn", "Corn"),
        ("coconut", "Coconut"),
        ("banana", "Banana"),
        ("sugarcane", "Sugarcane"),
        ("mango", "Mango"),
        ("eggplant", "Eggplant"),
        ("tomato", "Tomato"),
        ("onion", "Onion"),
        ("cabbage", "Cabbage"),
        ("other", "Other"),
    ]

    GROWTH_STAGES = [
        ("seedling", "Seedling"),
        ("vegetative", "Vegetative"),
        ("reproductive", "Reproductive"),
        ("maturity", "Maturity"),
        ("harvested", "Harvested"),
    ]

    farm = models.ForeignKey(Farm, on_delete=models.CASCADE, related_name="crops")
    crop_type = models.CharField(max_length=50, choices=CROP_CHOICES)
    variety = models.CharField(max_length=100, blank=True)
    growth_stage = models.CharField(
        max_length=20, choices=GROWTH_STAGES, default="seedling"
    )
    planting_date = models.DateField()
    expected_harvest_date = models.DateField(null=True, blank=True)
    actual_harvest_date = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-planting_date"]

    def __str__(self):
        return f"{self.get_crop_type_display()} @ {self.farm.name}"


class SensorReading(models.Model):
    """Environmental/sensor data recorded for a farm."""

    farm = models.ForeignKey(
        Farm, on_delete=models.CASCADE, related_name="sensor_readings"
    )
    # Soil sensors
    soil_moisture = models.FloatField(
        help_text="Soil moisture percentage (0-100)",
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    soil_temperature = models.FloatField(
        help_text="Soil temperature in °C",
        validators=[MinValueValidator(-10), MaxValueValidator(60)],
    )
    soil_ph = models.FloatField(
        help_text="Soil pH level (0-14)",
        validators=[MinValueValidator(0), MaxValueValidator(14)],
    )
    # Atmospheric sensors
    air_temperature = models.FloatField(
        help_text="Air temperature in °C",
        validators=[MinValueValidator(-10), MaxValueValidator(60)],
    )
    humidity = models.FloatField(
        help_text="Relative humidity percentage (0-100)",
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    leaf_wetness = models.FloatField(
        help_text="Leaf wetness index (0-100)",
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    # Optional extras
    rainfall_mm = models.FloatField(default=0, help_text="Rainfall in mm")
    wind_speed_kmh = models.FloatField(default=0, help_text="Wind speed in km/h")

    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-recorded_at"]
        indexes = [
            models.Index(fields=["farm", "-recorded_at"]),
        ]

    def __str__(self):
        return f"Reading @ {self.farm.name} ({self.recorded_at:%Y-%m-%d %H:%M})"


class DiseaseAlert(models.Model):
    """Disease risk alerts generated from sensor analysis."""

    RISK_LEVELS = [
        ("low", "Low"),
        ("medium", "Medium"),
        ("high", "High"),
    ]

    farm = models.ForeignKey(
        Farm, on_delete=models.CASCADE, related_name="disease_alerts"
    )
    crop = models.ForeignKey(
        Crop, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="disease_alerts",
    )
    sensor_reading = models.ForeignKey(
        SensorReading, on_delete=models.SET_NULL, null=True, blank=True,
    )
    risk_level = models.CharField(max_length=10, choices=RISK_LEVELS)
    disease_name = models.CharField(max_length=200)
    description = models.TextField()
    recommendation = models.TextField(blank=True)
    is_acknowledged = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"[{self.risk_level.upper()}] {self.disease_name} @ {self.farm.name}"


class IrrigationRecommendation(models.Model):
    """Irrigation suggestions based on sensor data and crop needs."""

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("applied", "Applied"),
        ("skipped", "Skipped"),
    ]

    farm = models.ForeignKey(
        Farm, on_delete=models.CASCADE, related_name="irrigation_recs"
    )
    crop = models.ForeignKey(
        Crop, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="irrigation_recs",
    )
    sensor_reading = models.ForeignKey(
        SensorReading, on_delete=models.SET_NULL, null=True, blank=True,
    )
    water_amount_liters = models.FloatField(
        help_text="Recommended water in liters per hectare"
    )
    recommended_time = models.CharField(
        max_length=100,
        help_text="Suggested irrigation window, e.g. 'Early morning (5-7 AM)'"
    )
    urgency = models.CharField(
        max_length=10,
        choices=[("low", "Low"), ("medium", "Medium"), ("high", "High")],
        default="medium",
    )
    reason = models.TextField()
    status = models.CharField(
        max_length=10, choices=STATUS_CHOICES, default="pending"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Irrigation [{self.urgency}] @ {self.farm.name}"
