import React, { useState, useCallback } from 'react';
import ProgressBar from './ProgressBar';
import { processDocument } from '../services/documentProcessor';

function FileUpload({ onDocumentProcessed, isProcessing, setIsProcessing }) {
  const [uploadProgress, setUploadProgress] = useState({});
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = useCallback(async (files) => {
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    const fileArray = Array.from(files);

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      const fileId = `${file.name}_${Date.now()}_${i}`;

      try {
        // Initialize progress
        setUploadProgress(prev => ({
          ...prev,
          [fileId]: { progress: 0, status: 'uploading', filename: file.name }
        }));

        // Read file
        const arrayBuffer = await file.arrayBuffer();
        const fileData = new Uint8Array(arrayBuffer);

        // Update progress
        setUploadProgress(prev => ({
          ...prev,
          [fileId]: { ...prev[fileId], progress: 25, status: 'saving' }
        }));

        // Save file
        const saveResult = await window.electronAPI.saveFile(fileData, file.name);
        if (!saveResult.success) {
          throw new Error(saveResult.error);
        }

        // Update progress
        setUploadProgress(prev => ({
          ...prev,
          [fileId]: { ...prev[fileId], progress: 50, status: 'processing' }
        }));

        // Process document (extract text)
        await processDocument(saveResult.id, saveResult.filepath, file.name);

        // Update progress
        setUploadProgress(prev => ({
          ...prev,
          [fileId]: { ...prev[fileId], progress: 100, status: 'completed' }
        }));

        // Remove from progress after delay
        setTimeout(() => {
          setUploadProgress(prev => {
            const newProgress = { ...prev };
            delete newProgress[fileId];
            return newProgress;
          });
        }, 2000);

      } catch (error) {
        console.error('File processing error:', error);
        setUploadProgress(prev => ({
          ...prev,
          [fileId]: { ...prev[fileId], progress: 0, status: 'error', error: error.message }
        }));
      }
    }

    setIsProcessing(false);
    onDocumentProcessed();
  }, [onDocumentProcessed, setIsProcessing]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    handleFiles(files);
  }, [handleFiles]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  const handleFileSelect = async () => {
    try {
      const result = await window.electronAPI.selectFiles();
      if (!result.canceled && result.filePaths) {
        // Read selected files
        const files = [];
        for (const filepath of result.filePaths) {
          const fileResult = await window.electronAPI.readFile(filepath);
          if (fileResult.success) {
            const filename = filepath.split(/[\\/]/).pop();
            const arrayBuffer = new Uint8Array(fileResult.data).buffer;
            const file = new File([arrayBuffer], filename);
            files.push(file);
          }
        }
        handleFiles(files);
      }
    } catch (error) {
      console.error('File selection error:', error);
    }
  };

  const progressEntries = Object.entries(uploadProgress);

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
          dragActive
            ? 'border-blue-500 bg-blue-50 scale-[1.02]'
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
              <i className="fas fa-cloud-upload-alt text-3xl text-blue-600"></i>
            </div>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Drop files here or click to select
            </h3>
            <p className="text-gray-600 mb-4">
              Supports PDF, Word (.docx), and images (.jpg, .png)
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                <i className="fas fa-file-pdf mr-1"></i>PDF
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                <i className="fas fa-file-word mr-1"></i>DOCX
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <i className="fas fa-file-image mr-1"></i>Images
              </span>
            </div>
          </div>
          <button
            onClick={handleFileSelect}
            disabled={isProcessing}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg hover:shadow-xl"
          >
            <i className="fas fa-folder-open mr-3"></i>
            Choose Files
          </button>
        </div>
      </div>

      {/* Progress Section */}
      {progressEntries.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Processing Files</h3>
          <div className="space-y-3">
            {progressEntries.map(([fileId, progress]) => (
              <ProgressBar
                key={fileId}
                filename={progress.filename}
                progress={progress.progress}
                status={progress.status}
                error={progress.error}
              />
            ))}
          </div>
        </div>
      )}

      {/* Info Section */}
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex items-start">
          <i className="fas fa-info-circle text-blue-400 mt-1 mr-3"></i>
          <div>
            <h4 className="text-sm font-medium text-blue-800">How it works</h4>
            <ul className="text-sm text-blue-700 mt-1 space-y-1">
              <li>• Upload your documents (PDF, Word, or images)</li>
              <li>• Text is automatically extracted using AI</li>
              <li>• Documents are indexed for intelligent search</li>
              <li>• Ask questions about your documents in the Chat tab</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FileUpload;
