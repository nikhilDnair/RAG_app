import { PDFUpload } from '@/components/pdf-upload';
import { ChatInterface } from '@/components/chat-interface';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto py-8 px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            Second Brain
          </h1>
          <p className="text-muted-foreground">
            Upload PDFs and ask questions using RAG-powered AI
          </p>
        </div>
        
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <PDFUpload />
          </div>
          <div>
            <ChatInterface />
          </div>
        </div>
      </main>
    </div>
  );
}
