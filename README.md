# Solvency II Regulatory Advisory Chatbot

A Next.js 14 application that provides AI-powered regulatory advisory services for Solvency II compliance using RAG (Retrieval-Augmented Generation) and vector search.

## Features

- 🤖 **Streaming Chat Interface**: Real-time responses with citation tracking
- 📚 **Document Management**: Upload and process Solvency II regulatory documents
- 🔍 **RAG Retrieval**: Vector-based similarity search with pgvector (384 dimensions)
- 🔐 **Authentication**: Secure user authentication via Supabase
- 💾 **Conversation History**: Persistent chat history per user
- ✅ **Confidence Scoring**: Automatic flagging for human review
- 📊 **Metadata Filtering**: Hierarchical document organization (Article/Section)

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL + pgvector)
- **LLM Provider**: OpenRouter
- **Styling**: Tailwind CSS
- **Auth**: Supabase Auth

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- OpenRouter API key

### Installation

1. Clone the repository:
```bash
cd solvency-ii-chatbot
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Copy `.env.local` and add your OpenRouter API key

4. Run database migrations:
   - Execute the SQL scripts in `/supabase/migrations/` in your Supabase SQL editor

5. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

```
solvency-ii-chatbot/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── chat/              # Chat page
│   └── layout.tsx         # Root layout
├── components/            # React components
├── lib/                   # Core services and utilities
│   ├── services/          # Business logic services
│   └── supabase/          # Supabase client
├── supabase/              # Database migrations
└── types/                 # TypeScript type definitions
```

## Core Services

### EmbeddingService
Generates 384-dimensional embeddings for queries and documents using sentence-transformers.

### RAGService
Retrieves top-5 relevant document chunks using cosine similarity search with optional metadata filtering.

### LLMService
Handles streaming responses from OpenRouter with citation tracking.

### ValidationService
Implements confidence scoring to flag low-confidence responses for human review.

## API Routes

- `POST /api/chat` - Stream chat responses with RAG
- `POST /api/documents/ingest` - Upload and process documents
- `POST /api/embeddings` - Generate embeddings
- `GET /api/conversations` - Get user conversation history

## Database Schema

- `profiles` - User profiles
- `documents` - Uploaded documents metadata
- `document_embeddings` - Vector embeddings with metadata
- `conversations` - Chat sessions
- `messages` - Individual chat messages
- `citations` - Response citations tracking

## License

MIT
