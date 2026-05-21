export const antiPatterns = [
  {
    id: 'HARDCODED_CONFIG',
    name: 'Hardcoded configuration',
    description: 'Configuration values such as servers, usernames, passwords, or connection strings are embedded in source code.',
    checklistItem: 'Move hardcoded configuration and secrets to environment variables or a managed secret store.'
  },
  {
    id: 'HARDCODED_CREDENTIALS',
    name: 'Hardcoded credentials',
    description: 'Credential-like values are embedded directly in source code.',
    checklistItem: 'Remove embedded credentials and rotate any exposed secrets.'
  },
  {
    id: 'RAW_SQL',
    name: 'Raw SQL',
    description: 'SQL is assembled or executed directly without a clear parameterization boundary.',
    checklistItem: 'Replace raw SQL execution with parameterized queries or an ORM/repository layer.'
  },
  {
    id: 'NO_ERROR_HANDLING',
    name: 'No error handling',
    description: 'Code performs risky work without visible exception handling.',
    checklistItem: 'Add structured error handling and return controlled failure responses.'
  },
  {
    id: 'SILENT_ERROR_SUPPRESSION',
    name: 'Silent error suppression',
    description: 'Errors are ignored or cleared without being logged, handled, or surfaced.',
    checklistItem: 'Replace silent error suppression with try-catch handling, logging, and explicit recovery logic.'
  },
  {
    id: 'NO_INPUT_VALIDATION',
    name: 'No input validation',
    description: 'Request or user input is consumed without type, range, or required-field validation.',
    checklistItem: 'Validate all request inputs before business logic runs.'
  },
  {
    id: 'MAGIC_NUMBER',
    name: 'Magic number',
    description: 'Business constants are embedded as unexplained numeric literals.',
    checklistItem: 'Extract unexplained numeric literals into named constants.'
  },
  {
    id: 'TIGHT_COUPLING',
    name: 'Tight coupling',
    description: 'Business logic directly invokes dependencies without interfaces, dependency injection, or a clear boundary.',
    checklistItem: 'Introduce service boundaries and dependency injection for external calls.'
  },
  {
    id: 'DEAD_CODE',
    name: 'Dead code',
    description: 'Code appears unreachable or unused.',
    checklistItem: 'Remove or isolate dead code after confirming behavior with domain owners.'
  }
];

const detectors = [
  {
    id: 'HARDCODED_CONFIG',
    test: (code) => /Provider=|Server=|Database=|ConnectionString|Data Source=/i.test(code)
  },
  {
    id: 'HARDCODED_CREDENTIALS',
    test: (code) => /(PWD|Password|UID|User ID)\s*=/i.test(code)
  },
  {
    id: 'RAW_SQL',
    test: (code) => /\bSELECT\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b|rs\.Open/i.test(code)
  },
  {
    id: 'SILENT_ERROR_SUPPRESSION',
    test: (code) => /On\s+Error\s+Resume\s+Next|Err\.Clear/i.test(code)
  },
  {
    id: 'NO_INPUT_VALIDATION',
    test: (code) => /Request\.(Form|QueryString)\(/i.test(code) && !/\bvalidate|isnumeric|isdate|schema|required\b/i.test(code)
  },
  {
    id: 'MAGIC_NUMBER',
    test: (code) => /\b(1200|365|100|1000)\b/.test(code)
  },
  {
    id: 'TIGHT_COUPLING',
    test: (code) => /\bCall\s+\w+\(|\w+\s*=\s*\w+\([^)]*\)/i.test(code) && !/\bFunction\b[\s\S]*\bEnd Function\b/i.test(code)
  },
  {
    id: 'DEAD_CODE',
    test: (code) => /\bIf\s+False\b|\bExit\s+(Sub|Function)\b[\s\S]+\b\w+\s*=/i.test(code)
  }
];

export function detectPatterns(code) {
  const found = new Set();

  for (const detector of detectors) {
    if (detector.test(code)) {
      found.add(detector.id);
    }
  }

  if (!found.has('SILENT_ERROR_SUPPRESSION') && !/\b(On\s+Error|try|catch)\b/i.test(code)) {
    found.add('NO_ERROR_HANDLING');
  }

  return Array.from(found);
}

export function getPatternById(id) {
  return antiPatterns.find((pattern) => pattern.id === id);
}
