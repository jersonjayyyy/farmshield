"""
FarmShield AI - Analysis Engine
Disease risk detection and irrigation recommendation logic.

These functions simulate the kind of rule-based analysis a precision
farming system would perform. In a production system, these could be
replaced or supplemented with ML models.
"""


def analyze_disease_risk(reading, crop=None):
    """
    Analyze a SensorReading and return disease risk info.

    Rules (simplified for Philippine crops):
    - HIGH leaf_wetness + HIGH humidity + warm temps → fungal risk
    - LOW soil_ph (acidic) → nutrient deficiency risk
    - HIGH soil_temperature + LOW moisture → bacterial wilt risk
    - HIGH humidity + HIGH air_temperature → blight risk

    Returns dict with: risk_level, disease_name, description, recommendation
    """
    risks = []

    # --- Fungal Disease Risk (Blast, Leaf Spot, Downy Mildew) ---
    if reading.leaf_wetness > 70 and reading.humidity > 80:
        severity = "high" if reading.air_temperature > 28 else "medium"
        risks.append({
            "risk_level": severity,
            "disease_name": "Fungal Infection Risk (Blast / Leaf Spot)",
            "description": (
                f"Leaf wetness is {reading.leaf_wetness:.0f}% and humidity is "
                f"{reading.humidity:.0f}%. Combined with air temperature of "
                f"{reading.air_temperature:.1f}°C, conditions favor fungal "
                f"pathogen growth."
            ),
            "recommendation": (
                "Apply preventive fungicide. Improve air circulation around "
                "plants. Avoid overhead irrigation. Monitor leaves for spots "
                "or discoloration over the next 48 hours."
            ),
        })

    # --- Bacterial Wilt Risk ---
    if reading.soil_temperature > 30 and reading.soil_moisture < 35:
        severity = "high" if reading.soil_temperature > 35 else "medium"
        risks.append({
            "risk_level": severity,
            "disease_name": "Bacterial Wilt Risk",
            "description": (
                f"Soil temperature is {reading.soil_temperature:.1f}°C with "
                f"low moisture ({reading.soil_moisture:.0f}%). Stressed plants "
                f"are vulnerable to bacterial wilt, especially tomatoes and "
                f"eggplants."
            ),
            "recommendation": (
                "Increase irrigation immediately. Apply mulch to regulate "
                "soil temperature. Remove any wilting plants to prevent "
                "spread. Consider shade nets during peak heat."
            ),
        })

    # --- Late Blight Risk ---
    if reading.humidity > 85 and 15 < reading.air_temperature < 25:
        risks.append({
            "risk_level": "high",
            "disease_name": "Late Blight Risk",
            "description": (
                f"Humidity at {reading.humidity:.0f}% with cool temperatures "
                f"({reading.air_temperature:.1f}°C) creates ideal conditions "
                f"for Phytophthora infestans (late blight)."
            ),
            "recommendation": (
                "Apply copper-based fungicide immediately. Inspect for water-"
                "soaked lesions on leaves. Ensure good drainage. Harvest "
                "mature crops promptly."
            ),
        })

    # --- Soil pH Nutrient Deficiency ---
    if reading.soil_ph < 5.5:
        risks.append({
            "risk_level": "medium",
            "disease_name": "Acidic Soil - Nutrient Lockout",
            "description": (
                f"Soil pH is {reading.soil_ph:.1f}, which is below the "
                f"optimal range (6.0-7.0). Essential nutrients like "
                f"phosphorus and calcium become less available in acidic soil."
            ),
            "recommendation": (
                "Apply agricultural lime to raise pH gradually. Test soil "
                "again in 2 weeks. Avoid over-fertilizing with nitrogen-"
                "based fertilizers which increase acidity."
            ),
        })
    elif reading.soil_ph > 8.0:
        risks.append({
            "risk_level": "medium",
            "disease_name": "Alkaline Soil - Micronutrient Deficiency",
            "description": (
                f"Soil pH is {reading.soil_ph:.1f}, above optimal range. "
                f"Iron, zinc, and manganese availability decreases in "
                f"alkaline conditions."
            ),
            "recommendation": (
                "Apply sulfur or acidifying fertilizer. Use compost to "
                "buffer pH. Consider foliar micronutrient spray as an "
                "immediate supplement."
            ),
        })

    # --- Default: Low Risk ---
    if not risks:
        risks.append({
            "risk_level": "low",
            "disease_name": "No Significant Risk Detected",
            "description": (
                "Current environmental conditions are within normal ranges. "
                "No immediate disease threats identified."
            ),
            "recommendation": (
                "Continue regular monitoring. Maintain current farming "
                "practices. Schedule next sensor reading within 24 hours."
            ),
        })

    return risks


