// 左侧栏 Toggle 按钮
document.getElementById('toggleSidebar').addEventListener('click', () => {
    document.getElementById('leftBar').classList.toggle('collapsed');
});

// 右侧栏 Toggle 按钮
document.getElementById('toggleRightBar').addEventListener('click', () => {
    document.getElementById('rightBar').classList.toggle('collapsed');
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
    const table = document.getElementById("spreadsheet");
    table.innerHTML = ""; // 清空表格

    if (data.length === 0) {
        table.innerHTML = '<p>No Markdown files found.</p>';
        return;
    }

    // 获取用户选择的 YAML 可见性字段
    const visibleFields = getVisibleYamlFields();
    if (visibleFields.length === 0) {
        showTemporaryAlert("At least one YAML field must be selected.");
        return;
    }

    // 创建表头
    const headerRow = document.createElement("tr");
    visibleFields.forEach(header => {
        const th = document.createElement("th");

        // 转换首字母大写
        const formattedHeader = header.charAt(0).toUpperCase() + header.slice(1);
        th.textContent = formattedHeader;

        headerRow.appendChild(th);
    });
    table.appendChild(headerRow);

    // 创建表格内容
    data.forEach(file => {
        const row = document.createElement("tr");
        visibleFields.forEach(key => {
            row.appendChild(createCell(file.metadata[key] || ""));
        });
        table.appendChild(row);
    });
}

// 创建表格单元格
function createCell(text) {
    const td = document.createElement("td");
    td.textContent = text;
    return td;
}

// **解析所有 YAML 数据并创建筛选器**
function updateFilters(data) {
    const filterContainer = document.getElementById('filterContainer');
    filterContainer.innerHTML = '';

    const metadataMap = new Map();

    data.forEach(file => {
        Object.keys(file.metadata).forEach(key => {
            if (!metadataMap.has(key)) {
                metadataMap.set(key, new Set());
            }
            const value = file.metadata[key];
            if (Array.isArray(value)) {
                value.forEach(v => metadataMap.get(key).add(v));
            } else {
                metadataMap.get(key).add(value);
            }
        });
    });

    metadataMap.forEach((values, key) => {
        // ✅ Wrap each filter in a div for proper line break
        const filterWrapper = document.createElement('div');
        filterWrapper.classList.add('filter-item');  // ✅ Optional: Add class for styling
    
        const label = document.createElement('label');
        label.for = key;
        label.textContent = `${key}:`;  
        filterWrapper.appendChild(label);
    
        const select = document.createElement('select');
        select.id = `filter-${key}`;
        select.dataset.filterKey = key;
        select.innerHTML = '<option value="">-- Select --</option>';
    
        values.forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            select.appendChild(option);
        });
    
        select.addEventListener('change', applyFilters);
        filterWrapper.appendChild(select);
    
        // ✅ Append the wrapper to ensure each item is on a new line
        filterContainer.appendChild(filterWrapper);
    });
    
}

// **YAML 可见性控制**
function updateYamlVisibilityControls(data) {
    const yamlVisibilityContainer = document.getElementById('yamlVisibilityOptions');
    yamlVisibilityContainer.innerHTML = '';

    const metadataKeys = new Set();
    data.forEach(file => {
        Object.keys(file.metadata).forEach(key => metadataKeys.add(key));
    });

    metadataKeys.forEach(key => {
        const label = document.createElement('label');
        label.textContent = key;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = true;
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
    const visibleFields = getVisibleYamlFields();
    
    if (visibleFields.length === 0) {
        showTemporaryAlert("At least one YAML field must be selected.");
        return;
    }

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

// **监听 Reset Filters 按钮**
document.getElementById('resetFiltersButton').addEventListener('click', resetFilters);

function resetFilters() {
    document.querySelectorAll('#filterContainer select').forEach(select => select.value = "");

    const folderPath = document.getElementById('filePath').innerText.replace('Selected: ', '');
    if (!folderPath) return;

    window.electronAPI.readMarkdownFiles(folderPath).then(data => generateTable(data));
}

// **弹出临时警告**
function showTemporaryAlert(message) {
    const alertBox = document.createElement('div');
    alertBox.textContent = message;
    alertBox.style.position = 'fixed';
    alertBox.style.top = '20px';
    alertBox.style.left = '50%';
    alertBox.style.transform = 'translateX(-50%)';
    alertBox.style.backgroundColor = 'red';
    alertBox.style.color = 'white';
    alertBox.style.padding = '10px 20px';
    alertBox.style.borderRadius = '5px';
    alertBox.style.zIndex = '1000';
    document.body.appendChild(alertBox);

    setTimeout(() => {
        document.body.removeChild(alertBox);
    }, 2000);
}
