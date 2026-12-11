// Windows appka: rovnaká kalkulačka ako na webe, súbory sú pribalené v priečinku app/.
const { app, BrowserWindow, shell, screen } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win;
function createWindow() {
  const area = screen.getPrimaryDisplay().workAreaSize;
  const height = Math.min(880, area.height - 40);
  win = new BrowserWindow({
    width: 430,
    height,
    minWidth: 360,
    minHeight: 560,
    title: 'Menová kalkulačka',
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'app', 'icon-512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.setMenu(null);
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  // odkazy na iné stránky otvoriť v prehliadači, nie v appke
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); if (url.startsWith('https://')) shell.openExternal(url); } });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
