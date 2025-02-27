
/* renderer.js */
document.getElementById('loadButton').addEventListener('click', async () => {
    const folderPath = await window.electronAPI.selectDirectory();
    if (!folderPath) return;
    
    document.getElementById('filePath').innerText = `Selected: ${folderPath}`;
    const data = await window.electronAPI.readMarkdownFiles(folderPath);
    generateTable(data);
  });
  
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