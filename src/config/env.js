import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 8080),
  targetFramework: process.env.TARGET_FRAMEWORK || 'Node.js/Express',
  llm: {
    provider: process.env.LLM_PROVIDER || 'local',
    apiKey: process.env.LLM_API_KEY || '',
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
    baseUrl: process.env.LLM_BASE_URL || 'https://api.openai.com/v1',
    timeoutMs: Number(process.env.LLM_TIMEOUT_MS || 5000)
  }
};
