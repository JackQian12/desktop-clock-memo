const { app, BrowserWindow, ipcMain } = require('electron');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 638,
    height: 202,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    backgroundColor: '#00000000'
  });

  mainWindow.loadFile('index.html');

  // Handle window resize for calendar
  ipcMain.on('resize-window', (event, { width, height, animate = true }) => {
    if (mainWindow) {
      const currentBounds = mainWindow.getBounds();
      const [x, y] = mainWindow.getPosition();
      
      // Center the window expansion/contraction
      const newX = Math.round(x - (width - currentBounds.width) / 2);
      const newY = Math.round(y - (height - currentBounds.height) / 2);
      
      if (animate) {
        // Smooth animation using setBounds with animate flag
        mainWindow.setBounds({
          x: newX,
          y: newY,
          width: width,
          height: height
        }, true);
      } else {
        mainWindow.setBounds({
          x: newX,
          y: newY,
          width: width,
          height: height
        });
      }
    }
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});