def generate_irrigation_recommendation(reading, crop=None):
    """
    Generate irrigation recommendation based on sensor data.

    Rules:
    - soil_moisture < 30% → urgent irrigation
    - soil_moisture 30-50% → moderate need
    - soil_moisture 50-70% → low need, timing optimization
    - soil_moisture > 70% → no irrigation needed
    - Adjust for air_temperature and growth stage

    Returns dict with: water_amount_liters, recommended_time, urgency, reason
    """

    moisture = reading.soil_moisture
    air_temp = reading.air_temperature
    humidity = reading.humidity

    # Base water recommendation per hectare (liters)
    base_water = 0
    urgency = "low"
    time_window = "Early morning (5:00 - 7:00 AM)"

    if moisture < 20:
        base_water = 5000
        urgency = "high"
        time_window = "Immediately — critical soil moisture level"
        reason = (
            f"Soil moisture is critically low at {moisture:.0f}%. "
            f"Crops are at risk of permanent wilting. Immediate deep "
            f"watering is required to prevent crop loss."
        )
    elif moisture < 30:
        base_water = 4000
        urgency = "high"
        time_window = "Within the next 2 hours"
        reason = (
            f"Soil moisture at {moisture:.0f}% is below the stress "
            f"threshold. Irrigate soon to prevent drought stress. "
            f"Prioritize root zone saturation."
        )
    elif moisture < 50:
        base_water = 2500
        urgency = "medium"
        time_window = "Early morning (5:00 - 7:00 AM)"
        reason = (
            f"Soil moisture at {moisture:.0f}% is adequate but declining. "
            f"Scheduled irrigation recommended to maintain optimal levels "
            f"and support crop growth."
        )
    elif moisture < 70:
        base_water = 1000
        urgency = "low"
        time_window = "Tomorrow early morning (5:00 - 7:00 AM)"
        reason = (
            f"Soil moisture at {moisture:.0f}% is within optimal range. "
            f"Light watering scheduled for tomorrow to maintain consistency."
        )
    else:
        base_water = 0
        urgency = "low"
        time_window = "No irrigation needed at this time"
        reason = (
            f"Soil moisture at {moisture:.0f}% is sufficient. "
            f"Over-irrigation could cause root rot or waterlogging. "
            f"Monitor and reassess in 24-48 hours."
        )

    # Temperature adjustment: hot days increase water needs
    if air_temp > 35:
        base_water = int(base_water * 1.3)
        reason += (
            f" Air temperature is high ({air_temp:.1f}°C), water amount "
            f"increased by 30% to compensate for evapotranspiration."
        )
    elif air_temp > 30:
        base_water = int(base_water * 1.15)
        reason += (
            f" Moderately warm ({air_temp:.1f}°C), slight increase applied."
        )

    # Humidity adjustment: low humidity means faster evaporation
    if humidity < 40 and base_water > 0:
        base_water = int(base_water * 1.2)
        reason += (
            f" Low humidity ({humidity:.0f}%) increases evaporation rate."
        )

    return {
        "water_amount_liters": max(base_water, 0),
        "recommended_time": time_window,
        "urgency": urgency,
        "reason": reason,
    }
