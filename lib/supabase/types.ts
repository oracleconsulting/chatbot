export interface Profile {
  id: string
  email: string
  full_name: string
  created_at: string
  updated_at: string
}

export interface Document {
  id: string
  title: string
  source_url?: string
  document_type?: string
  metadata: Record<string, any>
  uploaded_by: string
  created_at: string
  updated_at: string
}

export interface DocumentChunk {
  id: string
  document_id: string
  content: string
  chunk_index: number
  article_reference?: string
  section_reference?: string
  metadata: Record<string, any>
  embedding?: number[]
  created_at: string
}

export interface Conversation {
  id: string
  user_id: string
  title?: string
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  citations?: Citation[]
  confidence_score?: number
  needs_review: boolean
  metadata: Record<string, any>
  created_at: string
}

export interface Citation {
  chunk_id: string
  document_id: string
  article_reference?: string
  section_reference?: string
  content: string
  similarity: number
}

export interface ChunkMatch {
  id: string
  document_id: string
  content: string
  article_reference?: string
  section_reference?: string
  metadata: Record<string, any>
  similarity: number
}

