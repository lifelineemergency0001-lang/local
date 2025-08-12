const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectFiles: () => ipcRenderer.invoke('select-files'),
  saveFile: (fileData, originalPath) => ipcRenderer.invoke('save-file', fileData, originalPath),
  getDocuments: () => ipcRenderer.invoke('get-documents'),
  updateDocumentContent: (id, content) => ipcRenderer.invoke('update-document-content', id, content),
  readFile: (filepath) => ipcRenderer.invoke('read-file', filepath),
  getAppPath: () => ipcRenderer.invoke('get-app-path')
});
