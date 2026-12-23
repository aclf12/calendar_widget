const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('widgetAPI', {
  hide: () => ipcRenderer.send('widget:hide'),
  quit: () => ipcRenderer.send('widget:quit'),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (partial) => ipcRenderer.send('settings:update', partial),
  onSettingsUpdated: (callback) => {
    ipcRenderer.on('settings:updated', (_, data) => callback(data));
  },
  onOpenSettings: (callback) => {
    ipcRenderer.on('nav:open-settings', () => callback());
  },
  getTasks: () => ipcRenderer.invoke('tasks:get'),
  saveTasks: (tasks) => ipcRenderer.invoke('tasks:save', tasks),
  getCategories: () => ipcRenderer.invoke('categories:get'),
  saveCategories: (categories) => ipcRenderer.invoke('categories:save', categories),
  exportBackup: () => ipcRenderer.invoke('backup:export'),
  importBackup: () => ipcRenderer.invoke('backup:import'),
  openDataFolder: () => ipcRenderer.send('app:openDataFolder'),
  showAlert: (payload) => ipcRenderer.send('alert:show', payload),
  onAlertResponse: (callback) => {
    ipcRenderer.on('alert:response', (_, data) => callback(data));
  },
  onAlertData: (callback) => {
    ipcRenderer.on('alert:data', (_, data) => callback(data));
  },
  sendAlertAction: (actionData) => ipcRenderer.send('alert:action', actionData)
});