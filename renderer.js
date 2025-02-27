let currentFilePath = null;

// ✅ 选择文件夹，加载所有 Markdown 文件
document.getElementById('openFolder').addEventListener('click', async () => {
    const files = await window.electron.openFolder();
    const fileListContainer = document.getElementById('fileList');
    fileListContainer.innerHTML = '';

    files.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.classList.add('file-item');
        fileItem.textContent = file.name;
        fileItem.addEventListener('click', () => openFile(file.path));
        fileListContainer.appendChild(fileItem);
    });
});

// ✅ 打开 Markdown 文件
async function openFile(filePath) {
    const { content } = await window.electron.openFile(filePath);
    currentFilePath = filePath;
    document.getElementById('editor').value = content;
    document.getElementById('preview').innerHTML = marked.parse(content);
}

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
        currentFilePath = newFilePath;
    }
});