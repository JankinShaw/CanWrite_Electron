const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  readFolderStructure: (folderPath) => ipcRenderer.invoke('read-folder-structure', folderPath),
  readMarkdownFiles: (folderPath) => ipcRenderer.invoke('read-markdown-files', folderPath)
});