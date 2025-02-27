
/* preload.js */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  readMarkdownFiles: (folderPath) => ipcRenderer.invoke('read-markdown-files', folderPath)
});