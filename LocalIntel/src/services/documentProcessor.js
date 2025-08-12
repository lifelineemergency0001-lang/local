import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import Tesseract from 'tesseract.js';
import { indexDocument } from './aiService';

// Set worker path for PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

export async function processDocument(documentId, filepath, filename) {
  try {
    console.log('Processing document:', filename);
    
    const fileExtension = filename.toLowerCase().split('.').pop();
    let extractedText = '';

    // Read file data
    const fileResult = await window.electronAPI.readFile(filepath);
    if (!fileResult.success) {
      throw new Error('Failed to read file');
    }

    const fileData = new Uint8Array(fileResult.data);

    switch (fileExtension) {
      case 'pdf':
        extractedText = await extractTextFromPDF(fileData);
        break;
      case 'docx':
        extractedText = await extractTextFromWord(fileData);
        break;
      case 'jpg':
      case 'jpeg':
      case 'png':
        extractedText = await extractTextFromImage(fileData);
        break;
      default:
        throw new Error(`Unsupported file type: ${fileExtension}`);
    }

    // Update document with extracted content
    await window.electronAPI.updateDocumentContent(documentId, extractedText);
    
    // Index document in vector store for AI queries
    try {
      const document = { 
        id: documentId, 
        content: extractedText, 
        filename: filename,
        file_type: fileExtension,
        upload_date: new Date().toISOString()
      };
      await indexDocument(document);
      console.log('Document indexed in vector store:', filename);
    } catch (indexError) {
      console.warn('Failed to index document in vector store:', indexError.message);
      // Continue processing even if indexing fails
    }
    
    console.log('Document processed successfully:', filename);
    return extractedText;
    
  } catch (error) {
    console.error('Document processing error:', error);
    throw error;
  }
}

async function extractTextFromPDF(fileData) {
  try {
    const pdf = await pdfjsLib.getDocument({ data: fileData }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += pageText + '\n';
    }

    return fullText.trim();
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error('Failed to extract text from PDF');
  }
}

async function extractTextFromWord(fileData) {
  try {
    const arrayBuffer = fileData.buffer;
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (error) {
    console.error('Word extraction error:', error);
    throw new Error('Failed to extract text from Word document');
  }
}

async function extractTextFromImage(fileData) {
  try {
    // Convert Uint8Array to Blob
    const blob = new Blob([fileData]);
    
    // Create image URL
    const imageUrl = URL.createObjectURL(blob);
    
    try {
      const { data: { text } } = await Tesseract.recognize(
        imageUrl,
        'eng',
        {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
            }
          }
        }
      );
      
      // Clean up
      URL.revokeObjectURL(imageUrl);
      
      return text;
    } catch (ocrError) {
      URL.revokeObjectURL(imageUrl);
      throw ocrError;
    }
  } catch (error) {
    console.error('Image OCR error:', error);
    throw new Error('Failed to extract text from image');
  }
}
