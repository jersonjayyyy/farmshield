"""
FarmShield AI - API URL Configuration

Endpoint Map:
    POST   /api/auth/register/          → Register
    POST   /api/auth/login/             → JWT token pair
    POST   /api/auth/refresh/           → Refresh access token
    GET    /api/auth/profile/           → Current user

    GET|POST       /api/farms/          → List / Create
    GET|PUT|DELETE /api/farms/:id/      → Detail / Update / Delete

    GET|POST       /api/crops/          → List / Create (?farm=id)
    GET|PUT|DELETE /api/crops/:id/      → Detail / Update / Delete

    GET|POST       /api/sensors/        → List / Create (?farm=id)
    GET            /api/sensors/:id/    → Detail

    GET            /api/alerts/         → List (?farm=id&risk_level=high)
    PATCH          /api/alerts/:id/acknowledge/  → Mark acknowledged
    DELETE         /api/alerts/:id/     → Delete

    GET            /api/irrigation/     → List (?farm=id)
    PATCH          /api/irrigation/:id/mark_applied/   → Mark as applied
    PATCH          /api/irrigation/:id/mark_skipped/   → Mark as skipped

    GET            /api/dashboard/      → Dashboard summary
    POST           /api/seed/           → Seed demo data
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from . import views

router = DefaultRouter()
router.register(r"farms", views.FarmViewSet, basename="farm")
router.register(r"crops", views.CropViewSet, basename="crop")
router.register(r"sensors", views.SensorReadingViewSet, basename="sensor")
router.register(r"alerts", views.DiseaseAlertViewSet, basename="alert")
router.register(r"irrigation", views.IrrigationViewSet, basename="irrigation")

urlpatterns = [
    # Auth
    path("auth/register/", views.register, name="register"),
    path("auth/login/", TokenObtainPairView.as_view(), name="token_obtain"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/profile/", views.profile, name="profile"),

    # Dashboard
    path("dashboard/", views.dashboard_summary, name="dashboard"),

    # Demo data
    path("seed/", views.seed_demo_data, name="seed"),

    # Router-based endpoints
    path("", include(router.urls)),
]
