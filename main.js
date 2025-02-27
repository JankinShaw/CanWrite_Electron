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

// ✅ 选择文件夹并列出所有 Markdown 文件
ipcMain.handle('open-folder', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        title: '选择文件夹',
        properties: ['openDirectory']
    });

    if (filePaths.length > 0) {
        const folderPath = filePaths[0];
        const allFiles = getAllFiles(folderPath);
        return allFiles.map(filePath => ({
            path: filePath,
            name: path.relative(folderPath, filePath)
        }));
    }

    return [];
});

// ✅ 递归获取所有 Markdown 文件
function getAllFiles(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(getAllFiles(file)); // 递归子目录
        } else if (file.endsWith('.md')) {
            results.push(file);
        }
    });
    return results;
}

// ✅ 打开 Markdown 文件
ipcMain.handle('open-file', async (event, filePath) => {
    return {
        content: fs.readFileSync(filePath, 'utf-8')
    };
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
        return filePath;
    }

    return null;
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});