const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '../../local_db');

// Ensure directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const readData = (filename) => {
  const filePath = path.join(DB_DIR, `${filename}.json`);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([], null, 2));
    return [];
  }
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content || '[]');
  } catch (error) {
    console.error(`Error reading ${filename}.json:`, error.message);
    return [];
  }
};

const writeData = (filename, data) => {
  const filePath = path.join(DB_DIR, `${filename}.json`);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error(`Error writing ${filename}.json:`, error.message);
    return false;
  }
};

const getById = (filename, id) => {
  const items = readData(filename);
  return items.find(item => item._id === id || item.id === id);
};

const saveItem = (filename, item) => {
  const items = readData(filename);
  if (!item._id) {
    item._id = Date.now().toString() + Math.random().toString(36).substring(2, 7);
  }
  item.createdAt = item.createdAt || new Date().toISOString();
  
  const index = items.findIndex(x => x._id === item._id);
  if (index >= 0) {
    items[index] = { ...items[index], ...item };
  } else {
    items.push(item);
  }
  
  writeData(filename, items);
  return item;
};

module.exports = {
  readData,
  writeData,
  getById,
  saveItem
};
