import test from 'node:test';
import assert from 'node:assert/strict';

test('analyzes and migrates a valid VB6 snippet', async () => {
  process.env.LLM_API_KEY = '';
  const { analyzeSnippet } = await import('../src/services/analyzer.service.js');
  const { migrateSnippet } = await import('../src/services/migration.service.js');

  const analysis = await analyzeSnippet({
    language: 'VB6',
    code_snippet: `Dim conn As New ADODB.Connection
conn.Open "Provider=SQLOLEDB;Server=192.168.1.10;Database=LoanDB;UID=sa;PWD=Admin123;"
rs.Open "SELECT * FROM Loans WHERE Status = 'PENDING'", conn`
  });

  assert.equal(analysis.risk_assessment.risk_level, 'CRITICAL');
  assert.equal(analysis.identified_patterns.includes('RAW_SQL'), true);

  const migration = await migrateSnippet(analysis.snippet_id);

  assert.equal(migration.migration_status, 'READY');
  assert.match(migration.modernized_code, /express/i);
});
