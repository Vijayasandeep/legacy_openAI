import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPatterns } from '../src/engines/pattern.engine.js';

test('detects database snippet anti-patterns', () => {
  const code = `Dim conn As New ADODB.Connection
conn.Open "Provider=SQLOLEDB;Server=192.168.1.10;Database=LoanDB;UID=sa;PWD=Admin123;"
rs.Open "SELECT * FROM Loans WHERE Status = 'PENDING'", conn`;

  const patterns = detectPatterns(code);

  assert.equal(patterns.includes('HARDCODED_CONFIG'), true);
  assert.equal(patterns.includes('HARDCODED_CREDENTIALS'), true);
  assert.equal(patterns.includes('RAW_SQL'), true);
});

test('detects Classic ASP input validation and magic number concerns', () => {
  const code = `principal = Request.Form("principal")
rate = Request.Form("rate")
months = Request.Form("months")
interest = principal * rate * months / 1200`;

  const patterns = detectPatterns(code);

  assert.equal(patterns.includes('NO_INPUT_VALIDATION'), true);
  assert.equal(patterns.includes('MAGIC_NUMBER'), true);
});

test('detects silent error suppression', () => {
  const code = `On Error Resume Next
custID = CInt(input)
Call CheckCreditScore(custID)
Err.Clear`;

  const patterns = detectPatterns(code);

  assert.equal(patterns.includes('SILENT_ERROR_SUPPRESSION'), true);
});
