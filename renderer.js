let currentFilePath = null;

// 选择文件夹，加载所有 Markdown 文件
document.getElementById('openFolder').addEventListener('click', async () => {
    const files = await window.electron.openFolder();
    const fileTreeContainer = document.getElementById('fileTree');
    fileTreeContainer.innerHTML = '';

    files.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.classList.add('file-item');
        fileItem.textContent = file.name;
        fileItem.addEventListener('click', () => openFile(file.path));
        fileTreeContainer.appendChild(fileItem);
    });
});

// 打开 Markdown 文件
async function openFile(filePath) {
    const { content } = await window.electron.openFile(filePath);
    currentFilePath = filePath;
    document.getElementById('editor').value = content;
    document.getElementById('preview').innerHTML = marked.parse(content);
}

// 监听文本输入，实时更新预览
document.getElementById('editor').addEventListener('input', () => {
    const content = document.getElementById('editor').value;
    document.getElementById('preview').innerHTML = marked.parse(content);
});