const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const isDev = process.env.NODE_ENV === 'development';

let mainWindow;
let db;

// Initialize SQLite database
async function initializeDatabase() {
  try {
    db = await open({
      filename: path.join(app.getPath('userData'), 'documents.db'),
      driver: sqlite3.Database
    });

    await db.exec(`
      CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL,
        filepath TEXT NOT NULL,
        content TEXT,
        file_type TEXT,
        upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        file_size INTEGER,
        processed BOOLEAN DEFAULT FALSE
      )
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    show: false
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile('dist/index.html');
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
}

app.whenReady().then(async () => {
  await initializeDatabase();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC handlers
ipcMain.handle('select-files', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Documents', extensions: ['pdf', 'docx'] },
        { name: 'Images', extensions: ['jpg', 'jpeg', 'png'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });

    return result;
  } catch (error) {
    console.error('File selection error:', error);
    return { canceled: true };
  }
});

ipcMain.handle('save-file', async (event, fileData, originalPath) => {
  try {
    const documentsDir = path.join(app.getPath('userData'), 'documents');
    await fs.mkdir(documentsDir, { recursive: true });

    const filename = path.basename(originalPath);
    const filepath = path.join(documentsDir, `${Date.now()}_${filename}`);
    
    await fs.writeFile(filepath, Buffer.from(fileData));

    // Get file stats
    const stats = await fs.stat(filepath);

    // Save to database
    const result = await db.run(
      'INSERT INTO documents (filename, filepath, file_type, file_size) VALUES (?, ?, ?, ?)',
      [filename, filepath, path.extname(filename).toLowerCase(), stats.size]
    );

    return { success: true, id: result.lastID, filepath, filename };
  } catch (error) {
    console.error('File save error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-documents', async () => {
  try {
    const documents = await db.all('SELECT * FROM documents ORDER BY upload_date DESC');
    return { success: true, documents };
  } catch (error) {
    console.error('Get documents error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('update-document-content', async (event, id, content) => {
  try {
    await db.run(
      'UPDATE documents SET content = ?, processed = TRUE WHERE id = ?',
      [content, id]
    );
    return { success: true };
  } catch (error) {
    console.error('Update document content error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('read-file', async (event, filepath) => {
  try {
    const data = await fs.readFile(filepath);
    return { success: true, data: Array.from(data) };
  } catch (error) {
    console.error('Read file error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-app-path', () => {
  return app.getPath('userData');
});
