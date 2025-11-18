import OpenAI from 'openai';
import { CONFIG, getOpenRouterKey } from '../config';
import { RAGResult } from '@/types/database';

export class LLMService {
  private getClient() {
    const apiKey = getOpenRouterKey();
    return new OpenAI({
      apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      },
    });
  }

  private model: string;
  private temperature: number;
  private maxTokens: number;

  constructor() {
    this.model = CONFIG.llm.model;
    this.temperature = CONFIG.llm.temperature;
    this.maxTokens = CONFIG.llm.maxTokens;
  }

  /**
   * Generate a streaming response with RAG context
   */
  async *generateStreamingResponse(
    query: string,
    context: string,
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): AsyncGenerator<string, void, unknown> {
    const client = this.getClient();
    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildUserPrompt(query, context);

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...(conversationHistory || []),
      { role: 'user' as const, content: userPrompt },
    ];

    try {
      const stream = await client.chat.completions.create({
        model: this.model,
        messages,
        temperature: this.temperature,
        max_tokens: this.maxTokens,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          yield content;
        }
      }
    } catch (error) {
      console.error('Error generating streaming response:', error);
      throw new Error('Failed to generate response');
    }
  }

  /**
   * Generate a non-streaming response
   */
  async generateResponse(
    query: string,
    context: string,
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Promise<string> {
    const client = this.getClient();
    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildUserPrompt(query, context);

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...(conversationHistory || []),
      { role: 'user' as const, content: userPrompt },
    ];

    try {
      const response = await client.chat.completions.create({
        model: this.model,
        messages,
        temperature: this.temperature,
        max_tokens: this.maxTokens,
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('Error generating response:', error);
      throw new Error('Failed to generate response');
    }
  }

  /**
   * Build system prompt for Solvency II advisory
   */
  private buildSystemPrompt(): string {
    return `You are an expert regulatory advisor specializing in Solvency II compliance. Your role is to provide accurate, well-cited advice based on the regulatory documents provided.

Guidelines:
1. Always base your answers on the provided context from regulatory documents
2. Cite specific articles and sections when making recommendations
3. If the context doesn't contain sufficient information to answer the question, clearly state this
4. Use clear, professional language suitable for compliance professionals
5. When relevant, mention potential implications or related requirements
6. If you're uncertain about any aspect, express appropriate caution
7. Structure your responses clearly with relevant citations

Remember: Accuracy and proper citation are critical in regulatory matters.`;
  }

  /**
   * Build user prompt with query and context
   */
  private buildUserPrompt(query: string, context: string): string {
    return `Based on the following Solvency II regulatory context, please answer the question below.

REGULATORY CONTEXT:
${context}

QUESTION:
${query}

Please provide a detailed answer with appropriate citations to the relevant articles and sections.`;
  }

  /**
   * Extract citations from response text
   */
  extractCitations(responseText: string): string[] {
    const citationPattern = /Article\s+\d+[A-Za-z]?(?:\s*,?\s*Section\s+\d+[A-Za-z]?)?/gi;
    const matches = responseText.match(citationPattern);
    return matches ? Array.from(new Set(matches)) : [];
  }
}

// Singleton instance
export const llmService = new LLMService();
