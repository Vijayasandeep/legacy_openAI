import test from 'node:test';
import assert from 'node:assert/strict';
import { assessRisk, calculateComplexityScore } from '../src/engines/risk.engine.js';

test('hardcoded credentials are critical risk', () => {
  const risk = assessRisk(['HARDCODED_CREDENTIALS', 'RAW_SQL']);

  assert.equal(risk.risk_level, 'CRITICAL');
  assert.deepEqual(risk.risk_reasons, ['HARDCODED_CREDENTIALS', 'RAW_SQL']);
});

test('raw SQL is high risk when credentials are absent', () => {
  const risk = assessRisk(['RAW_SQL']);

  assert.equal(risk.risk_level, 'HIGH');
});

test('complexity score stays within accepted range', () => {
  const score = calculateComplexityScore('If x Then\nFor i = 1 To 3\nNext\nEnd If', ['MAGIC_NUMBER']);

  assert.equal(score >= 1, true);
  assert.equal(score <= 10, true);
});
