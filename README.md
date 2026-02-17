# Second Brain - RAG Application

A Next.js 15 application that implements a RAG (Retrieval-Augmented Generation) system for document Q&A. Upload PDFs and ask questions about their content using AI-powered semantic search.

## Features

- 📄 **PDF Upload**: Upload PDF documents to your knowledge base
- 🔍 **Vector Search**: Uses pgvector for semantic similarity search
- 💬 **AI Chat**: Ask questions about your documents using OpenAI
- 🎨 **Modern UI**: Built with Shadcn/UI and Tailwind CSS
- ☁️ **Vercel Integration**: Uses Vercel Postgres, Blob, and AI SDK

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/UI
- **Database**: Vercel Postgres with pgvector
- **File Storage**: Vercel Blob
- **AI**: OpenAI (embeddings + chat)
- **AI SDK**: Vercel AI SDK

## Setup

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   Create a `.env.local` file with the following variables:
   ```env
   # OpenAI API Key for embeddings and chat
   OPENAI_API_KEY=your_openai_api_key_here

   # Vercel Postgres Connection String
   # Get these from your Vercel dashboard after creating a Postgres database
   POSTGRES_URL=your_postgres_url_here
   POSTGRES_PRISMA_URL=your_postgres_prisma_url_here
   POSTGRES_URL_NON_POOLING=your_postgres_non_pooling_url_here
   POSTGRES_USER=your_postgres_user_here
   POSTGRES_HOST=your_postgres_host_here
   POSTGRES_PASSWORD=your_postgres_password_here
   POSTGRES_DATABASE=your_postgres_database_here

   # Vercel Blob Storage
   # Get this from your Vercel dashboard after creating a Blob store
   BLOB_READ_WRITE_TOKEN=your_blob_token_here
   ```

3. **Initialize the database**:
   - Option 1: Make a POST request to `/api/init-db`:
     ```bash
     curl -X POST http://localhost:3000/api/init-db
     ```
   - Option 2: Run the SQL commands from `lib/db.ts` manually in your database

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open** [http://localhost:3000](http://localhost:3000)

## Vercel Deployment

When deploying to Vercel:

1. **Add integrations in Vercel Dashboard**:
   - Add **Postgres** database (with pgvector extension)
   - Add **Blob** storage
   - Environment variables will be automatically configured

2. **Initialize database after deployment**:
   - Visit `https://your-app.vercel.app/api/init-db` (POST request)
   - Or run the SQL manually in Vercel's database dashboard

## Database Schema

The application uses two main tables:

- **documents**: Stores metadata about uploaded PDFs
- **embeddings**: Stores text chunks with vector embeddings for semantic search

## API Routes

- `POST /api/upload`: Upload and process PDF files
- `POST /api/chat`: Chat with your documents using RAG
- `POST /api/init-db`: Initialize the database schema

## Usage

1. Upload a PDF using the upload component
2. Wait for processing (the PDF is chunked and embedded)
3. Ask questions in the chat interface
4. The system will search for relevant chunks and generate answers

## Notes

- The app uses `text-embedding-3-small` for embeddings
- Chat uses `gpt-4o-mini` for responses
- PDFs are chunked into ~1000 character segments with 200 character overlap
- Vector search returns the top 5 most similar chunks for context
