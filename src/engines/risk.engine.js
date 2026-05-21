export function assessRisk(patterns) {
  const reasons = new Set();
  let riskLevel = 'LOW';

  if (patterns.includes('HARDCODED_CREDENTIALS')) {
    riskLevel = 'CRITICAL';
    reasons.add('HARDCODED_CREDENTIALS');
  }

  if (patterns.includes('HARDCODED_CONFIG')) {
    riskLevel = maxRisk(riskLevel, 'CRITICAL');
    reasons.add('HARDCODED_CONFIG');
  }

  if (patterns.includes('RAW_SQL')) {
    riskLevel = maxRisk(riskLevel, 'HIGH');
    reasons.add('RAW_SQL');
  }

  if (patterns.includes('SILENT_ERROR_SUPPRESSION')) {
    riskLevel = maxRisk(riskLevel, 'MEDIUM');
    reasons.add('SILENT_ERROR_SUPPRESSION');
  }

  if (patterns.includes('NO_INPUT_VALIDATION')) {
    riskLevel = maxRisk(riskLevel, 'MEDIUM');
    reasons.add('NO_INPUT_VALIDATION');
  }

  if (patterns.includes('NO_ERROR_HANDLING')) {
    riskLevel = maxRisk(riskLevel, 'MEDIUM');
    reasons.add('NO_ERROR_HANDLING');
  }

  return {
    risk_level: riskLevel,
    risk_reasons: Array.from(reasons)
  };
}

export function calculateComplexityScore(code, patterns) {
  const lineCount = code.split(/\r?\n/).filter((line) => line.trim()).length;
  const branchCount = (code.match(/\bIf\b|\bFor\b|\bWhile\b|\bLoop\b|\bSelect Case\b/gi) || []).length;
  const score = 1 + Math.ceil(lineCount / 10) + branchCount + patterns.length;

  return Math.max(1, Math.min(10, score));
}

function maxRisk(current, candidate) {
  const order = {
    LOW: 1,
    MEDIUM: 2,
    HIGH: 3,
    CRITICAL: 4
  };

  return order[candidate] > order[current] ? candidate : current;
}
