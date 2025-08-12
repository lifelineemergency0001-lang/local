import { vectorStore } from './vectorStore';

const OLLAMA_API_URL = 'http://localhost:11434';

export async function queryDocuments(question, documents) {
  try {
    // First, get relevant documents from vector store
    const relevantDocs = await vectorStore.queryDocuments(question, 5);
    
    // Prepare context from retrieved documents
    let context = '';
    const sources = [];
    
    if (relevantDocs.documents.length > 0) {
      relevantDocs.documents.forEach((doc, index) => {
        context += `Document ${index + 1}:\n${doc}\n\n`;
        
        // Add source information
        const metadata = relevantDocs.metadatas[index];
        if (metadata && metadata.document_id) {
          const sourceDoc = documents.find(d => d.id === metadata.document_id);
          if (sourceDoc && !sources.find(s => s.id === sourceDoc.id)) {
            sources.push({
              id: sourceDoc.id,
              filename: sourceDoc.filename
            });
          }
        }
      });
    } else {
      // Fallback: use all document content if vector store fails
      console.warn('No relevant documents found in vector store, using all documents');
      documents.forEach((doc, index) => {
        if (doc.content) {
          context += `Document ${index + 1} (${doc.filename}):\n${doc.content}\n\n`;
          sources.push({
            id: doc.id,
            filename: doc.filename
          });
        }
      });
    }

    if (!context.trim()) {
      throw new Error('No document content available for querying');
    }

    // Create prompt for the AI
    const prompt = `Based on the following documents, please answer the user's question. If the answer cannot be found in the documents, please say so clearly.

Documents:
${context}

Question: ${question}

Answer:`;

    // Query Ollama
    const response = await fetch(`${OLLAMA_API_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'mistral',
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
          max_tokens: 1000
        }
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    return {
      answer: result.response || 'No response from AI model',
      sources: sources
    };

  } catch (error) {
    console.error('AI service error:', error);
    
    if (error.message.includes('fetch')) {
      throw new Error('Cannot connect to Ollama. Please make sure Ollama is running with the Mistral model.');
    }
    
    throw error;
  }
}

// Function to check if Ollama is available
export async function checkOllamaStatus() {
  try {
    const response = await fetch(`${OLLAMA_API_URL}/api/tags`);
    return response.ok;
  } catch (error) {
    return false;
  }
}

// Function to initialize document in vector store
export async function indexDocument(document) {
  try {
    if (document.content && document.content.trim()) {
      await vectorStore.addDocument(
        document.id,
        document.content,
        {
          filename: document.filename,
          file_type: document.file_type,
          upload_date: document.upload_date
        }
      );
      console.log(`Document ${document.filename} indexed successfully`);
    }
  } catch (error) {
    console.error(`Error indexing document ${document.filename}:`, error);
    // Don't throw error to prevent breaking the app if vector store is not available
  }
}
