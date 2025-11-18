# Solvency II Chatbot Setup Instructions

## Prerequisites

Before you begin, ensure you have:
- Node.js 18+ installed
- A Supabase account
- An OpenRouter API key

## Installation Steps

### 1. Install Dependencies

```bash
cd /Users/James.Howard/Documents/solvency-ii-chatbot
npm install
```

### 2. Set Up Supabase Database

1. Go to your Supabase project: https://supabase.com/dashboard/project/qpubygxrtqdzyjvtxjod
2. Navigate to the SQL Editor
3. Copy and paste the entire contents of `supabase/migrations/001_initial_schema.sql`
4. Execute the SQL script

This will create:
- All necessary tables (profiles, documents, document_embeddings, conversations, messages, citations)
- Vector similarity search function using pgvector (384 dimensions)
- Row Level Security (RLS) policies
- Indexes for performance
- Triggers for automatic profile creation

### 3. Configure Environment Variables

The `.env.local` file has been created with your Supabase credentials. You need to add your OpenRouter API key:

1. Open `.env.local`
2. Replace `your_openrouter_api_key_here` with your actual OpenRouter API key from https://openrouter.ai/keys

### 4. Start the Development Server

```bash
npm run dev
```

The application will be available at http://localhost:3000

## Project Structure

```
solvency-ii-chatbot/
├── app/                          # Next.js 14 App Router
│   ├── api/                      # API routes
│   │   ├── chat/                 # Chat endpoint with streaming
│   │   ├── conversations/        # Conversation management
│   │   └── documents/            # Document upload & management
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Main application page
│   ├── error.tsx                 # Error boundary
│   ├── loading.tsx               # Loading state
│   └── not-found.tsx             # 404 page
├── components/                   # React components
│   ├── AuthForm.tsx              # Authentication UI
│   ├── ChatInterface.tsx         # Main chat interface
│   ├── DocumentList.tsx          # Document list view
│   └── DocumentUpload.tsx        # Document upload form
├── lib/                          # Core libraries
│   ├── services/                 # Business logic services
│   │   ├── chunking.service.ts   # Document chunking
│   │   ├── embedding.service.ts  # Embedding generation
│   │   ├── llm.service.ts        # LLM integration
│   │   ├── rag.service.ts        # RAG retrieval
│   │   └── validation.service.ts # Response validation
│   ├── supabase/                 # Supabase clients
│   │   ├── client.ts             # Browser client
│   │   └── server.ts             # Server client
│   └── config.ts                 # Configuration
├── supabase/                     # Database migrations
│   └── migrations/
│       └── 001_initial_schema.sql
├── types/                        # TypeScript types
│   └── database.ts
└── Configuration files
    ├── package.json
    ├── tsconfig.json
    ├── next.config.js
    ├── tailwind.config.js
    └── .env.local
```

## Key Features

### 1. Chat Interface
- Streaming responses for real-time interaction
- Citation tracking with Article/Section references
- Confidence scoring for each response
- Automatic flagging of low-confidence responses for human review

### 2. RAG (Retrieval-Augmented Generation)
- Vector similarity search using cosine similarity
- Top-5 relevant chunk retrieval
- Hierarchical document organization (Article/Section)
- Metadata filtering capabilities

### 3. Document Processing
- Hierarchical chunking by Article/Section
- Automatic embedding generation (384 dimensions)
- Batch processing for efficiency
- Status tracking (processing, completed, failed)

### 4. Authentication
- Secure user authentication via Supabase Auth
- Email/password authentication
- Row Level Security (RLS) ensures users can only access their own data

### 5. Confidence Scoring
- Multi-factor confidence calculation
- Automatic flagging for low-confidence responses
- Human review workflow support

## Usage

### First Time Setup

1. **Sign Up**: Create an account using the authentication form
2. **Upload Documents**: Go to the Documents tab and upload Solvency II regulatory documents (TXT, PDF, DOC, DOCX)
3. **Wait for Processing**: Documents will be automatically chunked and embedded
4. **Start Chatting**: Once documents are processed, ask questions in the Chat tab

### Using the Chat

- Type your question in the input field
- The system will:
  1. Search for relevant document chunks
  2. Generate a response with citations
  3. Display confidence score
  4. Flag responses that may need human review

### Example Questions

- "What are the requirements for calculating the Solvency Capital Requirement?"
- "Explain the principles of the Own Risk and Solvency Assessment (ORSA)"
- "What are the reporting requirements under Article 35?"

## Technical Details

### Vector Search
- Uses pgvector extension for PostgreSQL
- 384-dimensional embeddings (sentence-transformers/all-MiniLM-L6-v2)
- Cosine similarity for relevance matching
- Configurable similarity threshold (default: 0.5)

### LLM Integration
- OpenRouter for flexible LLM access
- Default model: Claude 3.5 Sonnet
- Streaming responses for better UX
- Configurable temperature and max tokens

### Validation & Quality
- Multi-factor confidence scoring
- Uncertainty detection in responses
- Chunk validation before embedding
- Input sanitization

## Troubleshooting

### Database Connection Issues
- Verify Supabase credentials in `.env.local`
- Check that the SQL migration has been executed
- Ensure pgvector extension is enabled

### Document Processing Failures
- Check document format is supported
- Verify OpenRouter API key is valid
- Check console logs for specific errors

### Chat Not Working
- Ensure documents have been uploaded and processed
- Verify OpenRouter API key is configured
- Check browser console for errors

## Next Steps

1. **Add Your OpenRouter API Key**: Update `.env.local` with your actual API key
2. **Run Database Migration**: Execute the SQL script in Supabase
3. **Install Dependencies**: Run `npm install`
4. **Start Development**: Run `npm run dev`

## Production Deployment

When deploying to production:

1. Set environment variables in your hosting platform
2. Use a proper task queue for document processing (e.g., BullMQ, Inngest)
3. Implement rate limiting
4. Set up monitoring and error tracking
5. Configure CORS appropriately
6. Use Vercel Edge Runtime for optimal performance

## Support

For issues or questions:
- Check the code comments for implementation details
- Review the Supabase documentation: https://supabase.com/docs
- Review the OpenRouter documentation: https://openrouter.ai/docs

