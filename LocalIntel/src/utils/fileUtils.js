export function validateFileType(filename) {
  const allowedExtensions = ['.pdf', '.docx', '.jpg', '.jpeg', '.png'];
  const extension = filename.toLowerCase().split('.').pop();
  return allowedExtensions.includes(`.${extension}`);
}

export function getFileIcon(filename) {
  const extension = filename.toLowerCase().split('.').pop();
  
  switch (extension) {
    case 'pdf':
      return 'fas fa-file-pdf text-red-500';
    case 'docx':
      return 'fas fa-file-word text-blue-500';
    case 'jpg':
    case 'jpeg':
    case 'png':
      return 'fas fa-file-image text-green-500';
    default:
      return 'fas fa-file text-gray-500';
  }
}

export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

export function truncateText(text, maxLength = 100) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

export function sanitizeFilename(filename) {
  // Remove or replace invalid characters for file names
  return filename.replace(/[<>:"/\\|?*]/g, '_').replace(/\s+/g, '_');
}
