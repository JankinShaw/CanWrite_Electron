document.getElementById('toggleSidebar').addEventListener('click', () => {
    document.getElementById('leftBar').classList.toggle('collapsed');
  });
  
  document.getElementById('spreadsheetButton').addEventListener('click', () => {
    setActiveFunction('spreadsheet');
  });
  
  document.getElementById('tagFilter').addEventListener('change', async (event) => {
    const folderPath = document.getElementById('filePath').innerText.replace('Selected: ', '');
    const selectedTag = event.target.value;
    if (!folderPath || !selectedTag) return;
  
    const filteredData = await window.electronAPI.filterByTag(folderPath, selectedTag);
    generateTable(filteredData);
  });
  
  document.getElementById('loadButton').addEventListener('click', async () => {
    const folderPath = await window.electronAPI.selectDirectory();
    if (!folderPath) return;
  
    document.getElementById('filePath').innerText = `Selected: ${folderPath}`;
  
    const folderStructure = await window.electronAPI.readFolderStructure(folderPath);
    generateSidebar(folderStructure);
  
    const data = await window.electronAPI.readMarkdownFiles(folderPath);
    generateTable(data);
  });
  
  function setActiveFunction(func) {
    document.getElementById('spreadsheetSection').style.display = func === 'spreadsheet' ? 'block' : 'none';
  }
  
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
  
  function createCell(text) {
    const td = document.createElement('td');
    td.textContent = text;
    return td;
  }