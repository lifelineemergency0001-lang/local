import React from 'react';

function ProgressBar({ filename, progress, status, error }) {
  const getStatusIcon = () => {
    switch (status) {
      case 'uploading':
        return 'fas fa-upload text-blue-500';
      case 'saving':
        return 'fas fa-save text-yellow-500';
      case 'processing':
        return 'fas fa-cog fa-spin text-purple-500';
      case 'completed':
        return 'fas fa-check-circle text-green-500';
      case 'error':
        return 'fas fa-exclamation-circle text-red-500';
      default:
        return 'fas fa-file text-gray-500';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'uploading':
        return 'Uploading...';
      case 'saving':
        return 'Saving file...';
      case 'processing':
        return 'Extracting text...';
      case 'completed':
        return 'Completed';
      case 'error':
        return `Error: ${error}`;
      default:
        return 'Pending';
    }
  };

  const getProgressColor = () => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      case 'processing':
        return 'bg-purple-500';
      default:
        return 'bg-blue-500';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
            <i className={getStatusIcon()}></i>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate max-w-xs">
              {filename}
            </p>
            <p className="text-xs text-gray-500 mt-1">{getStatusText()}</p>
          </div>
        </div>
        <div className="text-sm font-semibold text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
          {progress}%
        </div>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full transition-all duration-500 ease-out ${getProgressColor()}`}
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
}

export default ProgressBar;
