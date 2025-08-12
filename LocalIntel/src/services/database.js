// This file provides client-side database utilities
// The actual SQLite operations are handled in the Electron main process

export async function getDocuments() {
  try {
    const result = await window.electronAPI.getDocuments();
    return result;
  } catch (error) {
    console.error('Error getting documents:', error);
    return { success: false, error: error.message };
  }
}

export async function updateDocumentContent(id, content) {
  try {
    const result = await window.electronAPI.updateDocumentContent(id, content);
    return result;
  } catch (error) {
    console.error('Error updating document content:', error);
    return { success: false, error: error.message };
  }
}

export async function saveDocument(fileData, originalPath) {
  try {
    const result = await window.electronAPI.saveFile(fileData, originalPath);
    return result;
  } catch (error) {
    console.error('Error saving document:', error);
    return { success: false, error: error.message };
  }
}
