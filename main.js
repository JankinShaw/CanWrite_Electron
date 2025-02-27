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
        return {
            filePath: filePaths[0],
            content: fs.readFileSync(filePaths[0], 'utf-8')
        };
    }
    return { filePath: null, content: "" };
});

// ✅ 处理 "保存到原文件" 事件
ipcMain.handle('save-file', async (event, filePath, content) => {
    if (filePath) {
        fs.writeFileSync(filePath, content, 'utf-8');
        return true;
    }
    return false;
});

// ✅ 处理 "另存为新文件" 事件
ipcMain.handle('save-as-file', async (event, content) => {
    const { filePath } = await dialog.showSaveDialog({
        title: '另存为...',
        filters: [{ name: 'Markdown Files', extensions: ['md'] }]
    });

    if (filePath) {
        fs.writeFileSync(filePath, content, 'utf-8');
        return filePath; // 返回新文件路径
    }

    return null;
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});