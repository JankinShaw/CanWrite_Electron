/**
 * This file is loaded via the <script> tag in the index.html file and will
 * be executed in the renderer process for that window. No Node.js APIs are
 * available in this process because `nodeIntegration` is turned off and
 * `contextIsolation` is turned on. Use the contextBridge API in `preload.js`
 * to expose Node.js functionality from the main process.
 */
document.getElementById('openFile').addEventListener('click', async () => {
    const fileContent = await window.electron.openFile();
    if (fileContent) {
        document.getElementById('editor').value = fileContent;
        document.getElementById('preview').innerHTML = marked.parse(fileContent);
    }
});

// ✅ 让 Markdown 预览实时更新
document.getElementById('editor').addEventListener('input', () => {
    const content = document.getElementById('editor').value;
    document.getElementById('preview').innerHTML = marked.parse(content);
});

// ✅ 保存功能
document.getElementById('saveFile').addEventListener('click', async () => {
    const content = document.getElementById('editor').value;
    await window.electron.saveFile(content);
});