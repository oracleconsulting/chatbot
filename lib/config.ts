export const CONFIG = {
  embedding: {
    dimensions: 384,
    model: process.env.EMBEDDING_MODEL || 'sentence-transformers/all-MiniLM-L6-v2',
    apiUrl: process.env.EMBEDDING_API_URL || 'https://openrouter.ai/api/v1',
  },
  llm: {
    model: 'anthropic/claude-3.5-sonnet',
    temperature: 0.7,
    maxTokens: 2000,
  },
  rag: {
    topK: 5,
    similarityThreshold: 0.5,
  },
  validation: {
    minConfidence: 0.7,
    flagBelowThreshold: true,
  },
  chunking: {
    maxChunkSize: 1000,
    overlapSize: 100,
  },
};

export const getOpenRouterKey = () => process.env.OPENROUTER_API_KEY || '';

