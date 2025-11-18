import { getServiceSupabase } from '../supabase/client';
import { RAGResult } from '@/types/database';
import { CONFIG } from '../config';
import { embeddingService } from './embedding.service';

export class RAGService {
  private topK: number;
  private similarityThreshold: number;

  constructor() {
    this.topK = CONFIG.rag.topK;
    this.similarityThreshold = CONFIG.rag.similarityThreshold;
  }

  /**
   * Retrieve relevant document chunks for a query
   */
  async retrieveRelevantChunks(
    query: string,
    options?: {
      topK?: number;
      similarityThreshold?: number;
      filterArticle?: string;
      filterSection?: string;
    }
  ): Promise<RAGResult[]> {
    try {
      const supabase = getServiceSupabase();
      
      // Generate embedding for the query
      const queryEmbedding = await embeddingService.generateEmbedding(query);

      // Call the vector similarity function
      const { data, error } = await supabase.rpc('match_document_embeddings', {
        query_embedding: queryEmbedding,
        match_threshold: options?.similarityThreshold || this.similarityThreshold,
        match_count: options?.topK || this.topK,
        filter_article: options?.filterArticle || null,
        filter_section: options?.filterSection || null,
      });

      if (error) {
        console.error('Error retrieving chunks:', error);
        throw new Error('Failed to retrieve relevant chunks');
      }

      return data as RAGResult[];
    } catch (error) {
      console.error('Error in RAG retrieval:', error);
      throw error;
    }
  }

  /**
   * Format retrieved chunks into context for LLM
   */
  formatContext(chunks: RAGResult[]): string {
    if (chunks.length === 0) {
      return 'No relevant context found.';
    }

    return chunks
      .map((chunk, index) => {
        const location = [
          chunk.article ? `Article ${chunk.article}` : null,
          chunk.section ? `Section ${chunk.section}` : null,
        ]
          .filter(Boolean)
          .join(', ');

        return `[${index + 1}] ${location ? `(${location})` : ''}\n${chunk.content}\n(Relevance: ${(chunk.similarity * 100).toFixed(1)}%)`;
      })
      .join('\n\n---\n\n');
  }

  /**
   * Extract metadata from chunks for citation tracking
   */
  extractCitationMetadata(chunks: RAGResult[]) {
    return chunks.map((chunk) => ({
      id: chunk.id,
      document_id: chunk.document_id,
      article: chunk.article,
      section: chunk.section,
      relevance_score: chunk.similarity,
    }));
  }

  /**
   * Search for specific article or section
   */
  async searchByArticle(article: string, topK?: number): Promise<RAGResult[]> {
    try {
      const supabase = getServiceSupabase();
      
      const { data, error } = await supabase
        .from('document_embeddings')
        .select('*')
        .eq('article', article)
        .limit(topK || this.topK);

      if (error) {
        throw error;
      }

      return data.map((item) => ({
        ...item,
        similarity: 1.0, // Direct match
      }));
    } catch (error) {
      console.error('Error searching by article:', error);
      throw error;
    }
  }
}

// Singleton instance
export const ragService = new RAGService();
