# Legacy Application Modernization Agent

REST API for analyzing legacy VB6 / Classic ASP snippets, detecting modernization risks, and generating Node.js/Express migration output.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

For Windows PowerShell, use:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

The API runs on `http://localhost:8080` by default.

## Environment Variables

Create a `.env` file in the project root.

```env
PORT=8080
TARGET_FRAMEWORK=Node.js/Express

LLM_PROVIDER=gemini
LLM_API_KEY=your_api_key_here
LLM_MODEL=gemini-3.5-flash
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
LLM_TIMEOUT_MS=5000
```

| Variable | Description |
| --- | --- |
| `PORT` | API server port. Defaults to `8080`. |
| `TARGET_FRAMEWORK` | Migration output target. Defaults to `Node.js/Express`. |
| `LLM_PROVIDER` | Label for the provider, for example `gemini`, `openai`, or `local`. |
| `LLM_API_KEY` | Optional LLM API key. Leave empty to use deterministic local fallback. |
| `LLM_MODEL` | Chat model name. Example: `gemini-3.5-flash`. |
| `LLM_BASE_URL` | OpenAI-compatible chat completions base URL. |
| `LLM_TIMEOUT_MS` | Max time to wait for LLM before falling back locally. Use `0` to disable timeout. |

## Sample Requests

### Health Check

```bash
curl http://localhost:8080/health
```

Expected response:

```json
{
  "status": "ok"
}
```

### Analyze Legacy Code

```bash
curl -X POST http://localhost:8080/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "language": "VB6",
    "module_name": "CustomerDiscountModule",
    "description": "Legacy discount calculation and customer lookup flow",
    "code_snippet": "On Error Resume Next\nDim conn As New ADODB.Connection\nconn.Open \"Provider=SQLOLEDB;Data Source=CustomerSrv;Initial Catalog=CustomerDB;User ID=legacy_user;Password=LegacyPass123;\"\ncustomerId = Request.QueryString(\"customerId\")\nrs.Open \"SELECT CustomerName, TotalSpend FROM Customers WHERE CustomerId = \" & customerId, conn\nIf rs(\"TotalSpend\") > 10000 Then\n  Call ApplyVipDiscount(customerId, 15)\nEnd If\nErr.Clear"
  }'
```

Response includes:

```json
{
  "snippet_id": "uuid",
  "summary": "...",
  "identified_patterns": ["HARDCODED_CONFIG", "HARDCODED_CREDENTIALS", "RAW_SQL"],
  "complexity_score": 8,
  "risk_assessment": {
    "risk_level": "CRITICAL",
    "risk_reasons": ["HARDCODED_CREDENTIALS", "HARDCODED_CONFIG", "RAW_SQL"]
  },
  "migration_status": "ANALYZED"
}
```

### Generate Migration

Use the `snippet_id` from `/analyze`.

```bash
curl -X POST http://localhost:8080/migrate/YOUR_SNIPPET_ID
```

Response includes:

```json
{
  "snippet_id": "YOUR_SNIPPET_ID",
  "target_framework": "Node.js/Express",
  "modernized_code": "...",
  "migration_status": "READY"
}
```

### Get Report

```bash
curl http://localhost:8080/report/YOUR_SNIPPET_ID
```

### List Patterns

```bash
curl http://localhost:8080/patterns
```

## Tests

```bash
npm test
```

Automated tests use local fallback behavior so they are fast and do not consume LLM API quota.
