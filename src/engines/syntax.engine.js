const knownOleDbProviders = [
  'SQLOLEDB',
  'MSOLEDBSQL',
  'Microsoft.Jet.OLEDB.4.0',
  'Microsoft.ACE.OLEDB.12.0'
];

export function detectSyntaxIssues(language, code) {
  const issues = [];

  if (!hasBalancedQuotes(code)) {
    issues.push({
      code: 'UNBALANCED_QUOTES',
      message: 'The snippet has an unmatched double quote.'
    });
  }

  if (language === 'VB6' || language === 'Classic ASP') {
    issues.push(...detectOleDbProviderIssues(code));
  }

  return issues;
}

function hasBalancedQuotes(code) {
  const quoteCount = (code.match(/"/g) || []).length;
  return quoteCount % 2 === 0;
}

function detectOleDbProviderIssues(code) {
  const issues = [];
  const providerMatches = code.matchAll(/Provider\s*=\s*([^;"]+)/gi);

  for (const match of providerMatches) {
    const provider = match[1].trim();

    if (!knownOleDbProviders.some((knownProvider) => knownProvider.toLowerCase() === provider.toLowerCase())) {
      issues.push({
        code: 'UNKNOWN_OLEDB_PROVIDER',
        message: `Unknown or misspelled OLE DB provider "${provider}".`
      });
    }
  }

  return issues;
}
