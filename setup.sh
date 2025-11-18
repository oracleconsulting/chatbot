#!/bin/bash

echo "🚀 Setting up Solvency II Chatbot..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

echo ""
echo "✅ Dependencies installed successfully!"
echo ""

echo "📋 Next steps:"
echo ""
echo "1. Add your OpenRouter API key to .env.local"
echo "   Open .env.local and replace 'your_openrouter_api_key_here' with your actual key"
echo ""
echo "2. Run the database migration in Supabase:"
echo "   - Go to https://supabase.com/dashboard/project/qpubygxrtqdzyjvtxjod"
echo "   - Open SQL Editor"
echo "   - Copy and paste the contents of supabase/migrations/001_initial_schema.sql"
echo "   - Execute the script"
echo ""
echo "3. Start the development server:"
echo "   npm run dev"
echo ""
echo "4. Open http://localhost:3000 in your browser"
echo ""
echo "📚 For detailed instructions, see SETUP.md"
echo ""

