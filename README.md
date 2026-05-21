# Legacy Application Modernization Agent

REST API for analyzing VB6 / Classic ASP snippets, detecting modernization risks, and generating Node.js LTS migration output.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

The API works without an LLM key by using deterministic local fallback logic. Add `LLM_API_KEY` to enable OpenAI-compatible responses.

## Endpoints

### `POST /analyze`

```json
{
  "language": "VB6",
  "code_snippet": "Dim conn As New ADODB.Connection\nconn.Open \"Provider=SQLOLEDB;Server=192.168.1.10;Database=LoanDB;UID=sa;PWD=Admin123;\"\nrs.Open \"SELECT * FROM Loans WHERE Status = 'PENDING'\", conn",
  "module_name": "LoanProcessor",
  "description": "Legacy loan processing snippet"
}
```

Returns a `snippet_id`, summary, detected anti-patterns, complexity score, risk assessment, and checklist.

### `POST /migrate/:snippet_id`

Generates modernized Node.js/Express code for a previously analyzed snippet.

### `GET /report/:snippet_id`

Returns the full migration report.

### `GET /patterns`

Lists all detectable anti-patterns.

## Test

```bash
npm test
```
