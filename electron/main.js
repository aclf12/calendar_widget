const {
  app,
  BrowserWindow,
  ipcMain,
  Tray,
  Menu,
  nativeImage,
  globalShortcut,
  screen,
  nativeTheme,
  dialog,
  shell
} = require('electron');
const path = require('path');
const fs = require('fs');

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}

// Mantém a mesma pasta de dados usada durante os testes
app.setPath('userData', path.join(app.getPath('appData'), 'calendar-widget'));
app.setAppUserModelId('com.calendarwidget.app');

const stateFile = path.join(app.getPath('userData'), 'window-state.json');
const settingsFile = path.join(app.getPath('userData'), 'settings.json');
const tasksFile = path.join(app.getPath('userData'), 'tasks.json');
const categoriesFile = path.join(app.getPath('userData'), 'categories.json');

const defaultSettings = {
  // Comportamento no Windows
  locked: false,
  clickThrough: false,
  alwaysOnTop: false,
  autoStart: false,
  calendarHidden: false,
  soundEnabled: true,
  focusMode: true,

  // Aparência
  theme: 'dark',          // 'dark' | 'light' | 'system'
  accentColor: '#6366f1',
  bgOpacity: 90,          // 25 a 100
  borderRadius: 16,       // 0 a 24
  fontSize: 'normal',     // 'small' | 'normal' | 'large'
  compactMode: false,

  // Calendário e Relógio
  weekStartsOn: 0,        // 0 = Domingo, 1 = Segunda
  showWeekNumbers: false,
  showHolidays: true,
  showSeconds: false,
  clock24h: true
};

const defaultCategories = [
  { id: 'estudo', label: 'Estudo', color: '#3b82f6' },
  { id: 'trabalho', label: 'Trabalho', color: '#8b5cf6' },
  { id: 'saude', label: 'Saúde / Treino', color: '#22c55e' },
  { id: 'pessoal', label: 'Pessoal', color: '#f59e0b' },
  { id: 'feriado', label: 'Feriado / Evento', color: '#ec4899' },
  { id: 'outro', label: 'Outro', color: '#64748b' }
];

let mainWindow = null;
let alertWindow = null;
let tray = null;
let settings = loadJSON(settingsFile, defaultSettings);

function loadJSON(filePath, fallback) {
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    if (Array.isArray(fallback)) {
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...fallback];
    }
    return { ...fallback, ...parsed };
  } catch {
    return Array.isArray(fallback) ? [...fallback] : { ...fallback };
  }
}

function saveJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function saveWindowState(win) {
  if (!win || win.isDestroyed()) return;
  saveJSON(stateFile, win.getBounds());
}

function getSystemTheme() {
  return nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
}

// Carrega o ícone personalizado de assets/icon.png (funciona no npm start e no .exe instalado)
function loadAppIcon(size = null) {
  const iconPath = path.join(__dirname, '..', 'assets', 'icon.png');
  try {
    const img = nativeImage.createFromBuffer(fs.readFileSync(iconPath));
    if (!img.isEmpty()) {
      return size ? img.resize({ width: size, height: size }) : img;
    }
  } catch (err) {
    console.warn('Não foi possível carregar assets/icon.png:', err.message);
  }
  return nativeImage.createEmpty();
}

function applySettings() {
  if (!mainWindow || mainWindow.isDestroyed()) return;

  mainWindow.setResizable(!settings.locked);
  mainWindow.setMovable(!settings.locked);
  mainWindow.setAlwaysOnTop(settings.alwaysOnTop);
  mainWindow.setIgnoreMouseEvents(settings.clickThrough, { forward: true });

  try {
    app.setLoginItemSettings({ openAtLogin: settings.autoStart });
  } catch (err) {
    console.warn('Não foi possível alterar loginItemSettings:', err.message);
  }

  mainWindow.webContents.send('settings:updated', {
    ...settings,
    systemTheme: getSystemTheme()
  });
  updateTrayMenu();
}

function updateSettings(partial) {
  settings = { ...settings, ...partial };
  saveJSON(settingsFile, settings);
  applySettings();
}

