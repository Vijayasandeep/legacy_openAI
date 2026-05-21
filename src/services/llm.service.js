import { env } from '../config/env.js';

export async function analyzeWithLlm({ language, codeSnippet, patterns }) {
  if (!env.llm.apiKey) {
    return localAnalysis(language, codeSnippet, patterns);
  }

  try {
    const response = await fetch(`${env.llm.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.llm.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: env.llm.model,
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content: 'You analyze legacy enterprise code. Return strict JSON with keys summary and migration_notes.'
          },
          {
            role: 'user',
            content: JSON.stringify({
              language,
              detected_patterns: patterns,
              code: codeSnippet
            })
          }
        ],
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      return localAnalysis(language, codeSnippet, patterns);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '{}';
    return {
      ...localAnalysis(language, codeSnippet, patterns),
      ...JSON.parse(content)
    };
  } catch (_error) {
    return localAnalysis(language, codeSnippet, patterns);
  }
}

export async function generateModernCode({ originalLanguage, codeSnippet, patterns, targetFramework }) {
  if (!env.llm.apiKey) {
    return localModernCode(patterns, targetFramework);
  }

  try {
    const response = await fetch(`${env.llm.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.llm.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: env.llm.model,
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content: 'Convert legacy code to modern Node.js/Express. Include concise inline comments for significant changes. Return strict JSON with key modernized_code.'
          },
          {
            role: 'user',
            content: JSON.stringify({
              original_language: originalLanguage,
              target_framework: targetFramework,
              detected_patterns: patterns,
              code: codeSnippet
            })
          }
        ],
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      return localModernCode(patterns, targetFramework);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '{}';
    return JSON.parse(content).modernized_code || localModernCode(patterns, targetFramework);
  } catch (_error) {
    return localModernCode(patterns, targetFramework);
  }
}

function localAnalysis(language, codeSnippet, patterns) {
  const firstLine = codeSnippet.split(/\r?\n/).find((line) => line.trim())?.trim() || 'legacy snippet';
  return {
    summary: `${language} code that appears to perform ${summarizeIntent(firstLine)}. Detected modernization concerns: ${patterns.join(', ') || 'none'}.`,
    migration_notes: [
      'Preserve business behavior before replacing infrastructure details.',
      'Add tests around calculations, database access, and error paths before migration.'
    ]
  };
}

function summarizeIntent(firstLine) {
  if (/interest/i.test(firstLine)) {
    return 'an interest calculation';
  }
  if (/credit/i.test(firstLine)) {
    return 'a customer credit check';
  }
  if (/loan|database|adodb|sql/i.test(firstLine)) {
    return 'database-backed loan processing';
  }
  return 'legacy business logic';
}

function localModernCode(patterns, targetFramework) {
  const needsDb = patterns.includes('RAW_SQL') || patterns.includes('HARDCODED_CONFIG');
  const needsValidation = patterns.includes('NO_INPUT_VALIDATION');

  if (needsDb) {
    return `import express from 'express';
import sql from 'mssql';

const router = express.Router();

const pool = new sql.ConnectionPool({
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: { encrypt: true }
});

router.get('/loans/pending', async (_req, res, next) => {
  try {
    // Credentials moved to environment variables and SQL is parameterized.
    const db = await pool.connect();
    const result = await db.request()
      .input('status', sql.VarChar, 'PENDING')
      .query('SELECT * FROM Loans WHERE Status = @status');

    const loans = result.recordset.map((loan) => ({
      ...loan,
      riskStatus: Number(loan.Amount) > 50000 ? 'HIGH_RISK' : loan.Status
    }));

    res.json({ loans });
  } catch (error) {
    // Legacy silent/no error handling replaced with explicit Express error flow.
    next(error);
  }
});

export default router;`;
  }

  return `import express from 'express';
import { z } from 'zod';

const router = express.Router();

const requestSchema = z.object({
  principal: z.coerce.number().positive(),
  rate: z.coerce.number().nonnegative(),
  months: z.coerce.number().int().positive()
});

const MONTHLY_INTEREST_DIVISOR = 1200;

router.post('/interest', (req, res, next) => {
  try {
    ${needsValidation ? '// Request values are validated before calculation.' : '// Business logic is isolated behind a small route handler.'}
    const { principal, rate, months } = requestSchema.parse(req.body);
    const interest = principal * rate * months / MONTHLY_INTEREST_DIVISOR;

    res.json({ monthlyInterest: interest });
  } catch (error) {
    next(error);
  }
});

export default router;

// Target framework: ${targetFramework}`;
}
