import { ChromaClient } from 'chromadb';

class VectorStore {
  constructor() {
    this.client = null;
    this.collection = null;
    this.isInitialized = false;
  }

  async initialize() {
    try {
      // Initialize Chroma client
      this.client = new ChromaClient({
        path: "http://localhost:8000" // Default Chroma server
      });

      // Get or create collection
      try {
        this.collection = await this.client.getCollection({
          name: "document_embeddings"
        });
      } catch (error) {
        // Collection doesn't exist, create it
        this.collection = await this.client.createCollection({
          name: "document_embeddings",
          metadata: { description: "Document embeddings for AI assistant" }
        });
      }

      this.isInitialized = true;
      console.log('Vector store initialized successfully');
    } catch (error) {
      console.error('Vector store initialization error:', error);
      throw new Error('Failed to initialize vector store. Make sure Chroma is running on localhost:8000');
    }
  }

  async addDocument(documentId, content, metadata = {}) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      // Split content into chunks for better retrieval
      const chunks = this.splitTextIntoChunks(content, 1000, 200);
      
      const documents = [];
      const metadatas = [];
      const ids = [];

      chunks.forEach((chunk, index) => {
        documents.push(chunk);
        metadatas.push({
          document_id: documentId,
          chunk_index: index,
          ...metadata
        });
        ids.push(`${documentId}_chunk_${index}`);
      });

      await this.collection.add({
        documents: documents,
        metadatas: metadatas,
        ids: ids
      });

      console.log(`Added ${chunks.length} chunks for document ${documentId}`);
    } catch (error) {
      console.error('Error adding document to vector store:', error);
      throw error;
    }
  }

  async queryDocuments(queryText, nResults = 5) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const results = await this.collection.query({
        queryTexts: [queryText],
        nResults: nResults
      });

      return {
        documents: results.documents[0] || [],
        metadatas: results.metadatas[0] || [],
        distances: results.distances[0] || []
      };
    } catch (error) {
      console.error('Error querying vector store:', error);
      throw error;
    }
  }

  splitTextIntoChunks(text, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    let start = 0;

    while (start < text.length) {
      let end = start + chunkSize;
      
      // Try to break at a sentence or word boundary
      if (end < text.length) {
        const lastPeriod = text.lastIndexOf('.', end);
        const lastNewline = text.lastIndexOf('\n', end);
        const lastSpace = text.lastIndexOf(' ', end);
        
        const boundary = Math.max(lastPeriod, lastNewline, lastSpace);
        if (boundary > start + chunkSize * 0.5) {
          end = boundary + 1;
        }
      }

      const chunk = text.substring(start, end).trim();
      if (chunk.length > 0) {
        chunks.push(chunk);
      }

      start = end - overlap;
      if (start < 0) start = 0;
    }

    return chunks;
  }
}

export const vectorStore = new VectorStore();
