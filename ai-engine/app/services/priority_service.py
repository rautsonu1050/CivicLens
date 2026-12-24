from datetime import datetime, timezone

DEFAULT_WEIGHTS = {
    "severity": 0.30,
    "damage_extent": 0.15,
    "report_frequency": 0.15,
    "location_importance": 0.15,
    "citizen_confirmations": 0.10,
    "unresolved_duration": 0.08,
    "accessibility_impact": 0.07,
}


def calculate_priority(payload, weights: dict = DEFAULT_WEIGHTS) -> dict:
    # Normalize unresolved hours (72h+ reaches 100)
    duration_factor = min(100.0, round((payload.unresolved_hours / 72.0) * 100.0, 1))

    factors = {
        "severity": payload.severity,
        "damage_extent": payload.damage_extent,
        "report_frequency": payload.report_frequency,
        "location_importance": payload.location_importance,
        "citizen_confirmations": payload.citizen_confirmations,
        "unresolved_duration": duration_factor,
        "accessibility_impact": payload.accessibility_impact,
    }

    contributions = {
        key: round(factors[key] * weights[key], 2) for key in DEFAULT_WEIGHTS
    }

    final_score = round(min(100.0, max(0.0, sum(contributions.values()))), 1)

    if final_score >= 80:
        level = "critical"
    elif final_score >= 60:
        level = "high"
    elif final_score >= 35:
        level = "medium"
    else:
        level = "low"

    increasing = [k.replace("_", " ") for k, v in factors.items() if v >= 65]
    reducing = [k.replace("_", " ") for k, v in factors.items() if v <= 25]

    reasons = []
    if factors["severity"] >= 70:
        reasons.append(f"High visual severity ({factors['severity']}/100)")
    if factors["location_importance"] >= 70:
        reasons.append("Sensitive / high-traffic location")
    if factors["unresolved_duration"] >= 50:
        reasons.append(f"Unresolved for {round(payload.unresolved_hours)}h")
    if factors["citizen_confirmations"] >= 40:
        reasons.append("Multiple citizen confirmations")
    if not reasons:
        reasons.append("Standard baseline triage weighting applied")

    return {
        "priority_score": final_score,
        "priority_category": level,
        "priority_level": level,
        "factors": factors,
        "weight_contributions": contributions,
        "reasons": reasons,
        "factors_increasing_priority": increasing,
        "factors_reducing_priority": reducing,
        "last_score_update": datetime.now(timezone.utc).isoformat(),
        "explanation": (
            f"Triage score {final_score}/100 ('{level}'). "
            + "; ".join(reasons)
            + "."
        ),
        "note": "Prioritization score for municipal triage; authorities retain final decision control.",
    }