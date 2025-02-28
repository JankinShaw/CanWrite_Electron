document.getElementById('toggleSidebar').addEventListener('click', () => {
  document.getElementById('leftBar').classList.toggle('collapsed');
});

document.getElementById('spreadsheetButton').addEventListener('click', () => {
  setActiveFunction('spreadsheet');
});

document.getElementById('loadButton').addEventListener('click', async () => {
  const folderPath = await window.electronAPI.selectDirectory();
  if (!folderPath) return;

  document.getElementById('filePath').innerText = `Selected: ${folderPath}`;

  const folderStructure = await window.electronAPI.readFolderStructure(folderPath);
  generateSidebar(folderStructure);

  const data = await window.electronAPI.readMarkdownFiles(folderPath);
  
  // 解析所有 Markdown 文件的 tags 并填充筛选器
  updateTagFilter(data);

  generateTable(data);
});

// 设置可见的页面区域
function setActiveFunction(func) {
  document.getElementById('spreadsheetSection').style.display = func === 'spreadsheet' ? 'block' : 'none';
}

// 生成文件夹侧边栏
function generateSidebar(structure, parentElement = document.getElementById('folderStructure')) {
  parentElement.innerHTML = '';

  structure.forEach(item => {
      const entry = document.createElement('div');
      entry.textContent = item.name;
      entry.classList.add(item.type);
      entry.addEventListener('mouseenter', () => entry.classList.add('hover'));
      entry.addEventListener('mouseleave', () => entry.classList.remove('hover'));

      parentElement.appendChild(entry);
      if (item.type === 'folder') {
          const subFolder = document.createElement('div');
          subFolder.classList.add('sub-folder');
          parentElement.appendChild(subFolder);
          generateSidebar(item.children, subFolder);
      }
  });
}

// 生成表格数据
function generateTable(data) {
  const table = document.getElementById('spreadsheet');
  table.innerHTML = '';

  if (data.length === 0) {
      table.innerHTML = '<p>No Markdown files found.</p>';
      return;
  }

  const headerRow = document.createElement('tr');
  ['Filename', ...Object.keys(data[0].metadata)].forEach(header => {
      const th = document.createElement('th');
      th.textContent = header;
      headerRow.appendChild(th);
  });
  table.appendChild(headerRow);

  data.forEach(file => {
      const row = document.createElement('tr');
      row.appendChild(createCell(file.filename));
      Object.keys(file.metadata).forEach(key => {
          row.appendChild(createCell(file.metadata[key]));
      });
      table.appendChild(row);
  });
}

// 创建表格单元格
function createCell(text) {
  const td = document.createElement('td');
  td.textContent = text;
  return td;
}

// 解析所有 tags 并填充筛选器
function updateTagFilter(data) {
  const tagSet = new Set();

  // 遍历所有 Markdown 文件，提取 YAML 中的 tags
  data.forEach(file => {
      if (file.metadata.tags && Array.isArray(file.metadata.tags)) {
          file.metadata.tags.forEach(tag => tagSet.add(tag));
      }
  });

  const tagFilter = document.getElementById('tagFilter');
  tagFilter.innerHTML = '<option value="">-- Select Tag --</option>';

  tagSet.forEach(tag => {
      const option = document.createElement('option');
      option.value = tag;
      option.textContent = tag;
      tagFilter.appendChild(option);
  });

  // 添加事件监听器：当用户选择 tag 时，过滤 Markdown 文件
  tagFilter.addEventListener('change', async (event) => {
      const selectedTag = event.target.value;
      if (!selectedTag) {
          generateTable(data);
          return;
      }

      // 过滤出包含该 tag 的 Markdown 文件
      const filteredData = data.filter(file => file.metadata.tags && file.metadata.tags.includes(selectedTag));
      generateTable(filteredData);
  });
}
