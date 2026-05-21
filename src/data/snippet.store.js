const snippets = new Map();

export const snippetStore = {
  save(report) {
    snippets.set(report.snippet_id, report);
    return report;
  },

  find(snippetId) {
    return snippets.get(snippetId);
  },

  update(snippetId, patch) {
    const existing = snippets.get(snippetId);
    if (!existing) {
      return null;
    }

    const next = {
      ...existing,
      ...patch,
      updated_at: new Date().toISOString()
    };

    snippets.set(snippetId, next);
    return next;
  }
};
