import pdf from 'pdf-parse';
import { generateEmbeddings } from './embeddings';

export interface Chunk {
  text: string;
  page?: number;
}

export async function processPDF(buffer: Buffer): Promise<Chunk[]> {
  const data = await pdf(buffer);
  
  // Split text into chunks (approximately 1000 characters each with overlap)
  const chunks: Chunk[] = [];
  const chunkSize = 1000;
  const overlap = 200;
  
  const text = data.text;
  let start = 0;
  
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    const chunkText = text.slice(start, end).trim();
    
    if (chunkText.length > 0) {
      chunks.push({
        text: chunkText,
      });
    }
    
    start = end - overlap;
  }
  
  return chunks;
}
