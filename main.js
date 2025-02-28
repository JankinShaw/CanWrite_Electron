const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { parseMarkdown } = require('./utils');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false
    }
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('select-directory', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({ properties: ['openDirectory'] });
  if (canceled) return null;
  return filePaths[0];
});

ipcMain.handle('read-folder-structure', async (_, folderPath) => {
  function getFolderStructure(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).map(entry => {
      const fullPath = path.join(dir, entry.name);
      return entry.isDirectory() ? { name: entry.name, type: 'folder', children: getFolderStructure(fullPath) } : { name: entry.name, type: 'file' };
    });
  }
  return getFolderStructure(folderPath);
});

ipcMain.handle('read-markdown-files', async (_, folderPath) => {
  function getAllMarkdownFiles(dir) {
    let results = [];
    fs.readdirSync(dir, { withFileTypes: true }).forEach(entry => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results = results.concat(getAllMarkdownFiles(fullPath));
      } else if (entry.isFile() && fullPath.endsWith('.md')) {
        results.push(fullPath);
      }
    });
    return results;
  }

  const files = getAllMarkdownFiles(folderPath);
  return files.map(filePath => ({ filename: path.basename(filePath), ...parseMarkdown(filePath) }));
});

ipcMain.handle('filter-by-tag', async (_, folderPath, selectedTag) => {
  const files = await ipcMain.handle('read-markdown-files', null, folderPath);
  const filteredFiles = files.filter(file => file.metadata.tags && file.metadata.tags.includes(selectedTag));
  return filteredFiles;
});

