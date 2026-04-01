# FarmShield AI — Smart Farming Platform

> A full-stack precision agriculture web application that helps Filipino farmers monitor farm conditions, detect crop disease risks early, and receive intelligent irrigation recommendations.

---

## 1. Project Title

**FarmShield AI** — Intelligent Farm Monitoring and Disease Risk Detection System

---

## 2. Project Overview

FarmShield AI is a web-based smart farming platform designed to address the agricultural challenges faced by farmers in the Philippines — unpredictable climate conditions, crop disease outbreaks, and inefficient water usage. The system collects environmental/sensor data (soil moisture, soil temperature, soil pH, air temperature, humidity, and leaf wetness), processes it through rule-based analysis algorithms, and generates actionable disease risk alerts and irrigation recommendations.

The platform is built with a clear separation between the **React + Vite frontend** and the **Django REST API backend**, communicating exclusively through RESTful HTTP endpoints with JWT authentication.

**Alignment with Sustainable Development Goals:**
- **SDG 9** — Industry, Innovation, and Infrastructure: Leveraging technology for agricultural modernization
- **SDG 11** — Sustainable Cities and Communities: Supporting food security through precision farming

---

## 3. System Features

### Frontend Features
| Feature | Description |
|---------|-------------|
| **User Authentication** | Login and registration with form validation |
| **Dashboard** | Real-time overview with stat cards, latest sensor readings, recent alerts, and irrigation recommendations |
| **Farm Management** | CRUD operations for farm profiles (name, location, area, soil type) |
| **Crop Monitoring** | Track planted crops, growth stages, and harvest timelines |
| **Sensor Data Display** | View environmental readings with interactive line charts (Recharts) |
| **Disease Alert Center** | Filterable alert list with risk levels, recommendations, and acknowledge actions |
| **Irrigation Recommendations** | Smart watering suggestions with apply/skip workflow |
| **Demo Data Seeder** | One-click sample data generation for testing |

### Backend Features
| Feature | Description |
|---------|-------------|
| **JWT Authentication** | Secure token-based auth with auto-refresh |
| **Farm & Crop CRUD** | Full REST API for managing farm and crop records |
| **Sensor Data Ingestion** | Store environmental readings with automatic analysis trigger |
| **Disease Risk Engine** | Rule-based analysis detecting fungal, bacterial, blight, and pH risks |
| **Irrigation Logic** | Water recommendations based on soil moisture, temperature, and humidity |
| **Alert Management** | Create, filter, acknowledge, and delete disease alerts |
| **Dashboard Aggregation** | Summarized statistics across all user farms |

---

## 4. Technologies Used

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18.2+ | UI component library |
| Vite | 5.0+ | Fast build tool and dev server |
| React Router DOM | 6.20+ | Client-side routing |
| Axios | 1.6+ | HTTP client for REST API calls |
| Recharts | 2.10+ | Data visualization charts |
| Lucide React | 0.294+ | Icon library |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Django | 4.2+ | Web framework |
| Django REST Framework | 3.14+ | REST API toolkit |
| SimpleJWT | 5.3+ | JWT authentication |
| django-cors-headers | 4.3+ | Cross-origin request handling |
| django-filter | 23.5+ | Queryset filtering |
| SQLite | 3 | Database (default; swappable to PostgreSQL) |

---

## 5. Suggested Modules

### Frontend Modules
```
Authentication Module    → LoginPage, RegisterPage, useAuth hook
Dashboard Module         → DashboardPage (stat cards, sensor display, alert/irrigation summaries)
Farm Module              → FarmsPage (CRUD with modal forms)
Crop Module              → CropsPage (table view, growth stage tracking)
Sensor Module            → SensorsPage (data entry, line charts, table)
Alert Module             → AlertsPage (filtered list, acknowledge workflow)
Irrigation Module        → IrrigationPage (recommendation cards, apply/skip actions)
Layout Module            → Sidebar navigation, protected route wrapper
API Service Module       → Centralized Axios instance with JWT interceptors
```

### Backend Modules
```
Authentication Module    → Register, Login (JWT), Profile endpoints
Farm Module              → Farm model, serializer, viewset
Crop Module              → Crop model, serializer, viewset
Sensor Module            → SensorReading model + auto-analysis trigger
Disease Analysis Module  → Rule-based risk detection (analysis.py)
Irrigation Module        → Water recommendation logic (analysis.py)
Alert Module             → DiseaseAlert model, acknowledge action
Dashboard Module         → Aggregated summary endpoint
Seed Module              → Demo data generator for testing
```

---

## 6. Database Models / Tables

### Entity-Relationship Summary

