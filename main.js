const { app, BrowserWindow } = require('electron');
const path = require('path');

// Function to create the main application window.
function createMainWindow() {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1600, // A bit wider to accommodate the full UI
    height: 900,
    webPreferences: {
      // It's good practice to use a preload script for security,
      // but we can skip it for this first step.
      // preload: path.join(__dirname, 'preload.js')
    }
  });

  // Load your existing UI file.
  mainWindow.loadFile('testtttt.html');

  // Optional: Open the DevTools for debugging.
  // mainWindow.webContents.openDevTools();
}

// Function to create the chat window.
function createChatWindow() {
  const chatWindow = new BrowserWindow({
    width: 400,
    height: 600,
    webPreferences: {
      // Same as main window
    }
  });

  chatWindow.loadFile('chat.html');

  // Optional: Open DevTools for chat window
  // chatWindow.webContents.openDevTools();
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(() => {
  createMainWindow();
  createChatWindow();

  // On macOS it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
      createChatWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});