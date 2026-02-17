import { put } from '@vercel/blob';
import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { processPDF } from '@/lib/pdf-processor';
import { generateEmbeddings } from '@/lib/embeddings';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    
    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Only PDF files are supported' }, { status: 400 });
    }
    
    // Upload to Vercel Blob
    const blob = await put(file.name, file, {
      access: 'public',
    });
    
    // Read file buffer for processing
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Process PDF and create chunks
    const chunks = await processPDF(buffer);
    
    // Generate embeddings for all chunks
    const texts = chunks.map(chunk => chunk.text);
    const embeddings = await generateEmbeddings(texts);
    
    // Save document to database
    const documentResult = await sql`
      INSERT INTO documents (filename, blob_url)
      VALUES (${file.name}, ${blob.url})
      RETURNING id;
    `;
    
    const documentId = documentResult.rows[0].id;
    
    // Save embeddings to database
    for (let i = 0; i < chunks.length; i++) {
      const embeddingStr = `[${embeddings[i].join(',')}]`;
      await sql`
        INSERT INTO embeddings (document_id, content, embedding, metadata)
        VALUES (
          ${documentId},
          ${chunks[i].text},
          ${embeddingStr}::vector,
          ${JSON.stringify({ page: chunks[i].page || null })}
        );
      `;
    }
    
    return NextResponse.json({
      success: true,
      documentId,
      filename: file.name,
      chunksCount: chunks.length,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload and process file' },
      { status: 500 }
    );
  }
}