```
User (Django built-in)
  ├── Farm (1:N)
  │     ├── Crop (1:N)
  │     ├── SensorReading (1:N)
  │     ├── DiseaseAlert (1:N)
  │     └── IrrigationRecommendation (1:N)
```

### Farm
| Field | Type | Description |
|-------|------|-------------|
| id | AutoField | Primary key |
| owner | ForeignKey(User) | Farm owner |
| name | CharField(200) | Farm name |
| location | CharField(300) | Barangay/municipality/province |
| area_hectares | DecimalField(8,2) | Farm size in hectares |
| soil_type | CharField(50) | clay, sandy, loam, silt, peat, chalky |
| is_active | BooleanField | Active status |
| created_at | DateTimeField | Auto-set on creation |

### Crop
| Field | Type | Description |
|-------|------|-------------|
| id | AutoField | Primary key |
| farm | ForeignKey(Farm) | Parent farm |
| crop_type | CharField(50) | rice, corn, coconut, banana, etc. |
| variety | CharField(100) | Specific variety name |
| growth_stage | CharField(20) | seedling → vegetative → reproductive → maturity → harvested |
| planting_date | DateField | When planted |
| expected_harvest_date | DateField (nullable) | Estimated harvest |
| notes | TextField | Additional notes |

### SensorReading
| Field | Type | Description |
|-------|------|-------------|
| id | AutoField | Primary key |
| farm | ForeignKey(Farm) | Source farm |
| soil_moisture | FloatField | 0-100% |
| soil_temperature | FloatField | °C |
| soil_ph | FloatField | 0-14 scale |
| air_temperature | FloatField | °C |
| humidity | FloatField | 0-100% |
| leaf_wetness | FloatField | 0-100% index |
| rainfall_mm | FloatField | mm |
| wind_speed_kmh | FloatField | km/h |
| recorded_at | DateTimeField | Auto-set timestamp |

### DiseaseAlert
| Field | Type | Description |
|-------|------|-------------|
| id | AutoField | Primary key |
| farm | ForeignKey(Farm) | Affected farm |
| crop | ForeignKey(Crop, nullable) | Affected crop |
| sensor_reading | ForeignKey(SensorReading, nullable) | Triggering reading |
| risk_level | CharField(10) | low, medium, high |
| disease_name | CharField(200) | Detected disease risk |
| description | TextField | Detailed explanation |
| recommendation | TextField | Action items |
| is_acknowledged | BooleanField | User acknowledged |

### IrrigationRecommendation
| Field | Type | Description |
|-------|------|-------------|
| id | AutoField | Primary key |
| farm | ForeignKey(Farm) | Target farm |
| crop | ForeignKey(Crop, nullable) | Target crop |
| sensor_reading | ForeignKey(SensorReading, nullable) | Source reading |
| water_amount_liters | FloatField | Liters per hectare |
| recommended_time | CharField(100) | Suggested time window |
| urgency | CharField(10) | low, medium, high |
| reason | TextField | Explanation of recommendation |
| status | CharField(10) | pending, applied, skipped |

---

## 7. REST API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register/` | Create new account | No |
| POST | `/api/auth/login/` | Get JWT token pair | No |
| POST | `/api/auth/refresh/` | Refresh access token | No |
| GET | `/api/auth/profile/` | Get current user | Yes |

### Farms
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/farms/` | List user's farms | Yes |
| POST | `/api/farms/` | Create new farm | Yes |
| GET | `/api/farms/{id}/` | Get farm detail | Yes |
| PUT | `/api/farms/{id}/` | Update farm | Yes |
| DELETE | `/api/farms/{id}/` | Delete farm | Yes |

### Crops
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/crops/?farm={id}` | List crops (optional farm filter) | Yes |
| POST | `/api/crops/` | Create crop record | Yes |
| GET | `/api/crops/{id}/` | Get crop detail | Yes |
| PUT | `/api/crops/{id}/` | Update crop | Yes |
| DELETE | `/api/crops/{id}/` | Delete crop | Yes |

### Sensor Readings
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/sensors/?farm={id}` | List readings | Yes |
| POST | `/api/sensors/` | Add reading (triggers analysis) | Yes |
| GET | `/api/sensors/{id}/` | Get reading detail | Yes |

### Disease Alerts
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/alerts/?farm={id}&risk_level=high` | List/filter alerts | Yes |
| PATCH | `/api/alerts/{id}/acknowledge/` | Acknowledge alert | Yes |
| DELETE | `/api/alerts/{id}/` | Delete alert | Yes |

### Irrigation Recommendations
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/irrigation/?farm={id}` | List recommendations | Yes |
| PATCH | `/api/irrigation/{id}/mark_applied/` | Mark as applied | Yes |
| PATCH | `/api/irrigation/{id}/mark_skipped/` | Mark as skipped | Yes |

### Dashboard
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/dashboard/` | Aggregated summary | Yes |
| POST | `/api/seed/` | Populate demo data | Yes |

