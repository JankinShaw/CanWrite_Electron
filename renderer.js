let currentFilePath = null; // 当前 Markdown 文件路径

// ✅ 打开 Markdown 文件
document.getElementById('openFile').addEventListener('click', async () => {
    const { filePath, content } = await window.electron.openFile();
    if (filePath) {
        currentFilePath = filePath; // 记录文件路径
        document.getElementById('editor').value = content;
        document.getElementById('preview').innerHTML = marked.parse(content);
    }
});

// ✅ 监听文本输入，实时更新预览
document.getElementById('editor').addEventListener('input', () => {
    const content = document.getElementById('editor').value;
    document.getElementById('preview').innerHTML = marked.parse(content);
});

// ✅ 保存到原文件
document.getElementById('saveFile').addEventListener('click', async () => {
    if (currentFilePath) {
        const content = document.getElementById('editor').value;
        await window.electron.saveFile(currentFilePath, content);
    } else {
        alert("请先打开一个文件！");
    }
});

// ✅ 另存为新文件
document.getElementById('saveAsFile').addEventListener('click', async () => {
    const content = document.getElementById('editor').value;
    const newFilePath = await window.electron.saveAsFile(content);
    if (newFilePath) {
        currentFilePath = newFilePath; // 更新当前文件路径
    }
});