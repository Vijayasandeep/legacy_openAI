import { getPatternById } from '../engines/pattern.engine.js';

export function buildChecklist(patterns) {
  const checklist = patterns
    .map((patternId) => getPatternById(patternId)?.checklistItem)
    .filter(Boolean);

  if (!checklist.includes('Add unit tests for module behavior and migration risk cases.')) {
    checklist.push('Add unit tests for module behavior and migration risk cases.');
  }

  return checklist;
}
