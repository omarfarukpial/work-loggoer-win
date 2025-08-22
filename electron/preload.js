// Preload: expose limited API to renderer via contextBridge
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  fetchLogs: (daysOrRange) => {
    // daysOrRange can be number or { from: string, to: string }
    return ipcRenderer.invoke('logs:fetch', typeof daysOrRange === 'number' ? { days: daysOrRange } : daysOrRange || {});
  },
  exportCsv: (summary, defaultPath) => ipcRenderer.invoke('logs:exportCsv', { summary, defaultPath }),
  onMenuAction: (callback) => {
    const listener = (_event, action) => callback(action);
    ipcRenderer.on('menu:action', listener);
    return () => ipcRenderer.removeListener('menu:action', listener);
  },
});