---

## 8. Folder Structure

```
farmshield-ai/
├── backend/                          # Django Backend
│   ├── manage.py                     # Django CLI
│   ├── requirements.txt              # Python dependencies
│   ├── farmshield/                   # Django project config
│   │   ├── __init__.py
│   │   ├── settings.py               # Settings (DB, CORS, JWT, REST)
│   │   ├── urls.py                   # Root URL routing
│   │   └── wsgi.py                   # WSGI entry point
│   └── api/                          # Main API application
│       ├── __init__.py
│       ├── admin.py                  # Django admin registration
│       ├── apps.py                   # App config
│       ├── models.py                 # Database models (5 models)
│       ├── serializers.py            # DRF serializers
│       ├── views.py                  # API views/viewsets
│       ├── urls.py                   # API endpoint routing
│       ├── analysis.py               # Disease + irrigation logic
│       └── migrations/
│           └── __init__.py
│
├── frontend/                         # React + Vite Frontend
│   ├── index.html                    # HTML entry
│   ├── package.json                  # Node dependencies
│   ├── vite.config.js                # Vite config with API proxy
│   └── src/
│       ├── main.jsx                  # React entry point
│       ├── App.jsx                   # Router + auth provider
│       ├── index.css                 # Global styles / design system
│       ├── services/
│       │   └── api.js                # Axios API service layer
│       ├── hooks/
│       │   └── useAuth.jsx           # Auth context + hook
│       ├── components/
│       │   └── layout/
│       │       └── Sidebar.jsx       # Navigation sidebar
│       └── pages/
│           ├── LoginPage.jsx         # Login form
│           ├── RegisterPage.jsx      # Registration form
│           ├── DashboardPage.jsx     # Main dashboard
│           ├── FarmsPage.jsx         # Farm management
│           ├── CropsPage.jsx         # Crop monitoring
│           ├── SensorsPage.jsx       # Sensor data + charts
│           ├── AlertsPage.jsx        # Disease alerts
│           └── IrrigationPage.jsx    # Irrigation recommendations
│
└── README.md                         # This file
```

---

## 9. How Frontend and Backend Connect

```
┌─────────────────────┐         HTTP / REST API          ┌──────────────────────┐
│                     │    ◄──── JSON Responses ────►    │                      │
│   React Frontend    │                                   │    Django Backend     │
│   (Vite Dev :5173)  │    POST /api/auth/login/          │    (Django :8000)     │
│                     │    ──────────────────────►         │                      │
│   Axios HTTP Client ─┤    { access, refresh } JWT       │    DRF ViewSets      │
│   with JWT Bearer   │    ◄──────────────────────        │    + SimpleJWT       │
│   Token in Headers  │                                   │                      │
│                     │    GET /api/dashboard/             │    SQLite Database   │
│   Components call   │    Authorization: Bearer <token>  │    (or PostgreSQL)   │
│   api.js service    │    ──────────────────────►         │                      │
│   functions         │    { stats, alerts, readings }    │    Analysis Engine   │
│                     │    ◄──────────────────────        │    (analysis.py)     │
└─────────────────────┘                                   └──────────────────────┘
```

**Connection Flow:**

1. **Authentication**: User logs in via the React form → Axios sends `POST /api/auth/login/` → Django returns JWT access + refresh tokens → tokens stored in `localStorage`.

2. **Authenticated Requests**: Every subsequent API call includes the JWT access token in the `Authorization: Bearer <token>` header, handled automatically by the Axios request interceptor in `api.js`.

3. **Token Refresh**: When a request returns HTTP 401, the Axios response interceptor automatically calls `/api/auth/refresh/` with the refresh token, gets a new access token, and retries the original request — all transparent to the user.

4. **Data Flow (Sensor → Analysis → Alert)**:
   - User submits sensor reading via React form → `POST /api/sensors/`
   - Django saves the reading, then runs `analyze_disease_risk()` and `generate_irrigation_recommendation()`
   - Disease alerts and irrigation records are auto-created in the database
   - React dashboard fetches `GET /api/dashboard/` and displays everything

5. **Development Proxy**: During development, Vite's dev server proxies `/api/*` requests to Django's port 8000, so the frontend and backend can run on different ports without CORS issues.

---

## Quick Start

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser  # Create admin account
python manage.py runserver        # Starts at http://127.0.0.1:8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev                       # Starts at http://localhost:5173
```

### Quick Test
1. Open `http://localhost:5173`
2. Register a new account
3. Click **"Load Demo Data"** on the dashboard
4. Explore all features with sample data

---

## License

This project is for academic/capstone purposes.
