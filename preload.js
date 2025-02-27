const { contextBridge, ipcRenderer } = require('electron');

// ✅ 让前端可以调用 Electron API
contextBridge.exposeInMainWorld('electron', {
    openFile: async () => await ipcRenderer.invoke('open-file'),
    saveFile: async (content) => await ipcRenderer.invoke('save-file', content)
});

// ✅ 确保 `process.versions` 可用
window.addEventListener('DOMContentLoaded', () => {
    const replaceText = (selector, text) => {
        const element = document.getElementById(selector);
        if (element) element.innerText = text;
    };

    for (const type of ['chrome', 'node', 'electron']) {
        replaceText(`${type}-version`, process.versions[type]);
    }
});