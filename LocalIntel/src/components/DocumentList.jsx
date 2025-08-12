import React, { useState } from 'react';

function DocumentList({ documents, onRefresh }) {
  const [sortBy, setSortBy] = useState('upload_date');
  const [sortOrder, setSortOrder] = useState('desc');

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getFileIcon = (fileType) => {
    switch (fileType.toLowerCase()) {
      case '.pdf':
        return 'fas fa-file-pdf text-red-500';
      case '.docx':
        return 'fas fa-file-word text-blue-500';
      case '.jpg':
      case '.jpeg':
      case '.png':
        return 'fas fa-file-image text-green-500';
      default:
        return 'fas fa-file text-gray-500';
    }
  };

  const sortedDocuments = [...documents].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];

    if (sortBy === 'upload_date') {
      aValue = new Date(aValue);
      bValue = new Date(bValue);
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Header */}
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Document Library</h2>
            <p className="text-sm text-gray-600">
              {documents.length} documents uploaded
            </p>
          </div>
          <button
            onClick={onRefresh}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <i className="fas fa-sync-alt mr-2"></i>
            Refresh
          </button>
        </div>
      </div>

      {/* Document List */}
      {documents.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <i className="fas fa-folder-open text-4xl text-gray-300 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No documents yet</h3>
          <p className="text-gray-500">Upload some documents to see them here.</p>
        </div>
      ) : (
        <div className="overflow-hidden">
          {/* Table Header */}
          <div className="bg-gray-50 px-6 py-3 border-b text-xs font-medium text-gray-500 uppercase tracking-wider">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-5">
                <button
                  onClick={() => handleSort('filename')}
                  className="flex items-center space-x-1 hover:text-gray-700"
                >
                  <span>Name</span>
                  {sortBy === 'filename' && (
                    <i className={`fas fa-chevron-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>
                  )}
                </button>
              </div>
              <div className="col-span-2">
                <button
                  onClick={() => handleSort('file_type')}
                  className="flex items-center space-x-1 hover:text-gray-700"
                >
                  <span>Type</span>
                  {sortBy === 'file_type' && (
                    <i className={`fas fa-chevron-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>
                  )}
                </button>
              </div>
              <div className="col-span-2">
                <button
                  onClick={() => handleSort('file_size')}
                  className="flex items-center space-x-1 hover:text-gray-700"
                >
                  <span>Size</span>
                  {sortBy === 'file_size' && (
                    <i className={`fas fa-chevron-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>
                  )}
                </button>
              </div>
              <div className="col-span-2">
                <button
                  onClick={() => handleSort('upload_date')}
                  className="flex items-center space-x-1 hover:text-gray-700"
                >
                  <span>Uploaded</span>
                  {sortBy === 'upload_date' && (
                    <i className={`fas fa-chevron-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>
                  )}
                </button>
              </div>
              <div className="col-span-1">Status</div>
            </div>
          </div>

          {/* Document Rows */}
          <div className="divide-y divide-gray-200">
            {sortedDocuments.map((document) => (
              <div key={document.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-5">
                    <div className="flex items-center space-x-3">
                      <i className={getFileIcon(document.file_type)}></i>
                      <div>
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {document.filename}
                        </p>
                        {document.content && (
                          <p className="text-xs text-gray-500 truncate max-w-md">
                            {document.content.substring(0, 100)}...
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {document.file_type.toUpperCase().replace('.', '')}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-sm text-gray-900">
                      {formatFileSize(document.file_size)}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-sm text-gray-500">
                      {formatDate(document.upload_date)}
                    </span>
                  </div>
                  <div className="col-span-1">
                    {document.processed ? (
                      <i className="fas fa-check-circle text-green-500" title="Processed"></i>
                    ) : (
                      <i className="fas fa-clock text-yellow-500" title="Processing"></i>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default DocumentList;
