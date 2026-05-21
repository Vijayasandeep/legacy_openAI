import { snippetStore } from '../data/snippet.store.js';
import { HttpError } from '../errors/http-error.js';
import { generateModernCode } from './llm.service.js';

export async function migrateSnippet(snippetId) {
  const report = snippetStore.find(snippetId);

  if (!report) {
    throw new HttpError(404, 'SNIPPET_NOT_FOUND', `No analyzed snippet found for id ${snippetId}`);
  }

  if (report.syntax_issues?.length > 0) {
    throw new HttpError(422, 'INVALID_LEGACY_SNIPPET', 'Fix syntax issues before generating migration output.');
  }

  const modernizedCode = await generateModernCode({
    originalLanguage: report.original_language,
    codeSnippet: report.code_snippet,
    patterns: report.identified_patterns,
    targetFramework: report.target_framework
  });

  return snippetStore.update(snippetId, {
    modernized_code: modernizedCode,
    migration_status: 'READY'
  });
}
