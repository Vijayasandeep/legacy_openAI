import { snippetStore } from '../data/snippet.store.js';
import { HttpError } from '../errors/http-error.js';

export function getReport(snippetId) {
  const report = snippetStore.find(snippetId);

  if (!report) {
    throw new HttpError(404, 'SNIPPET_NOT_FOUND', `No report found for id ${snippetId}`);
  }

  return report;
}
