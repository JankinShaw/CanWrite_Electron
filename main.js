const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1000,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

// ✅ 处理 "打开文件" 事件
ipcMain.handle('open-file', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        title: '选择 Markdown 文件',
        filters: [{ name: 'Markdown Files', extensions: ['md'] }],
        properties: ['openFile']
    });

    if (filePaths.length > 0) {
        return fs.readFileSync(filePaths[0], 'utf-8');
    }

    return null;
});

// ✅ 处理 "保存文件" 事件
ipcMain.handle('save-file', async (event, content) => {
    const { filePath } = await dialog.showSaveDialog({
        title: '保存 Markdown 文件',
        filters: [{ name: 'Markdown Files', extensions: ['md'] }]
    });

    if (filePath) {
        fs.writeFileSync(filePath, content, 'utf-8');
        return true;
    }

    return false;
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});