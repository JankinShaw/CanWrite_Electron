
/* utils.js */
const fs = require('fs');
const matter = require('gray-matter');

function parseMarkdown(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const parsed = matter(content);
  return { metadata: parsed.data, content: parsed.content };
}

module.exports = { parseMarkdown };