function updateTrayMenu() {
  if (!tray) return;

  const isVisible = mainWindow && mainWindow.isVisible();

  const menu = Menu.buildFromTemplate([
    {
      label: isVisible ? 'Ocultar Widget' : 'Mostrar Widget',
      click: () => {
        if (!mainWindow) return;
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
        }
        updateTrayMenu();
      }
    },
    {
      label: 'Abrir Configurações',
      click: () => {
        if (!mainWindow) return;
        mainWindow.show();
        mainWindow.webContents.send('nav:open-settings');
        updateTrayMenu();
      }
    },
    { type: 'separator' },
    {
      label: 'Modo Foco nas rotinas',
      type: 'checkbox',
      checked: settings.focusMode !== false,
      click: (item) => updateSettings({ focusMode: item.checked })
    },
    {
      label: 'Sempre no topo',
      type: 'checkbox',
      checked: settings.alwaysOnTop,
      click: (item) => updateSettings({ alwaysOnTop: item.checked })
    },
    {
      label: 'Travar posição e tamanho',
      type: 'checkbox',
      checked: settings.locked,
      click: (item) => updateSettings({ locked: item.checked })
    },
    {
      label: 'Modo Click-Through (Ctrl+Shift+M)',
      type: 'checkbox',
      checked: settings.clickThrough,
      click: (item) => updateSettings({ clickThrough: item.checked })
    },
    {
      label: 'Iniciar com o Windows',
      type: 'checkbox',
      checked: settings.autoStart,
      click: (item) => updateSettings({ autoStart: item.checked })
    },
    { type: 'separator' },
    {
      label: 'Sair',
      click: () => {
        app.isQuitting = true;
        closeAlertWindow();
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(menu);
}

function createTray() {
  // 32x32 mantém o ícone nítido em monitores 100%, 125% e 150% no Windows
  tray = new Tray(loadAppIcon(32));
  tray.setToolTip('Calendar Widget');

  tray.on('click', () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
    }
    updateTrayMenu();
  });

  updateTrayMenu();
}

// --- Janela Flutuante de Alerta no Topo da Tela ---

function closeAlertWindow() {
  if (alertWindow && !alertWindow.isDestroyed()) {
    alertWindow.destroy();
    alertWindow = null;
  }
}

function showAlertWindow(payload) {
  const { workArea } = screen.getPrimaryDisplay();
  const width = 440;
  const height = 132;
  const x = Math.round(workArea.x + (workArea.width - width) / 2);
  const y = workArea.y + 14;

  if (alertWindow && !alertWindow.isDestroyed()) {
    alertWindow.setBounds({ x, y, width, height });
    alertWindow.setAlwaysOnTop(true, 'screen-saver');
    alertWindow.webContents.send('alert:data', payload);
    alertWindow.showInactive();
    return;
  }

  alertWindow = new BrowserWindow({
    width,
    height,
    x,
    y,
    icon: loadAppIcon(),
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    movable: true,
    minimizable: false,
    maximizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  alertWindow.setAlwaysOnTop(true, 'screen-saver');
  alertWindow.loadFile(path.join(__dirname, '..', 'dist-web', 'alert.html'));

  alertWindow.webContents.once('did-finish-load', () => {
    if (alertWindow && !alertWindow.isDestroyed()) {
      alertWindow.webContents.send('alert:data', payload);
      alertWindow.showInactive();
    }
  });

  alertWindow.on('closed', () => {
    alertWindow = null;
  });
}

function createWindow() {
  const state = loadJSON(stateFile, { width: 390, height: 640, x: undefined, y: undefined });

  mainWindow = new BrowserWindow({
    width: state.width,
    height: state.height,
    x: state.x,
    y: state.y,
    minWidth: 320,
    minHeight: 460,
    icon: loadAppIcon(),
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    skipTaskbar: true,
    minimizable: false,
    maximizable: false,
    resizable: !settings.locked,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'dist-web', 'index.html'));

  mainWindow.webContents.on('did-finish-load', () => {
    applySettings();
  });

  mainWindow.on('moved', () => saveWindowState(mainWindow));
  mainWindow.on('resized', () => saveWindowState(mainWindow));

  mainWindow.on('close', (event) => {
    saveWindowState(mainWindow);
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      updateTrayMenu();
    }
  });
}
if (process.platform === 'linux') {
  app.commandLine.appendSwitch('enable-transparent-visuals');
}
app.whenReady().then(() => {
  createWindow();
  createTray();

  globalShortcut.register('CommandOrControl+Shift+M', () => {
    updateSettings({ clickThrough: !settings.clickThrough });
  });

  nativeTheme.on('updated', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('settings:updated', {
        ...settings,
        systemTheme: getSystemTheme()
      });
    }
  });

  // Configurações
  ipcMain.handle('settings:get', () => ({
    ...settings,
    systemTheme: getSystemTheme()
  }));
  ipcMain.on('settings:update', (_, partial) => updateSettings(partial));

  // Tarefas / Rotinas locais
  ipcMain.handle('tasks:get', () => loadJSON(tasksFile, []));
  ipcMain.handle('tasks:save', (_, tasks) => {
    saveJSON(tasksFile, tasks);
    return true;
  });

  // Categorias personalizáveis
  ipcMain.handle('categories:get', () => loadJSON(categoriesFile, defaultCategories));
  ipcMain.handle('categories:save', (_, categories) => {
    saveJSON(categoriesFile, categories);
    return true;
  });

  // Backup: Exportar JSON
  ipcMain.handle('backup:export', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Exportar backup do Calendar Widget',
      defaultPath: `calendar-widget-backup-${today}.json`,
      filters: [{ name: 'Arquivo JSON', extensions: ['json'] }]
    });

    if (canceled || !filePath) {
      return { canceled: true };
    }

    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      categories: loadJSON(categoriesFile, defaultCategories),
      tasks: loadJSON(tasksFile, [])
    };

    try {
      saveJSON(filePath, payload);
      return { ok: true, filePath };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  // Backup: Importar JSON
  ipcMain.handle('backup:import', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Importar backup do Calendar Widget',
      properties: ['openFile'],
      filters: [{ name: 'Arquivo JSON', extensions: ['json'] }]
    });

    if (canceled || !filePaths || filePaths.length === 0) {
      return { canceled: true };
    }

    try {
      const raw = JSON.parse(fs.readFileSync(filePaths[0], 'utf-8'));

      if (!raw || typeof raw !== 'object' || (!Array.isArray(raw.tasks) && !Array.isArray(raw.categories))) {
        return { ok: false, error: 'Arquivo de backup inválido.' };
      }

      const importedTasks = Array.isArray(raw.tasks) ? raw.tasks : loadJSON(tasksFile, []);
      const importedCategories =
        Array.isArray(raw.categories) && raw.categories.length > 0
          ? raw.categories
          : loadJSON(categoriesFile, defaultCategories);
      const importedSettings =
        raw.settings && typeof raw.settings === 'object'
          ? { ...defaultSettings, ...raw.settings }
          : settings;

      saveJSON(tasksFile, importedTasks);
      saveJSON(categoriesFile, importedCategories);
      settings = importedSettings;
      saveJSON(settingsFile, settings);
      applySettings();

      return {
        ok: true,
        tasks: importedTasks,
        categories: importedCategories,
        settings: { ...settings, systemTheme: getSystemTheme() }
      };
    } catch (err) {
      return { ok: false, error: 'Não foi possível ler o arquivo selecionado.' };
    }
  });

  // Abrir pasta de dados no Windows Explorer
  ipcMain.on('app:openDataFolder', () => {
    shell.openPath(app.getPath('userData'));
  });

  // Alerta flutuante no topo da tela
  ipcMain.on('alert:show', (_, payload) => {
    showAlertWindow(payload);
  });

  ipcMain.on('alert:action', (_, actionData) => {
    closeAlertWindow();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('alert:response', actionData);
    }
  });

  // Controles de janela
  ipcMain.on('widget:hide', () => {
    if (mainWindow) {
      mainWindow.hide();
      updateTrayMenu();
    }
  });

  ipcMain.on('widget:quit', () => {
    app.isQuitting = true;
    closeAlertWindow();
    app.quit();
  });
});

app.on('second-instance', () => {
  if (mainWindow) {
    mainWindow.show();
    updateTrayMenu();
  }
});

app.on('will-quit', () => {
  closeAlertWindow();
  globalShortcut.unregisterAll();
});