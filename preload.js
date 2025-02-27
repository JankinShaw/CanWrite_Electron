const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    openFolder: async () => await ipcRenderer.invoke('open-folder'),
    openFile: async (filePath) => await ipcRenderer.invoke('open-file', filePath),
    saveFile: async (filePath, content) => await ipcRenderer.invoke('save-file', filePath, content),
    saveAsFile: async (content) => await ipcRenderer.invoke('save-as-file', content)
});