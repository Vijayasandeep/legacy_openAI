import test from 'node:test';
import assert from 'node:assert/strict';
import { detectSyntaxIssues } from '../src/engines/syntax.engine.js';

test('detects misspelled OLE DB provider in VB6 snippet', () => {
  const code = `Dim conn As New ADODB.Connection
conn.Open "Provider=SQLOklllkkLEDB;Data Source=CustomerSrv;Initial Catalog=CustomerDB;"`;

  const issues = detectSyntaxIssues('VB6', code);

  assert.equal(issues.some((issue) => issue.code === 'UNKNOWN_OLEDB_PROVIDER'), true);
});

test('accepts known OLE DB provider in VB6 snippet', () => {
  const code = `Dim conn As New ADODB.Connection
conn.Open "Provider=SQLOLEDB;Data Source=CustomerSrv;Initial Catalog=CustomerDB;"`;

  const issues = detectSyntaxIssues('VB6', code);

  assert.deepEqual(issues, []);
});

test('detects unbalanced quotes', () => {
  const code = `conn.Open "Provider=SQLOLEDB;Data Source=CustomerSrv`;

  const issues = detectSyntaxIssues('VB6', code);

  assert.equal(issues.some((issue) => issue.code === 'UNBALANCED_QUOTES'), true);
});
