"""
FarmShield AI - REST API Serializers
"""

from django.contrib.auth.models import User
from rest_framework import serializers
from .models import (
    Farm, Crop, SensorReading, DiseaseAlert, IrrigationRecommendation,
)


# ── Auth ──────────────────────────────────────────────────

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    first_name = serializers.CharField(required=True)
    last_name = serializers.CharField(required=True)

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name",
            "password", "password_confirm",
        ]

    def validate(self, data):
        if data["password"] != data["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "Passwords do not match."}
            )
        if User.objects.filter(email=data.get("email", "")).exists():
            raise serializers.ValidationError(
                {"email": "A user with this email already exists."}
            )
        return data

    def create(self, validated_data):
        validated_data.pop("password_confirm")
        return User.objects.create_user(**validated_data)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name"]


# ── Farm ──────────────────────────────────────────────────

class FarmSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    crop_count = serializers.SerializerMethodField()

    class Meta:
        model = Farm
        fields = [
            "id", "owner", "name", "location", "area_hectares",
            "soil_type", "is_active", "crop_count",
            "created_at", "updated_at",
        ]
        read_only_fields = ["owner"]

    def get_crop_count(self, obj):
        return obj.crops.count()


# ── Crop ──────────────────────────────────────────────────

class CropSerializer(serializers.ModelSerializer):
    farm_name = serializers.CharField(source="farm.name", read_only=True)
    crop_type_display = serializers.CharField(
        source="get_crop_type_display", read_only=True
    )
    growth_stage_display = serializers.CharField(
        source="get_growth_stage_display", read_only=True
    )

    class Meta:
        model = Crop
        fields = [
            "id", "farm", "farm_name", "crop_type", "crop_type_display",
            "variety", "growth_stage", "growth_stage_display",
            "planting_date", "expected_harvest_date", "actual_harvest_date",
            "notes", "created_at", "updated_at",
        ]


# ── Sensor Readings ──────────────────────────────────────

class SensorReadingSerializer(serializers.ModelSerializer):
    farm_name = serializers.CharField(source="farm.name", read_only=True)

    class Meta:
        model = SensorReading
        fields = [
            "id", "farm", "farm_name",
            "soil_moisture", "soil_temperature", "soil_ph",
            "air_temperature", "humidity", "leaf_wetness",
            "rainfall_mm", "wind_speed_kmh",
            "recorded_at",
        ]


# ── Disease Alerts ───────────────────────────────────────

class DiseaseAlertSerializer(serializers.ModelSerializer):
    farm_name = serializers.CharField(source="farm.name", read_only=True)
    crop_name = serializers.CharField(
        source="crop.get_crop_type_display", read_only=True, default=None
    )

    class Meta:
        model = DiseaseAlert
        fields = [
            "id", "farm", "farm_name", "crop", "crop_name",
            "sensor_reading", "risk_level", "disease_name",
            "description", "recommendation", "is_acknowledged",
            "created_at",
        ]


# ── Irrigation ───────────────────────────────────────────

class IrrigationRecommendationSerializer(serializers.ModelSerializer):
    farm_name = serializers.CharField(source="farm.name", read_only=True)

    class Meta:
        model = IrrigationRecommendation
        fields = [
            "id", "farm", "farm_name", "crop", "sensor_reading",
            "water_amount_liters", "recommended_time", "urgency",
            "reason", "status", "created_at",
        ]


# ── Dashboard Summary ────────────────────────────────────

class DashboardSummarySerializer(serializers.Serializer):
    total_farms = serializers.IntegerField()
    total_crops = serializers.IntegerField()
    active_alerts = serializers.IntegerField()
    pending_irrigations = serializers.IntegerField()
    latest_reading = SensorReadingSerializer(allow_null=True)
    recent_alerts = DiseaseAlertSerializer(many=True)
    recent_irrigations = IrrigationRecommendationSerializer(many=True)
