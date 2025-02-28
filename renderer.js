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
    parentElement.innerHTML = ''; // 清空父元素内容

    structure.forEach(item => {
        if (item.type === 'folder') {
            // 为文件夹创建标题（大写）
            const folderHeading = document.createElement('div');
            folderHeading.textContent = item.name.toUpperCase(); // 转换为大写
            folderHeading.classList.add('folder-heading'); // 添加样式类

            parentElement.appendChild(folderHeading);

            // 为文件夹创建子容器，放置文件和子文件夹
            const folderContent = document.createElement('div');
            folderContent.classList.add('folder-content'); // 添加样式类，用于缩进
            parentElement.appendChild(folderContent);

            // 递归生成子项（子文件夹和文件）
            if (item.children && item.children.length > 0) {
                generateSidebar(item.children, folderContent);
            }
        } else if (item.type === 'file') {
            // 为文件创建子项
            const fileItem = document.createElement('div');
            fileItem.textContent = item.name; // 文件名保持原样
            fileItem.classList.add('file-item'); // 添加样式类
            fileItem.addEventListener('mouseenter', () => fileItem.classList.add('hover'));
            fileItem.addEventListener('mouseleave', () => fileItem.classList.remove('hover'));

            parentElement.appendChild(fileItem);
        }
    });
}

// 生成表格数据

// 生成表格数据
// 生成表格数据
function generateTable(data) {
    const table = document.getElementById("spreadsheet");
    table.innerHTML = "";

    if (data.length === 0) {
        table.innerHTML = '<p>No Markdown files found.</p>';
        return;
    }

    const visibleFields = getVisibleYamlFields();
    if (visibleFields.length === 0) {
        showTemporaryAlert("At least one YAML field must be selected.");
        return;
    }

    const headerRow = document.createElement("tr");
    headerRow.style.backgroundColor = "#f0f0f0"; // 表头使用固定的浅灰色
    visibleFields.forEach((header) => {
        const th = document.createElement("th");
        th.textContent = header.charAt(0).toUpperCase() + header.slice(1);
        headerRow.appendChild(th);
    });
    table.appendChild(headerRow);

    data.forEach((file, rowIndex) => {
        const row = document.createElement("tr");
        row.style.backgroundColor = rowIndex % 2 === 0 ? "#ffffff" : "#f9f9f9"; // 纯粹隔行交替颜色

        visibleFields.forEach((key) => {
            const cell = createCell(file.metadata[key] || "");
            row.appendChild(cell);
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
// **解析所有 YAML 数据并创建筛选器** (modified for multi-select)
function updateFilters(data) {
    const filterContainer = document.getElementById('filterContainer');
    filterContainer.innerHTML = ''; // 清空筛选器容器

    const metadataMap = new Map();

    // 将文件元数据收集到 map 中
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
        // 包装每个过滤器为 div
        const filterWrapper = document.createElement('div');
        filterWrapper.classList.add('filter-item');  // 添加可选样式类

        const label = document.createElement('label');
        label.for = key;
        label.textContent = `${key}:`;
        filterWrapper.appendChild(label);

        const select = document.createElement('select');
        select.id = `filter-${key}`;
        select.dataset.filterKey = key;
        select.setAttribute("multiple", true);  // 启用多选

        // 为每个可选项创建 option 元素
        values.forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            select.appendChild(option);
        });

        select.addEventListener('change', applyFilters);  // 监听筛选事件
        filterWrapper.appendChild(select);

        // 将包装器添加到筛选器容器中
        filterContainer.appendChild(filterWrapper);
    });
}




// **YAML 可见性控制**
// YAML 可见性控制
function updateYamlVisibilityControls(data) {
    const yamlVisibilityContainer = document.getElementById('yamlVisibilityOptions');
    yamlVisibilityContainer.innerHTML = '';

    const metadataKeys = new Set();
    data.forEach(file => {
        Object.keys(file.metadata).forEach(key => metadataKeys.add(key));
    });

    metadataKeys.forEach(key => {
        const wrapper = document.createElement('div'); // 新增 wrapper div 确保每项新起一行
        const label = document.createElement('label');
        label.textContent = key;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = true;
        checkbox.dataset.yamlKey = key;
        checkbox.addEventListener('change', updateTableVisibility);

        label.prepend(checkbox);
        wrapper.appendChild(label); // 将 label 放入 wrapper
        yamlVisibilityContainer.appendChild(wrapper); // 将 wrapper 放入容器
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
// **应用筛选逻辑 (modified for multi-select)**
function applyFilters() {
    const filters = document.querySelectorAll('#filterContainer select');
    const activeFilters = {};

    filters.forEach(select => {
        const key = select.dataset.filterKey;
        const selectedValues = Array.from(select.selectedOptions).map(option => option.value);  // 获取所有选中的选项

        if (selectedValues.length > 0) {
            activeFilters[key] = selectedValues;  // 保存每个筛选器的选中值
        }
    });

    const folderPath = document.getElementById('filePath').innerText.replace('Selected: ', '');
    if (!folderPath) return;

    window.electronAPI.readMarkdownFiles(folderPath).then(data => {
        // 按照多个选中值进行筛选
        let filteredData = data.filter(file => {
            return Object.keys(activeFilters).every(key => {
                const fileValue = file.metadata[key];

                // 如果是数组类型的值，检查是否有任何一个选中的值存在
                if (Array.isArray(fileValue)) {
                    return activeFilters[key].some(val => fileValue.includes(val));  // 检查是否包含任何一个选中的值
                } else {
                    return activeFilters[key].includes(fileValue);  // 对于单值，直接比较
                }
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
