const { app, BrowserWindow, ipcMain } = require('electron');

function createWindow() {
  const win = new BrowserWindow({
    width: 453,
    height: 537,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    frame: false, // No frame
    transparent: true, // Transparent
    alwaysOnTop: true // Always on top
  });

  win.loadFile('index.html');

  // Handle window dragging
  ipcMain.handle('get-window-position', () => {
    return win.getPosition();
  });

  ipcMain.on('move-window', (event, { x, y }) => {
    win.setPosition(x, y);
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});