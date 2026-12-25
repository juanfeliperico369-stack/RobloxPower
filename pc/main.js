// Ventana de escritorio (Windows, macOS y Linux). El juego es el mismo HTML de la web, servido desde los archivos
// del programa por un protocolo propio (app://juego): sin servidor, sin internet y con la partida guardada en este equipo.
'use strict';
const { app, BrowserWindow, protocol, net, shell, Menu, session } = require('electron');
const path = require('path'), { pathToFileURL } = require('url');
const RAIZ = path.join(__dirname, 'www'), INFO = require('./package.json');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
let win = null;
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
function afuera(u) { if (/^https:\/\//.test(u)) shell.openExternal(u); }
app.whenReady().then(() => {
  protocol.handle('app', (q) => {
    let p = decodeURIComponent(new URL(q.url).pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.normalize(path.join(RAIZ, p));
    if (f !== RAIZ && !f.startsWith(RAIZ + path.sep)) return new Response('', { status: 403 });
    return net.fetch(pathToFileURL(f).toString()).catch(() => new Response('', { status: 404 }));
  });
  // El juego no pide cámara, micrófono, ubicación ni avisos: todo permiso se niega, salvo copiar texto y pantalla completa.
  session.defaultSession.setPermissionRequestHandler((w, permiso, ok) => ok(permiso === 'clipboard-sanitized-write' || permiso === 'fullscreen'));
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]) : null);
  win = new BrowserWindow({ width: 1280, height: 800, minWidth: 360, minHeight: 560, backgroundColor: '#0b0b0f', title: INFO.productName, icon: path.join(RAIZ, 'icon-512.png'), webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, devTools: !app.isPackaged } });
  win.webContents.setWindowOpenHandler(({ url }) => { afuera(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://juego/')) { e.preventDefault(); afuera(url); } });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.loadURL('app://juego/' + (process.env.BDP_PRUEBA ? '?qa=1' : ''));
  if (process.env.BDP_PRUEBA) win.webContents.once('did-finish-load', async () => { // comprobación del paquete: arranca, guarda y sale
    const r = await win.webContents.executeJavaScript("new Promise(function(r){setTimeout(function(){localStorage.setItem('t','1');r(JSON.stringify({t:document.title,b:!!window.__bdp,e:window.__bdp&&window.__bdp.errors.length,ls:localStorage.getItem('t'),c:window.__bdp&&window.__bdp.ED.canal}))},1500)})");
    console.log('PRUEBA ' + r); app.quit();
  });
});
app.on('window-all-closed', () => app.quit());
