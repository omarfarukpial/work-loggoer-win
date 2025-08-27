// Electron main process: creates the BrowserWindow, app menu, IPC handlers
const { app, BrowserWindow, ipcMain, dialog, Menu, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');

const { fetchWindowsEvents, summarizeDailyPower, getEarliestEventYmd } = require('./backend/windowsEventService');

const isDev = !app.isPackaged;
let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    title: 'Work Log',
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      sandbox: false,
    },
    show: false,
  backgroundColor: '#121212',
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());

  if (isDev) {
    mainWindow.loadURL('http://localhost:4200');
  } else {
    // Load built Angular app
    // In production, the Angular build is placed under resources/app/dist/boot-log-pial/browser
    const indexPath = path.join(process.resourcesPath, 'app', 'dist', 'boot-log-pial', 'browser', 'index.html');
    if (fs.existsSync(indexPath)) {
      mainWindow.loadFile(indexPath);
    } else {
      // Fallback to relative path when running unpackaged with local build
      mainWindow.loadFile(path.join(__dirname, '../dist/boot-log-pial/browser/index.html'));
    }
  }

  buildMenu();
}

function buildMenu() {
  // Remove top menu (File/View/Help)
  Menu.setApplicationMenu(null);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// IPC: Fetch logs
ipcMain.handle('logs:fetch', async (_evt, args = {}) => {
  let raw = [];
  if (args && args.all === true) {
    raw = await fetchWindowsEvents({ all: true });
  } else if (args && args.from && args.to) {
    raw = await fetchWindowsEvents({ from: args.from, to: args.to });
  } else {
    const days = typeof args.days === 'number' ? args.days : 365;
    raw = await fetchWindowsEvents(undefined, days);
  }
  const summary = summarizeDailyPower(raw);
  const earliest = await getEarliestEventYmd();
  return { events: raw, summary, earliest };
});

// IPC: Export CSV
ipcMain.handle('logs:exportCsv', async (_evt, args) => {
  const { summary, defaultPath } = args || {};
  let targetPath = defaultPath;
  if (!targetPath) {
    const res = await dialog.showSaveDialog(mainWindow, {
      title: 'Export Power History CSV',
      defaultPath: `boot-history-${new Date().toISOString().slice(0, 10)}.csv`,
      filters: [{ name: 'CSV', extensions: ['csv'] }],
    });
    if (res.canceled) return { canceled: true };
    targetPath = res.filePath;
  }

  const header = 'Date,Power On,Power Off,Work Time\n';
  const lines = (summary || []).map((r) => {
    const date = r.date;
    const on = r.powerOn || '';
    const off = r.powerOff || '';
    let work = '';
    if (r.firstEvent?.time && r.lastEvent?.time) {
      const start = new Date(r.firstEvent.time).getTime();
      const end = new Date(r.lastEvent.time).getTime();
      if (isFinite(start) && isFinite(end) && end > start) {
        const ms = end - start;
        const hrs = Math.floor(ms / 3600000);
        const mins = Math.floor((ms % 3600000) / 60000);
        work = `${hrs}h ${mins}m`;
      }
    }
    return `${date},${on},${off},${work}`;
  });
  fs.writeFileSync(targetPath, header + lines.join('\n'), 'utf8');
  return { path: targetPath };
});
