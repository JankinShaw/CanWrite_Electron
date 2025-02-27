/* main.js */
const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow;

app.whenReady().then(() => {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('index.html');

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

/* preload.js */
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // 这里可以放置与主进程的通信接口
});

/* renderer.js */
console.log('Renderer process is running');

document.getElementById('content').innerText = 'Hello from Electron!';

/* index.html */
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Electron App</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <h1>Welcome to CanWrite App</h1>
    <p id="content"></p>
    <script src="renderer.js"></script>
</body>
</html>

/* styles.css */
body {
    font-family: Arial, sans-serif;
    text-align: center;
    margin: 20px;
}

h1 {
    color: #333;
}

/* package.json */
{
  "name": "canwrite-app",
  "version": "1.0.0",
  "description": "An Electron app for extracting insights from Markdown files",
  "main": "main.js",
  "scripts": {
    "start": "electron ."
  },
  "dependencies": {
    "electron": "^27.1.0"
  },
  "devDependencies": {},
  "keywords": [],
  "author": "",
  "license": "MIT"
}

/* .gitignore */
node_modules/
package-lock.json
.DS_Store
.gitignore

/* LICENSE.md */
MIT License

/* README.md */
# CanWrite App

This is an Electron-based application for extracting insights from Markdown files.

## Installation

```sh
npm install
```

## Usage

```sh
npm start