import { randomUUID } from 'node:crypto';
import { env } from '../config/env.js';
import { snippetStore } from '../data/snippet.store.js';
import { detectPatterns } from '../engines/pattern.engine.js';
import { assessRisk, calculateComplexityScore } from '../engines/risk.engine.js';
import { detectSyntaxIssues } from '../engines/syntax.engine.js';
import { analyzeWithLlm } from './llm.service.js';
import { buildChecklist } from './checklist.service.js';

export async function analyzeSnippet(input) {
  const snippetId = randomUUID();
  const patterns = detectPatterns(input.code_snippet);
  const syntaxIssues = detectSyntaxIssues(input.language, input.code_snippet);
  const riskAssessment = assessRisk(patterns);
  const llmAnalysis = await analyzeWithLlm({
    language: input.language,
    codeSnippet: input.code_snippet,
    patterns
  });

  const report = {
    snippet_id: snippetId,
    module_name: input.module_name || null,
    description: input.description || null,
    original_language: input.language,
    code_snippet: input.code_snippet,
    summary: llmAnalysis.summary,
    migration_notes: llmAnalysis.migration_notes || [],
    identified_patterns: patterns,
    syntax_issues: syntaxIssues,
    complexity_score: calculateComplexityScore(input.code_snippet, patterns),
    risk_assessment: riskAssessment,
    modernized_code: null,
    migration_checklist: buildChecklist(patterns),
    target_framework: env.targetFramework,
    migration_status: syntaxIssues.length > 0 ? 'INVALID' : 'ANALYZED',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  return snippetStore.save(report);
}
