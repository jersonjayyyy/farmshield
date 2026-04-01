"""
FarmShield AI - API Views
All REST endpoints for authentication, farms, crops, sensors, alerts, and irrigation.
"""

from django.contrib.auth.models import User
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    Farm,
    Crop,
    SensorReading,
    DiseaseAlert,
    IrrigationRecommendation,
)
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    FarmSerializer,
    CropSerializer,
    SensorReadingSerializer,
    DiseaseAlertSerializer,
    IrrigationRecommendationSerializer,
    DashboardSummarySerializer,
)
from .analysis import analyze_disease_risk, generate_irrigation_recommendation


# ═══════════════════════════════════════════════════════════
#  AUTH ENDPOINTS
# ═══════════════════════════════════════════════════════════

@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    """POST /api/auth/register/ — Create a new user account."""
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()

    refresh = RefreshToken.for_user(user)

    return Response(
        {
            "user": UserSerializer(user).data,
            "tokens": {
                "refresh": str(refresh),
                "access": str(refresh.access_token),
            },
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def profile(request):
    """GET /api/auth/profile/ — Get current user profile."""
    return Response(UserSerializer(request.user).data)


# ═══════════════════════════════════════════════════════════
#  FARM ENDPOINTS
# ═══════════════════════════════════════════════════════════

class FarmViewSet(viewsets.ModelViewSet):
    """CRUD for farms. Users only see their own farms."""
    serializer_class = FarmSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Farm.objects.filter(owner=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


# ═══════════════════════════════════════════════════════════
#  CROP ENDPOINTS
# ═══════════════════════════════════════════════════════════

class CropViewSet(viewsets.ModelViewSet):
    """CRUD for crops. Filtered to user's farms."""
    serializer_class = CropSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Crop.objects.filter(farm__owner=self.request.user)
        farm_id = self.request.query_params.get("farm")
        if farm_id:
            qs = qs.filter(farm_id=farm_id)
        return qs.order_by("-id")


# ═══════════════════════════════════════════════════════════
#  SENSOR READINGS
# ═══════════════════════════════════════════════════════════

class SensorReadingViewSet(viewsets.ModelViewSet):
    """
    CRUD for sensor/environmental readings.
    POST automatically triggers disease analysis and irrigation recommendations.
    """
    serializer_class = SensorReadingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = SensorReading.objects.filter(farm__owner=self.request.user)
        farm_id = self.request.query_params.get("farm")
        if farm_id:
            qs = qs.filter(farm_id=farm_id)
        return qs.order_by("-recorded_at", "-id")

    def perform_create(self, serializer):
        reading = serializer.save()
        self._run_analysis(reading)

    def _run_analysis(self, reading):
        """Auto-generate alerts and irrigation recs from new reading."""
        farm = reading.farm
        active_crop = farm.crops.exclude(growth_stage="harvested").first()

        risks = analyze_disease_risk(reading, active_crop)
        for risk in risks:
            if risk.get("risk_level") != "low":
                DiseaseAlert.objects.create(
                    farm=farm,
                    crop=active_crop,
                    sensor_reading=reading,
                    **risk,
                )

        rec = generate_irrigation_recommendation(reading, active_crop)
        if rec.get("water_amount_liters", 0) > 0:
            IrrigationRecommendation.objects.create(
                farm=farm,
                crop=active_crop,
                sensor_reading=reading,
                **rec,
            )


# ═══════════════════════════════════════════════════════════
#  DISEASE ALERTS
# ═══════════════════════════════════════════════════════════

class DiseaseAlertViewSet(viewsets.ModelViewSet):
    """List/manage disease alerts."""
    serializer_class = DiseaseAlertSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "patch", "delete", "head", "options", "post"]

    def get_queryset(self):
        qs = DiseaseAlert.objects.filter(farm__owner=self.request.user)
        farm_id = self.request.query_params.get("farm")
        if farm_id:
            qs = qs.filter(farm_id=farm_id)
        risk = self.request.query_params.get("risk_level")
        if risk:
            qs = qs.filter(risk_level=risk)
        return qs.order_by("-created_at", "-id")

    @action(detail=True, methods=["post"])
    def acknowledge(self, request, pk=None):
        alert = self.get_object()
        alert.is_acknowledged = True
        alert.save()
        return Response(DiseaseAlertSerializer(alert).data)


# ═══════════════════════════════════════════════════════════
#  IRRIGATION RECOMMENDATIONS
# ═══════════════════════════════════════════════════════════

class IrrigationViewSet(viewsets.ModelViewSet):
    """List/manage irrigation recommendations."""
    serializer_class = IrrigationRecommendationSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "patch", "delete", "head", "options", "post"]

    def get_queryset(self):
        qs = IrrigationRecommendation.objects.filter(
            farm__owner=self.request.user
        )
        farm_id = self.request.query_params.get("farm")
        if farm_id:
            qs = qs.filter(farm_id=farm_id)
        return qs.order_by("-created_at", "-id")

    @action(detail=True, methods=["post"])
    def mark_applied(self, request, pk=None):
        rec = self.get_object()
        rec.status = "applied"
        rec.save()
        return Response(IrrigationRecommendationSerializer(rec).data)

    @action(detail=True, methods=["post"])
    def mark_skipped(self, request, pk=None):
        rec = self.get_object()
        rec.status = "skipped"
        rec.save()
        return Response(IrrigationRecommendationSerializer(rec).data)


# ═══════════════════════════════════════════════════════════
#  DASHBOARD SUMMARY
# ═══════════════════════════════════════════════════════════

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard_summary(request):
    """GET /api/dashboard/ — Aggregated overview for the dashboard."""
    user = request.user
    farms = Farm.objects.filter(owner=user)
    farm_ids = farms.values_list("id", flat=True)

    total_farms = farms.count()
    total_crops = Crop.objects.filter(farm_id__in=farm_ids).exclude(
        growth_stage="harvested"
    ).count()
    active_alerts = DiseaseAlert.objects.filter(
        farm_id__in=farm_ids,
        is_acknowledged=False,
    ).count()
    pending_irrigations = IrrigationRecommendation.objects.filter(
        farm_id__in=farm_ids,
        status="pending",
    ).count()

    latest_reading = SensorReading.objects.filter(
        farm_id__in=farm_ids
    ).order_by("-recorded_at", "-id").first()

    recent_alerts = DiseaseAlert.objects.filter(
        farm_id__in=farm_ids
    ).order_by("-created_at", "-id")[:5]

    recent_irrigations = IrrigationRecommendation.objects.filter(
        farm_id__in=farm_ids
    ).order_by("-created_at", "-id")[:5]

    payload = {
        "total_farms": total_farms,
        "total_crops": total_crops,
        "active_alerts": active_alerts,
        "pending_irrigations": pending_irrigations,
        "latest_reading": latest_reading,
        "recent_alerts": recent_alerts,
        "recent_irrigations": recent_irrigations,
    }

    serializer = DashboardSummarySerializer(payload)
    return Response(serializer.data)


# ═══════════════════════════════════════════════════════════
#  SEED DEMO DATA
# ═══════════════════════════════════════════════════════════

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def seed_demo_data(request):
    """POST /api/seed/ — Populate demo farm data for the current user."""
    from datetime import date, timedelta
    import random

    user = request.user

    farm, created = Farm.objects.get_or_create(
        owner=user,
        name="Demo Farm - Cagayan de Oro",
        defaults={
            "location": "Brgy. Lumbia, Cagayan de Oro City, Misamis Oriental",
            "area_hectares": 2.5,
            "soil_type": "loam",
        },
    )

    if not created:
        return Response({"message": "Demo data already exists."})

    crops = [
        Crop.objects.create(
            farm=farm,
            crop_type="rice",
            variety="NSIC Rc222",
            growth_stage="vegetative",
            planting_date=date.today() - timedelta(days=30),
            expected_harvest_date=date.today() + timedelta(days=90),
        ),
        Crop.objects.create(
            farm=farm,
            crop_type="corn",
            variety="IPB Var 6",
            growth_stage="seedling",
            planting_date=date.today() - timedelta(days=10),
            expected_harvest_date=date.today() + timedelta(days=110),
        ),
        Crop.objects.create(
            farm=farm,
            crop_type="eggplant",
            variety="Morena F1",
            growth_stage="reproductive",
            planting_date=date.today() - timedelta(days=60),
            expected_harvest_date=date.today() + timedelta(days=30),
        ),
    ]

    for _ in range(7):
        reading = SensorReading.objects.create(
            farm=farm,
            soil_moisture=random.uniform(25, 75),
            soil_temperature=random.uniform(24, 36),
            soil_ph=random.uniform(5.5, 7.5),
            air_temperature=random.uniform(26, 38),
            humidity=random.uniform(55, 95),
            leaf_wetness=random.uniform(20, 90),
            rainfall_mm=random.uniform(0, 15),
            wind_speed_kmh=random.uniform(2, 20),
        )

        crop = random.choice(crops)

        risks = analyze_disease_risk(reading, crop)
        for risk in risks:
            if risk.get("risk_level") != "low":
                DiseaseAlert.objects.create(
                    farm=farm,
                    crop=crop,
                    sensor_reading=reading,
                    **risk,
                )

        rec = generate_irrigation_recommendation(reading, crop)
        if rec.get("water_amount_liters", 0) > 0:
            IrrigationRecommendation.objects.create(
                farm=farm,
                crop=crop,
                sensor_reading=reading,
                **rec,
            )

    return Response(
        {"message": "Demo data created successfully!", "farm_id": farm.id},
        status=status.HTTP_201_CREATED,
    )