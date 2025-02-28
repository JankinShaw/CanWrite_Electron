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
  
  // 解析 YAML 结构并创建所有筛选器和可见性切换
  updateFilters(data);
  updateYamlVisibilityControls(data);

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

  // 获取用户选择的 YAML 可见性字段
  const visibleFields = getVisibleYamlFields();

  const headerRow = document.createElement('tr');
  ['Filename', ...visibleFields].forEach(header => {
      const th = document.createElement('th');
      th.textContent = header;
      headerRow.appendChild(th);
  });
  table.appendChild(headerRow);

  data.forEach(file => {
      const row = document.createElement('tr');
      row.appendChild(createCell(file.filename));
      visibleFields.forEach(key => {
          row.appendChild(createCell(file.metadata[key] || ""));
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

// **解析所有 YAML 数据并创建筛选器**
function updateFilters(data) {
  const filterContainer = document.getElementById('filterContainer');
  filterContainer.innerHTML = ''; // 清空旧筛选器

  const metadataMap = new Map(); // key: metadata 名称, value: Set(所有可能的值)

  // 遍历所有 Markdown 文件，提取 YAML 元数据
  data.forEach(file => {
      Object.keys(file.metadata).forEach(key => {
          if (!metadataMap.has(key)) {
              metadataMap.set(key, new Set());
          }
          const value = file.metadata[key];
          if (Array.isArray(value)) {
              value.forEach(v => metadataMap.get(key).add(v)); // 多个值展开
          } else {
              metadataMap.get(key).add(value);
          }
      });
  });

  // 遍历 metadataMap，为每个元数据字段创建一个筛选器
  metadataMap.forEach((values, key) => {
      const label = document.createElement('label');
      label.for = key;
      label.textContent = `Filter by ${key}:`;
      filterContainer.appendChild(label);

      const select = document.createElement('select');
      select.id = `filter-${key}`;
      select.dataset.filterKey = key;
      select.innerHTML = '<option value="">-- Select --</option>'; // 默认选项

      values.forEach(value => {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = value;
          select.appendChild(option);
      });

      select.addEventListener('change', applyFilters);
      filterContainer.appendChild(select);
  });
}

// **YAML 可见性控制**
function updateYamlVisibilityControls(data) {
  const yamlVisibilityContainer = document.getElementById('yamlVisibilityOptions');
  yamlVisibilityContainer.innerHTML = ''; // 清空旧选项

  const metadataKeys = new Set();
  data.forEach(file => {
      Object.keys(file.metadata).forEach(key => metadataKeys.add(key));
  });

  metadataKeys.forEach(key => {
      const label = document.createElement('label');
      label.textContent = key;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = true; // 默认所有 YAML 字段可见
      checkbox.dataset.yamlKey = key;
      checkbox.addEventListener('change', updateTableVisibility);

      label.prepend(checkbox);
      yamlVisibilityContainer.appendChild(label);
  });
}

// **获取当前可见的 YAML 字段**
function getVisibleYamlFields() {
  return Array.from(document.querySelectorAll('#yamlVisibilityOptions input[type="checkbox"]:checked'))
      .map(checkbox => checkbox.dataset.yamlKey);
}

// **更新表格可见性**
function updateTableVisibility() {
  const folderPath = document.getElementById('filePath').innerText.replace('Selected: ', '');
  if (!folderPath) return;

  window.electronAPI.readMarkdownFiles(folderPath).then(data => {
      generateTable(data);
  });
}

// **应用筛选逻辑**
function applyFilters() {
  const filters = document.querySelectorAll('#filterContainer select');
  const activeFilters = {};

  filters.forEach(select => {
      const key = select.dataset.filterKey;
      const value = select.value;
      if (value) {
          activeFilters[key] = value;
      }
  });

  const folderPath = document.getElementById('filePath').innerText.replace('Selected: ', '');
  if (!folderPath) return;

  window.electronAPI.readMarkdownFiles(folderPath).then(data => {
      let filteredData = data.filter(file => {
          return Object.keys(activeFilters).every(key => {
              const fileValue = file.metadata[key];
              return Array.isArray(fileValue) ? fileValue.includes(activeFilters[key]) : fileValue === activeFilters[key];
          });
      });
      generateTable(filteredData);
  });
}

// 监听 Reset Filters 按钮
document.getElementById('resetFiltersButton').addEventListener('click', resetFilters);

function resetFilters() {
    // 清空所有 select 筛选器
    document.querySelectorAll('#filterContainer select').forEach(select => {
        select.value = "";
    });

    // 重新加载所有 Markdown 数据
    const folderPath = document.getElementById('filePath').innerText.replace('Selected: ', '');
    if (!folderPath) return;

    window.electronAPI.readMarkdownFiles(folderPath).then(data => {
        generateTable(data);
    });
}
