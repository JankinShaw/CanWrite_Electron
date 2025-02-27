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

// 选择文件夹并列出 Markdown 文件
ipcMain.handle('open-folder', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        title: '选择文件夹',
        properties: ['openDirectory']
    });

    if (filePaths.length > 0) {
        const folderPath = filePaths[0];
        const allFiles = fs.readdirSync(folderPath)
            .filter(file => file.endsWith('.md'))
            .map(file => ({
                path: path.join(folderPath, file),
                name: file
            }));
        return allFiles;
    }

    return [];
});

// 打开 Markdown 文件
ipcMain.handle('open-file', async (event, filePath) => {
    return {
        content: fs.readFileSync(filePath, 'utf-8')
    };
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});