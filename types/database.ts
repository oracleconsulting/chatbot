export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: string;
  user_id: string;
  title: string;
  file_name: string;
  file_size?: number;
  content_type?: string;
  status: 'processing' | 'completed' | 'failed';
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface DocumentEmbedding {
  id: string;
  document_id: string;
  content: string;
  embedding: number[];
  metadata: Record<string, any>;
  chunk_index?: number;
  article?: string;
  section?: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title?: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  confidence_score?: number;
  flagged_for_review: boolean;
  metadata: Record<string, any>;
  created_at: string;
}

export interface Citation {
  id: string;
  message_id: string;
  document_id: string;
  embedding_id: string;
  relevance_score: number;
  article?: string;
  section?: string;
  similarity?: number;
  created_at: string;
}

export interface RAGResult {
  id: string;
  document_id: string;
  content: string;
  metadata: Record<string, any>;
  article?: string;
  section?: string;
  similarity: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations?: Citation[];
  confidence_score?: number;
  flagged_for_review?: boolean;
}

export interface DocumentChunk {
  content: string;
  metadata: {
    article?: string;
    section?: string;
    chunk_index: number;
    [key: string]: any;
  };
}

export interface EmbeddingResponse {
  embedding: number[];
  model: string;
}

export interface ValidationResult {
  confidence: number;
  shouldFlag: boolean;
  reason?: string;
}

