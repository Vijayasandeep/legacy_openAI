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

test('detects expected patterns across VB6 regression snippets', async (t) => {
  const cases = [
    {
      name: 'ADODB connection string with credentials and SELECT',
      code: `Dim conn As New ADODB.Connection
conn.Open "Provider=SQLOLEDB;Server=10.0.0.4;Database=Billing;UID=sa;PWD=Secret123;"
rs.Open "SELECT * FROM Invoice", conn`,
      includes: ['HARDCODED_CONFIG', 'HARDCODED_CREDENTIALS', 'RAW_SQL', 'NO_ERROR_HANDLING']
    },
    {
      name: 'INSERT statement',
      code: `sql = "INSERT INTO AuditLog(UserName) VALUES('admin')"
conn.Execute sql`,
      includes: ['RAW_SQL', 'NO_ERROR_HANDLING']
    },
    {
      name: 'UPDATE statement',
      code: `sql = "UPDATE Customer SET Status = 'ACTIVE' WHERE CustomerId = 42"
conn.Execute sql`,
      includes: ['RAW_SQL', 'NO_ERROR_HANDLING']
    },
    {
      name: 'DELETE statement',
      code: `sql = "DELETE FROM Session WHERE Expired = 1"
conn.Execute sql`,
      includes: ['RAW_SQL', 'NO_ERROR_HANDLING']
    },
    {
      name: 'On Error Resume Next',
      code: `On Error Resume Next
Call ChargeAccount(accountId)`,
      includes: ['SILENT_ERROR_SUPPRESSION', 'TIGHT_COUPLING']
    },
    {
      name: 'Err.Clear suppression',
      code: `Err.Clear
Call SaveLegacyRecord(recordId)`,
      includes: ['SILENT_ERROR_SUPPRESSION', 'TIGHT_COUPLING']
    },
    {
      name: 'Request.Form without validation',
      code: `amount = Request.Form("amount")
interest = amount * rate / 100`,
      includes: ['NO_INPUT_VALIDATION', 'MAGIC_NUMBER', 'NO_ERROR_HANDLING']
    },
    {
      name: 'Request.QueryString without validation',
      code: `customerId = Request.QueryString("customerId")
sql = "SELECT * FROM Customers WHERE Id = " & customerId`,
      includes: ['NO_INPUT_VALIDATION', 'RAW_SQL', 'NO_ERROR_HANDLING']
    },
    {
      name: 'Request.Form with IsNumeric validation',
      code: `amount = Request.Form("amount")
If IsNumeric(amount) Then
  total = amount * 100
End If`,
      includes: ['MAGIC_NUMBER', 'NO_ERROR_HANDLING'],
      excludes: ['NO_INPUT_VALIDATION']
    },
    {
      name: 'interest divisor magic number',
      code: `monthlyInterest = principal * rate * months / 1200`,
      includes: ['MAGIC_NUMBER', 'NO_ERROR_HANDLING']
    },
    {
      name: 'days per year magic number',
      code: `dailyRate = annualRate / 365`,
      includes: ['MAGIC_NUMBER', 'NO_ERROR_HANDLING']
    },
    {
      name: 'thousand threshold magic number',
      code: `If balance > 1000 Then
  status = "REVIEW"
End If`,
      includes: ['MAGIC_NUMBER', 'NO_ERROR_HANDLING']
    },
    {
      name: 'Call statement tight coupling',
      code: `Call CheckCreditScore(customerId)
approved = True`,
      includes: ['TIGHT_COUPLING', 'NO_ERROR_HANDLING']
    },
    {
      name: 'assignment from dependency call',
      code: `riskScore = CalculateRisk(customerId)
approved = riskScore < 100`,
      includes: ['TIGHT_COUPLING', 'MAGIC_NUMBER', 'NO_ERROR_HANDLING']
    },
    {
      name: 'function boundary avoids tight-coupling detector',
      code: `Function CalculateRisk(amount)
  CalculateRisk = amount / 100
End Function`,
      includes: ['MAGIC_NUMBER', 'NO_ERROR_HANDLING'],
      excludes: ['TIGHT_COUPLING']
    },
    {
      name: 'If False dead branch',
      code: `If False Then
  status = "NEVER"
End If`,
      includes: ['DEAD_CODE', 'NO_ERROR_HANDLING']
    },
    {
      name: 'Exit Sub followed by assignment',
      code: `Sub UpdateStatus()
  Exit Sub
  status = "DONE"
End Sub`,
      includes: ['DEAD_CODE', 'NO_ERROR_HANDLING']
    },
    {
      name: 'On Error GoTo handler counts as visible error handling',
      code: `On Error GoTo Handler
amount = principal * rate
Exit Sub
status = "UNREACHABLE"
Handler:
Err.Raise Err.Number`,
      includes: ['DEAD_CODE'],
      excludes: ['NO_ERROR_HANDLING', 'SILENT_ERROR_SUPPRESSION']
    },
    {
      name: 'VB6 routine with no risky patterns still flags missing error handling',
      code: `Dim total
total = price + tax`,
      includes: ['NO_ERROR_HANDLING']
    },
    {
      name: 'combined loan processing snippet',
      code: `On Error Resume Next
Dim conn As New ADODB.Connection
conn.Open "Provider=SQLOLEDB;Data Source=LoanSrv;Database=Loans;User ID=loan_user;Password=pwd123;"
loanId = Request.Form("loanId")
rs.Open "SELECT * FROM Loans WHERE LoanId = " & loanId, conn
If loanAmount > 1000 Then
  Call FlagForReview(loanId)
End If
Err.Clear`,
      includes: [
        'HARDCODED_CONFIG',
        'HARDCODED_CREDENTIALS',
        'RAW_SQL',
        'SILENT_ERROR_SUPPRESSION',
        'NO_INPUT_VALIDATION',
        'MAGIC_NUMBER',
        'TIGHT_COUPLING'
      ],
      excludes: ['NO_ERROR_HANDLING']
    }
  ];

  for (const item of cases) {
    await t.test(item.name, () => {
      const patterns = detectPatterns(item.code);

      for (const pattern of item.includes) {
        assert.equal(patterns.includes(pattern), true, `Expected ${pattern} in ${patterns.join(', ')}`);
      }

      for (const pattern of item.excludes || []) {
        assert.equal(patterns.includes(pattern), false, `Did not expect ${pattern} in ${patterns.join(', ')}`);
      }
    });
  }
});
