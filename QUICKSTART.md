# Quick Start Guide

## ✅ Setup Complete!

Your Solvency II Chatbot is now running and ready to use.

### What's Been Done:

1. ✅ Dependencies installed
2. ✅ Database migration executed (Supabase)
3. ✅ Development server started
4. ✅ Environment variables configured

### Access Your Application:

**Local Development:** http://localhost:3000

### How to Use:

1. **Sign Up / Sign In**
   - Open http://localhost:3000
   - Create an account with your email and password
   - You'll be automatically logged in

2. **Upload Documents**
   - Click the "Documents" tab
   - Upload Solvency II regulatory documents (TXT, PDF, DOC, DOCX)
   - Documents will be automatically processed and chunked by Article/Section
   - Wait for status to show "completed"

3. **Start Chatting**
   - Go to the "Chat" tab
   - Ask questions about Solvency II regulations
   - Receive AI-powered responses with:
     - Citations to specific Articles/Sections
     - Confidence scores
     - Automatic flagging for low-confidence responses

### Example Questions:

- "What are the requirements for calculating the Solvency Capital Requirement?"
- "Explain Article 35 reporting requirements"
- "What is the Own Risk and Solvency Assessment (ORSA)?"
- "How should we calculate technical provisions under Solvency II?"

### Environment Variables:

Based on your Railway setup, you have:
- ✅ NEXT_PUBLIC_SUPABASE_URL
- ✅ NEXT_PUBLIC_SUPABASE_ANON_KEY  
- ✅ SUPABASE_SERVICE_KEY
- ✅ OPENROUTER_API_KEY
- ✅ OPENAI_API_KEY (if needed for alternatives)

### Production Deployment:

Since you're using Railway, the app is configured to work with your existing environment variables. The production deployment will use the same credentials you've configured.

### Features Available:

✅ **RAG (Retrieval-Augmented Generation)**
- Vector similarity search with pgvector
- Top-5 relevant chunk retrieval
- 384-dimensional embeddings

✅ **Streaming Chat Interface**
- Real-time responses
- Citation tracking
- Confidence scoring

✅ **Document Management**
- Hierarchical chunking by Article/Section
- Status tracking (processing/completed/failed)
- Batch embedding generation

✅ **Security**
- Row Level Security (RLS) on all tables
- User-specific data access
- Supabase authentication

### Development Commands:

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

### Troubleshooting:

If you encounter issues:

1. **Database errors**: Verify SQL migration was executed in Supabase
2. **API errors**: Check OPENROUTER_API_KEY is valid
3. **Auth errors**: Verify Supabase credentials are correct
4. **Port conflicts**: Change port with `npm run dev -- -p 3001`

### Tech Stack:

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL + pgvector)
- **LLM**: OpenRouter (Claude 3.5 Sonnet)
- **Styling**: Tailwind CSS
- **Auth**: Supabase Auth

### Architecture:

```
User Query → RAG Service → Vector Search → LLM → Streaming Response
                ↓              ↓             ↓           ↓
           Embedding      Supabase    OpenRouter   Citations
           Generation     pgvector                 + Confidence
```

Your application is production-ready! 🚀

