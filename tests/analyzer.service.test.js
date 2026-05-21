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

test('marks invalid VB6 snippets and blocks migration', async () => {
  process.env.LLM_API_KEY = '';
  const { analyzeSnippet } = await import('../src/services/analyzer.service.js');
  const { migrateSnippet } = await import('../src/services/migration.service.js');

  const analysis = await analyzeSnippet({
    language: 'VB6',
    code_snippet: `On Error Resume Next
Dim conn As New ADODB.Connection
conn.Open "Provider=SQLOklllkkLEDB;Data Source=CustomerSrv;Initial Catalog=CustomerDB;User ID=legacy_user;Password=LegacyPass123;"
customerId = Request.QueryString("customerId")
rs.Open "SELECT CustomerName FROM Customers WHERE CustomerId = " & customerId, conn
Err.Clear`
  });

  assert.equal(analysis.migration_status, 'INVALID');
  assert.equal(analysis.syntax_issues.some((issue) => issue.code === 'UNKNOWN_OLEDB_PROVIDER'), true);

  await assert.rejects(
    () => migrateSnippet(analysis.snippet_id),
    (error) => error.statusCode === 422 && error.code === 'INVALID_LEGACY_SNIPPET'
  );
});
