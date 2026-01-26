const { app, BrowserWindow, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

// Simple logger that prefixes ISO timestamp so logs are easy to read in terminal
const log = (...args) => console.log(new Date().toISOString(), ...args);

// Function to get the Python executable path
function getPythonPath() {
  if (app.isPackaged) {
    // Production: Use bundled Python
    return path.join(process.resourcesPath, 'python-dist', 'python.exe');
  } else {
    // Development: Use bundled if exists, otherwise system Python
    const bundledPath = path.join(__dirname, 'python-dist', 'python.exe');
    if (require('fs').existsSync(bundledPath)) {
      return bundledPath;
    }
  }
  return 'python'; // Fallback to system Python
}

// Keep global references to avoid GC
let mainWindow = null;
let chatWindow = null;
let tray = null;
let pythonProcess = null;

// flag to know when the user really wants to quit
app.isQuiting = false;

// Single instance lock - prevent multiple instances from running
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  // Another instance is already running, exit immediately without initialization
  app.exit(0);
} else {
  // Handle when someone tries to open a second instance
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    log('Second instance detected - focusing existing window');
    // Someone tried to run a second instance, we should focus our window.
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      try {
        mainWindow.setSkipTaskbar(false);
      } catch (err) {}
      mainWindow.focus();
    }
  });
}

// Function to create the main application window.
function createMainWindow() {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 1600, // A bit wider to accommodate the full UI
    height: 900,
    webPreferences: {
      // It's good practice to use a preload script for security,
      // preload: path.join(__dirname, 'preload.js')
    }
  });

  // Load your existing UI file.
  mainWindow.loadFile('testtttt.html');
  log('Main window created and loading testtttt.html');

  // Intercept close: hide to tray instead of quitting so app runs in background
  mainWindow.on('close', (e) => {
    // If the app is quitting for real (via tray Quit), allow it to close
    if (!app.isQuiting) {
      e.preventDefault();
      // Hide the window and remove it from the taskbar so app keeps running in background
      mainWindow.hide();
      try {
        // hide() usually removes taskbar entry, but explicitly set skipTaskbar to be safe
        mainWindow.setSkipTaskbar(true);
      } catch (err) {
        // some platforms or states might throw; ignore
      }
      log('Main window close intercepted — hidden to tray');
    }
  });

  mainWindow.on('closed', () => {
    log('Main window destroyed');
    mainWindow = null;
  });

  // Optional: Open the DevTools for debugging.
  // mainWindow.webContents.openDevTools();
}

// Function to create the chat window on demand (we won't create it at startup)
function createChatWindow() {
  if (chatWindow) {
    chatWindow.show();
    return;
  }

  chatWindow = new BrowserWindow({
    width: 400,
    height: 600,
    webPreferences: {
      // Same as main window
    }
  });

  chatWindow.loadFile('chat.html');
  log('Chat window created and loading chat.html');

  // Intercept close: hide to tray instead of destroying so chat runs in background
  chatWindow.on('close', (e) => {
    if (!app.isQuiting) {
      e.preventDefault();
      chatWindow.hide();
      try {
        chatWindow.setSkipTaskbar(true);
      } catch (err) {}
      log('Chat window close intercepted — hidden to tray');
    }
  });

  chatWindow.on('closed', () => {
    log('Chat window destroyed');
    // This will only run when the window is actually destroyed (app quit)
    chatWindow = null;
  });
}

// Create the Tray icon and menu
function createTray() {
  try {
    const iconPath = path.join(__dirname, 'build', 'icon.ico');
    // Use nativeImage so high-DPI icons work properly
    const trayIcon = nativeImage.createFromPath(iconPath);
    tray = new Tray(trayIcon);

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show',
        click: () => {
          if (mainWindow) {
            // Restore to visible and ensure it appears in taskbar again
            mainWindow.show();
            try {
              mainWindow.setSkipTaskbar(false);
            } catch (err) {}
            if (mainWindow.isMinimized && mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
            log('Tray: Show main window');
          } else {
            createMainWindow();
            log('Tray: Create main window');
          }
        }
      },
      {
        label: 'Show Chat',
        click: () => {
          if (chatWindow) {
            chatWindow.show();
            try {
              chatWindow.setSkipTaskbar(false);
            } catch (err) {}
            if (chatWindow.isMinimized && chatWindow.isMinimized()) chatWindow.restore();
            chatWindow.focus();
            log('Tray: Show chat window');
          } else {
            createChatWindow();
            log('Tray: Create chat window');
          }
        }
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          log('Tray: Quit requested');
          app.isQuiting = true;
          app.quit();
        }
      }
    ]);

    tray.setToolTip('Student AI Companion');
    tray.setContextMenu(contextMenu);

    tray.on('double-click', () => {
      if (mainWindow) {
        mainWindow.show();
        try {
          mainWindow.setSkipTaskbar(false);
        } catch (err) {}
        if (mainWindow.isMinimized && mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
        log('Tray: double-click — restored main window');
      }
    });
  } catch (err) {
    console.error('Failed to create tray icon:', err);
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(() => {
  // Start Python backend
  startPythonBackend();
  
  createMainWindow();
  createChatWindow();
  createTray();

  // On macOS it's common to re-create windows in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
      createChatWindow();
    }
  });
});

// Function to start the Python backend
function startPythonBackend() {
  const pythonPath = getPythonPath();
  const scriptPath = path.join(__dirname, 'srcipt', 'backend.py');
  
  log('Starting Python backend...');
  log('Python path:', pythonPath);
  log('Script path:', scriptPath);
  
  pythonProcess = spawn(pythonPath, [scriptPath]);
  
  pythonProcess.stdout.on('data', (data) => {
    log('Python:', data.toString().trim());
  });
  
  pythonProcess.stderr.on('data', (data) => {
    log('Python Error:', data.toString().trim());
  });
  
  pythonProcess.on('close', (code) => {
    log(`Python process exited with code ${code}`);
    pythonProcess = null;
  });
}

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Clean up Python process when app quits
app.on('before-quit', () => {
  log('App quitting - cleaning up Python backend');
  if (pythonProcess) {
    pythonProcess.kill();
    pythonProcess = null;
  }
});