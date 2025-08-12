import React, { useState, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import ChatInterface from './components/ChatInterface';
import DocumentList from './components/DocumentList';

function App() {
  const [documents, setDocuments] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [view, setView] = useState('main');
  const [userName, setUserName] = useState('User');

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const result = await window.electronAPI.getDocuments();
      if (result.success) {
        setDocuments(result.documents);
      }
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const handleDocumentProcessed = () => {
    loadDocuments();
  };

  const getDocumentSummary = () => {
    const types = {};
    documents.forEach(doc => {
      const type = doc.file_type.replace('.', '').toUpperCase();
      types[type] = (types[type] || 0) + 1;
    });
    return Object.entries(types).map(([type, count]) => `${count} ${type} file${count > 1 ? 's' : ''}`);
  };

  if (view === 'chat') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <ChatInterface 
          documents={documents} 
          onBack={() => setView('main')} 
          userName={userName}
        />
      </div>
    );
  }

  if (view === 'documents') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="mb-6">
            <button
              onClick={() => setView('main')}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Back to Main
            </button>
          </div>
          <DocumentList 
            documents={documents} 
            onRefresh={loadDocuments}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="px-4 py-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-3 mb-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <i className="fas fa-robot text-white text-lg"></i>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">AI Document Assistant</h1>
          </div>
          <p className="text-gray-600">Upload, process, and chat with your documents using local AI</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 pb-8">
        {/* Welcome Message */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Hi {userName}, what do you want to ask?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Upload your documents and start asking intelligent questions about their content
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Chat Button */}
          <button
            onClick={() => setView('chat')}
            disabled={documents.length === 0}
            className="group relative overflow-hidden bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                <i className="fas fa-comments text-blue-600 text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Chat with Documents</h3>
              <p className="text-gray-600">
                {documents.length === 0 
                  ? 'Upload documents first to start chatting'
                  : `Ask questions about your ${documents.length} document${documents.length > 1 ? 's' : ''}`
                }
              </p>
            </div>
          </button>

          {/* Documents Library Button */}
          <button
            onClick={() => setView('documents')}
            className="group relative overflow-hidden bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-200 transition-colors">
                <i className="fas fa-folder-open text-green-600 text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Document Library</h3>
              <p className="text-gray-600">
                {documents.length === 0 
                  ? 'No documents uploaded yet'
                  : `View and manage your ${documents.length} document${documents.length > 1 ? 's' : ''}`
                }
              </p>
            </div>
          </button>
        </div>

        {/* Document Summary */}
        {documents.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Documents</h3>
            <div className="flex flex-wrap gap-3">
              {getDocumentSummary().map((summary, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                >
                  <i className="fas fa-file mr-2"></i>
                  {summary}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* File Upload Area */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Upload Documents</h3>
            <p className="text-gray-600">Drag and drop files or click to select</p>
          </div>
          <div className="p-6">
            <FileUpload 
              onDocumentProcessed={handleDocumentProcessed}
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
            />
          </div>
        </div>

        {/* Suggestions */}
        <div className="mt-12 text-center">
          <h4 className="text-lg font-semibold text-gray-900 mb-6">What you can do:</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <i className="fas fa-upload text-blue-600 text-2xl mb-3"></i>
              <h5 className="font-medium text-gray-900 mb-2">Upload Files</h5>
              <p className="text-sm text-gray-600">PDF, Word documents, and images with OCR support</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <i className="fas fa-search text-purple-600 text-2xl mb-3"></i>
              <h5 className="font-medium text-gray-900 mb-2">Smart Search</h5>
              <p className="text-sm text-gray-600">AI-powered semantic search across all documents</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <i className="fas fa-brain text-green-600 text-2xl mb-3"></i>
              <h5 className="font-medium text-gray-900 mb-2">AI Analysis</h5>
              <p className="text-sm text-gray-600">Get insights and answers from your content</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-gray-200 bg-white/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center text-sm text-gray-500">
            <span>Powered by Ollama + Mistral</span>
            <span>Local AI • Secure • Private</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
