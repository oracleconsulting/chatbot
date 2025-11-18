import { ValidationResult, RAGResult } from '@/types/database';
import { CONFIG } from '../config';

export class ValidationService {
  private minConfidence: number;
  private flagBelowThreshold: boolean;

  constructor() {
    this.minConfidence = CONFIG.validation.minConfidence;
    this.flagBelowThreshold = CONFIG.validation.flagBelowThreshold;
  }

  /**
   * Calculate confidence score based on RAG results and response characteristics
   */
  calculateConfidence(
    ragResults: RAGResult[],
    responseText: string,
    hasCitations: boolean
  ): number {
    let confidence = 0;

    // Factor 1: Average similarity of RAG results (40% weight)
    if (ragResults.length > 0) {
      const avgSimilarity = ragResults.reduce((sum, r) => sum + r.similarity, 0) / ragResults.length;
      confidence += avgSimilarity * 0.4;
    }

    // Factor 2: Number of relevant chunks retrieved (20% weight)
    const chunkScore = Math.min(ragResults.length / CONFIG.rag.topK, 1) * 0.2;
    confidence += chunkScore;

    // Factor 3: Presence of citations in response (20% weight)
    if (hasCitations) {
      confidence += 0.2;
    }

    // Factor 4: Response completeness (20% weight)
    // Measure by response length (longer responses generally indicate more complete answers)
    const responseLength = responseText.length;
    const lengthScore = Math.min(responseLength / 500, 1) * 0.2;
    confidence += lengthScore;

    // Ensure confidence is between 0 and 1
    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * Validate response and determine if it should be flagged for human review
   */
  validateResponse(
    ragResults: RAGResult[],
    responseText: string,
    hasCitations: boolean
  ): ValidationResult {
    const confidence = this.calculateConfidence(ragResults, responseText, hasCitations);
    const shouldFlag = this.flagBelowThreshold && confidence < this.minConfidence;

    let reason: string | undefined;
    if (shouldFlag) {
      const reasons: string[] = [];
      
      if (ragResults.length === 0) {
        reasons.push('No relevant context found');
      } else {
        const avgSimilarity = ragResults.reduce((sum, r) => sum + r.similarity, 0) / ragResults.length;
        if (avgSimilarity < 0.6) {
          reasons.push('Low relevance of retrieved documents');
        }
      }

      if (!hasCitations) {
        reasons.push('No citations in response');
      }

      if (responseText.length < 100) {
        reasons.push('Response too brief');
      }

      reason = reasons.join('; ');
    }

    return {
      confidence,
      shouldFlag,
      reason,
    };
  }

  /**
   * Check if response contains uncertainty indicators
   */
  containsUncertainty(responseText: string): boolean {
    const uncertaintyPatterns = [
      /I'm not sure/i,
      /I don't have enough information/i,
      /unclear/i,
      /uncertain/i,
      /may not be complete/i,
      /insufficient context/i,
      /cannot confirm/i,
      /appears to be/i,
      /seems like/i,
    ];

    return uncertaintyPatterns.some((pattern) => pattern.test(responseText));
  }

  /**
   * Validate document chunk before embedding
   */
  validateChunk(content: string): { valid: boolean; reason?: string } {
    // Check minimum length
    if (content.length < 50) {
      return { valid: false, reason: 'Chunk too short (minimum 50 characters)' };
    }

    // Check maximum length
    if (content.length > 5000) {
      return { valid: false, reason: 'Chunk too long (maximum 5000 characters)' };
    }

    // Check for meaningful content (not just whitespace or special characters)
    const meaningfulContent = content.replace(/[\s\n\r\t]/g, '');
    if (meaningfulContent.length < 30) {
      return { valid: false, reason: 'Insufficient meaningful content' };
    }

    return { valid: true };
  }

  /**
   * Sanitize user input
   */
  sanitizeInput(input: string): string {
    // Remove excessive whitespace
    let sanitized = input.replace(/\s+/g, ' ').trim();

    // Limit length
    const maxLength = 2000;
    if (sanitized.length > maxLength) {
      sanitized = sanitized.substring(0, maxLength);
    }

    return sanitized;
  }
}

// Singleton instance
export const validationService = new ValidationService();
