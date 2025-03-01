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



// 生成文件夹侧边栏 (已移除目录显示)
function generateSidebar(structure, parentElement = document.getElementById('folderStructure')) {
    parentElement.innerHTML = ''; // 确保左侧栏为空，移除所有目录内容
}


// 生成表格数据
function generateTable(data) {
    const table = document.getElementById("spreadsheet");
    table.innerHTML = "";

    if (data.length === 0) {
        table.innerHTML = '<p>No Markdown files found.</p>';
        return;
    }

    // Filter out files where all YAML values are null, empty, or missing
    const filteredData = data.filter(file => {
        return Object.values(file.metadata).some(value => value !== null && value !== "" && value !== undefined);
    });

    if (filteredData.length === 0) {
        table.innerHTML = '<p>No valid Markdown files with YAML data.</p>';
        return;
    }

    // Determine only YAML fields that exist in the filtered dataset
    const availableFields = new Set();
    filteredData.forEach(file => {
        Object.keys(file.metadata).forEach(key => availableFields.add(key));
    });

    const visibleFields = Array.from(availableFields);
    if (visibleFields.length === 0) {
        showTemporaryAlert("No common YAML fields available for selected files.");
        return;
    }

    // Create table header
    const headerRow = document.createElement("tr");
    headerRow.style.backgroundColor = "#f0f0f0"; 
    visibleFields.forEach((header) => {
        const th = document.createElement("th");
        th.textContent = header.charAt(0).toUpperCase() + header.slice(1);
        headerRow.appendChild(th);
    });
    table.appendChild(headerRow);

    // Populate table with filtered data
    filteredData.forEach((file, rowIndex) => {
        const row = document.createElement("tr");
        row.style.backgroundColor = rowIndex % 2 === 0 ? "#ffffff" : "#f9f9f9";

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
// **解析所有 YAML 数据并创建筛选器** (Now detects only Markdown files with valid YAML values)
function updateFilters(data) {
    const filterContainer = document.getElementById('filterContainer');
    filterContainer.innerHTML = ''; // 清空筛选器容器

    const metadataMap = new Map();

    // **Step 1: Filter out Markdown files that contain only empty YAML fields**
    const filteredData = data.filter(file => {
        return Object.values(file.metadata).some(value => value !== null && value !== "" && value !== undefined);
    });

    if (filteredData.length === 0) {
        filterContainer.innerHTML = "<p>No valid Markdown files with YAML data.</p>";
        return;
    }

    // **Step 2: Collect all unique YAML fields from the filtered Markdown files**
    filteredData.forEach(file => {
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

    // **Step 3: Generate the filter UI with capitalized filter labels (keys)**
    metadataMap.forEach((values, key) => {
        // Wrap each filter item in a div
        const filterWrapper = document.createElement('div');
        filterWrapper.classList.add('filter-item');  // 添加可选样式类

        const label = document.createElement('label');
        label.for = key;
        label.textContent = `${capitalizeFirstLetter(key)}:`; // ✅ Capitalize the label (key) only
        filterWrapper.appendChild(label);

        const select = document.createElement('select');
        select.id = `filter-${key}`;
        select.dataset.filterKey = key;
        select.setAttribute("multiple", true);  // Enable multi-select

        // **Step 4: Populate dropdown values (values themselves are NOT capitalized)**
        values.forEach(value => {
            if (value !== null && value !== undefined && value !== "") { // Ignore empty values
                const option = document.createElement('option');
                option.value = value;
                option.textContent = value; // ✅ Keep original casing for values
                select.appendChild(option);
            }
        });

        select.addEventListener('change', applyFilters);  // Listen for filter selection
        filterWrapper.appendChild(select);

        // Add the filter wrapper to the filter container
        filterContainer.appendChild(filterWrapper);
    });
}

// ✅ Function to capitalize only the first letter of filter labels (keys)
function capitalizeFirstLetter(str) {
    if (!str) return "";  // Prevent errors with empty values
    return str.charAt(0).toUpperCase() + str.slice(1);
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
function detectTextLanguageAndApplyFont() {
    const textBlocks = document.querySelectorAll("#main-content p, #main-content div, #main-content span, #main-content td"); 
    textBlocks.forEach(block => {
        const text = block.innerText.trim();
        if (!text) return;

        // Determine whether text is mostly Chinese or English
        const isChinese = isMostlyChinese(text);

        if (isChinese) {
            block.style.fontFamily = "'DFPBiaoKaiShu', sans-serif"; // Apply Chinese font
        } else {
            block.style.fontFamily = "'CrimsonPro', sans-serif"; // Apply English font
        }

        // Apply italic style where necessary
        if (block.tagName.toLowerCase() === "em" || block.tagName.toLowerCase() === "i") {
            block.style.fontFamily = "'CrimsonPro', sans-serif";
            block.style.fontStyle = "italic";
        }
    });
}

// Function to determine if text is mostly Chinese
function isMostlyChinese(text) {
    const chineseChars = text.match(/[\p{Script=Han}]/gu) || [];
    const totalChars = text.length;
    
    return (chineseChars.length / totalChars) > 0.5; // If more than 50% of characters are Chinese, treat as Chinese
}

// Run detection after page load
window.addEventListener("DOMContentLoaded", detectTextLanguageAndApplyFont);