// Windows appka: načíta živú webovú verziu, takže každá zmena na GitHub Pages sa prejaví sama, bez preinštalovania.
// Bez internetu ju podá service worker z cache; ak ešte nie je ani cache, otvorí sa pribalená kópia z priečinka app/.
const { app, BrowserWindow, shell, screen } = require('electron');
const path = require('path');
const LIVE = 'https://radosk13.github.io/menova-kalkulacka/';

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
  let fellBack = false;
  const fallback = () => { if (!fellBack) { fellBack = true; win.loadFile(path.join(__dirname, 'app', 'index.html')); } };
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => { if (isMain) fallback(); });
  win.loadURL(LIVE).catch(fallback);
  // odkazy na iné stránky otvoriť v prehliadači, nie v appke
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith('file://') || url.startsWith(LIVE)) return;
    e.preventDefault(); if (url.startsWith('https://')) shell.openExternal(url);
  });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
