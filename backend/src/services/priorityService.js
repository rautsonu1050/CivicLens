import { scorePriorityRemote } from './aiService.js';

export async function computeIncidentPriority({
  severity = 50,
  damageExtent = 50,
  reportFrequency = 10,
  locationImportance = 50,
  citizenConfirmations = 0,
  unresolvedHours = 0,
  accessibilityImpact = 50,
}) {
  const payload = {
    severity,
    damage_extent: damageExtent,
    report_frequency: reportFrequency,
    location_importance: locationImportance,
    citizen_confirmations: citizenConfirmations,
    unresolved_hours: unresolvedHours,
    accessibility_impact: accessibilityImpact,
  };

  try {
    const remote = await scorePriorityRemote(payload);
    return {
      priorityScore: remote.priority_score,
      severity: remote.priority_level,
      priorityFactors: {
        severity,
        damageExtent,
        reportFrequency,
        locationImportance,
        citizenConfirmations,
        unresolvedHours,
        accessibilityImpact,
        reasons: remote.reasons || [],
        increasing: remote.factors_increasing_priority || [],
        reducing: remote.factors_reducing_priority || [],
        lastScoreUpdate: remote.last_score_update,
        explanation: remote.explanation,
      },
    };
  } catch {
    const durationFactor = Math.min(100, (unresolvedHours / 72) * 100);
    const score = Number(
      Math.min(
        100,
        Math.max(
          0,
          0.3 * severity +
            0.15 * damageExtent +
            0.15 * reportFrequency +
            0.15 * locationImportance +
            0.1 * citizenConfirmations +
            0.08 * durationFactor +
            0.07 * accessibilityImpact
        )
      ).toFixed(1)
    );

    const band =
      score >= 80 ? 'critical' : score >= 60 ? 'high' : score >= 35 ? 'medium' : 'low';

    return {
      priorityScore: score,
      severity: band,
      priorityFactors: {
        severity,
        damageExtent,
        reportFrequency,
        locationImportance,
        citizenConfirmations,
        unresolvedHours,
        accessibilityImpact,
        lastScoreUpdate: new Date().toISOString(),
        explanation: `Local fallback triage score ${score}/100 ('${band}').`,
      },
    };
  }
}