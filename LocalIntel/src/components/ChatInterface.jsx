import React, { useState, useRef, useEffect } from 'react';
import { queryDocuments } from '../services/aiService';

function ChatInterface({ documents, onBack, userName = 'User' }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'system',
      content: 'Hello! I can help you find information in your uploaded documents. Ask me anything about the content you\'ve uploaded.',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await queryDocuments(input.trim(), documents);
      
      const aiMessage = {
        id: Date.now() + 1,
        type: 'assistant',
        content: response.answer,
        sources: response.sources || [],
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Query error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'error',
        content: 'Sorry, I encountered an error while processing your question. Please make sure Ollama is running with the Mistral model.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const formatTimestamp = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Chat Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <i className="fas fa-arrow-left"></i>
                <span>Back</span>
              </button>
            )}
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Chat with {userName}</h1>
              <p className="text-sm text-gray-600">
                {documents.length} document{documents.length !== 1 ? 's' : ''} available • AI Ready
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-gray-600 font-medium">Ollama Connected</span>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-3xl rounded-lg p-4 ${
                message.type === 'user'
                  ? 'bg-blue-600 text-white'
                  : message.type === 'error'
                  ? 'bg-red-50 border border-red-200'
                  : 'bg-gray-50 border'
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <i
                    className={`${
                      message.type === 'user'
                        ? 'fas fa-user text-white'
                        : message.type === 'error'
                        ? 'fas fa-exclamation-triangle text-red-500'
                        : message.type === 'system'
                        ? 'fas fa-robot text-blue-500'
                        : 'fas fa-robot text-purple-500'
                    }`}
                  ></i>
                </div>
                <div className="flex-1">
                  <div
                    className={`prose prose-sm max-w-none ${
                      message.type === 'user' ? 'prose-invert' : ''
                    }`}
                  >
                    <p className="mb-2 whitespace-pre-wrap">{message.content}</p>
                  </div>
                  
                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-xs font-medium text-gray-600 mb-2">Sources:</p>
                      <div className="space-y-1">
                        {message.sources.map((source, index) => (
                          <div key={index} className="text-xs text-gray-500 bg-white rounded p-2">
                            <i className="fas fa-file-alt mr-1"></i>
                            {source.filename}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-2">
                    <span
                      className={`text-xs ${
                        message.type === 'user' ? 'text-blue-200' : 'text-gray-500'
                      }`}
                    >
                      {formatTimestamp(message.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-50 border rounded-lg p-4 max-w-xs">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <i className="fas fa-robot text-purple-500"></i>
                </div>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white/80 backdrop-blur-sm border-t border-gray-200 px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="relative">
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  documents.length === 0
                    ? "Upload some documents first to start asking questions..."
                    : "Ask a question about your documents..."
                }
                disabled={isLoading || documents.length === 0}
                className="block w-full px-6 py-4 pr-16 text-lg border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500 shadow-lg"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading || documents.length === 0}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 inline-flex items-center justify-center w-12 h-12 border border-transparent text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors"
              >
                {isLoading ? (
                  <i className="fas fa-spinner fa-spin text-lg"></i>
                ) : (
                  <i className="fas fa-paper-plane text-lg"></i>
                )}
              </button>
            </div>
          </form>
          
          {documents.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-xs text-gray-500">Available documents:</span>
              {documents.slice(0, 3).map((doc, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  <i className="fas fa-file mr-1"></i>
                  {doc.filename.length > 20 ? doc.filename.substring(0, 20) + '...' : doc.filename}
                </span>
              ))}
              {documents.length > 3 && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                  +{documents.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatInterface;
