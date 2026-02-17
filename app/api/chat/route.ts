import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { NextRequest } from 'next/server';
import { sql } from '@vercel/postgres';
import { generateEmbedding } from '@/lib/embeddings';

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    const userMessage = messages[messages.length - 1]?.content;
    
    if (!userMessage) {
      return new Response('No message provided', { status: 400 });
    }
    
    // Generate embedding for user query
    const queryEmbedding = await generateEmbedding(userMessage);
    const queryEmbeddingStr = `[${queryEmbedding.join(',')}]`;
    
    // Search for similar embeddings
    const searchResults = await sql`
      SELECT 
        e.content,
        e.metadata,
        d.filename,
        1 - (e.embedding <=> ${queryEmbeddingStr}::vector) as similarity
      FROM embeddings e
      JOIN documents d ON e.document_id = d.id
      ORDER BY e.embedding <=> ${queryEmbeddingStr}::vector
      LIMIT 5;
    `;
    
    // Build context from search results
    const context = searchResults.rows
      .map((row: any) => row.content)
      .join('\n\n');
    
    const systemPrompt = `You are a helpful assistant that answers questions based on the provided context from uploaded documents. 
    
Context from documents:
${context}

Answer the user's question based on the context above. If the context doesn't contain enough information to answer the question, say so. Be concise and accurate.`;

    const result = await streamText({
      model: openai('gpt-4o-mini'),
      system: systemPrompt,
      messages: messages,
    });
    
    return result.toDataStreamResponse();
  } catch (error) {
    console.error('Chat error:', error);
    return new Response('Failed to process chat request', { status: 500 });
  }
}
