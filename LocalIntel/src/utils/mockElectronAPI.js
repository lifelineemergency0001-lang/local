// Mock Electron API for browser testing
const mockDocuments = [
  {
    id: 1,
    filename: 'sample-document.pdf',
    filepath: '/mock/path/sample-document.pdf',
    content: 'This is a sample PDF document content for testing purposes.',
    file_type: '.pdf',
    upload_date: new Date().toISOString(),
    file_size: 1024 * 1024,
    processed: true
  },
  {
    id: 2,
    filename: 'report.docx',
    filepath: '/mock/path/report.docx',
    content: 'This is a sample Word document with various content for AI analysis.',
    file_type: '.docx',
    upload_date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    file_size: 512 * 1024,
    processed: true
  }
];

export const mockElectronAPI = {
  selectFiles: async () => {
    return {
      canceled: false,
      filePaths: ['/mock/path/selected-file.pdf']
    };
  },

  saveFile: async (fileData, originalPath) => {
    console.log('Mock: Saving file', originalPath);
    const filename = originalPath.split('/').pop() || 'unknown-file';
    const newId = mockDocuments.length + 1;
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      success: true,
      id: newId,
      filepath: `/mock/path/${Date.now()}_${filename}`,
      filename: filename
    };
  },

  getDocuments: async () => {
    console.log('Mock: Getting documents');
    await new Promise(resolve => setTimeout(resolve, 200));
    return {
      success: true,
      documents: mockDocuments
    };
  },

  updateDocumentContent: async (id, content) => {
    console.log('Mock: Updating document content', id);
    const doc = mockDocuments.find(d => d.id === id);
    if (doc) {
      doc.content = content;
      doc.processed = true;
    }
    return { success: true };
  },

  readFile: async (filepath) => {
    console.log('Mock: Reading file', filepath);
    await new Promise(resolve => setTimeout(resolve, 500));
    // Return mock file data
    const mockData = new Uint8Array([80, 68, 70, 45]); // PDF header bytes
    return {
      success: true,
      data: Array.from(mockData)
    };
  },

  getAppPath: async () => {
    return '/mock/app/path';
  }
};

// Set up mock API if Electron API is not available
export function setupMockElectronAPI() {
  if (typeof window !== 'undefined' && !window.electronAPI) {
    console.log('Setting up mock Electron API for browser testing');
    window.electronAPI = mockElectronAPI;
  }
}