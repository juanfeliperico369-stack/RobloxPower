// Ventana de escritorio (Windows, macOS y Linux). El juego es el mismo HTML de la web, servido desde los archivos
// del programa por un protocolo propio (app://juego): sin servidor, sin internet y con la partida guardada en este equipo.
'use strict';
const { app, BrowserWindow, protocol, net, shell, Menu, session, screen, Tray, nativeImage, globalShortcut } = require('electron');
const path = require('path'), { pathToFileURL } = require('url');
const RAIZ = path.join(__dirname, 'www'), INFO = require('./package.json');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
let win = null, tira = null, bandeja = null;
const ATAJO = 'CommandOrControl+Alt+B';
// La Tira: una ventanita sin marco, siempre visible, pegada encima de la barra de tareas. La dibuja la misma página del juego (así la partida es una sola).
function sitio(an, al) { const a = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea; return { width: Math.min(an, a.width), height: al, x: a.x + a.width - Math.min(an, a.width) - 8, y: a.y + a.height - al - 2 }; }
function laTira() { if (win && !win.isDestroyed()) win.webContents.executeJavaScript("window.dispatchEvent(new Event('bdp-tira'))", true).catch(() => {}); }
function muestra() { if (tira && !tira.isDestroyed()) { laTira(); return; } if (win) { win.show(); win.focus(); } }
app.on('second-instance', () => { if (win && win.isMinimized()) win.restore(); muestra(); });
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
  win = new BrowserWindow({ width: 1280, height: 800, minWidth: 360, minHeight: 560, backgroundColor: '#0b0b0f', title: INFO.productName, icon: path.join(RAIZ, 'icon-512.png'), webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, devTools: !app.isPackaged, backgroundThrottling: false } });
  win.webContents.setWindowOpenHandler(({ url, frameName }) => {
    if (frameName === 'tira' && url === 'about:blank' && !(tira && !tira.isDestroyed())) return { action: 'allow', overrideBrowserWindowOptions: Object.assign(sitio(520, 96), { frame: false, transparent: true, resizable: false, maximizable: false, minimizable: false, fullscreenable: false, hasShadow: false, skipTaskbar: true, alwaysOnTop: true, title: INFO.productName, minWidth: 200, minHeight: 60, webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, backgroundThrottling: false } }) };
    afuera(url); return { action: 'deny' };
  });
  win.webContents.on('did-create-window', (v) => {
    tira = v; v.setAlwaysOnTop(true, 'screen-saver'); try { v.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true }); } catch (e) { /* no en todos los sistemas */ }
    v.setBounds(sitio(520, 96)); v.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.hide();
    v.on('closed', () => { tira = null; if (win && !win.isDestroyed()) { win.show(); win.focus(); } });
  });
  win.on('closed', () => { win = null; if (tira && !tira.isDestroyed()) tira.destroy(); });
  globalShortcut.register(ATAJO, laTira);
  try { // ícono junto al reloj: volver al juego, La Tira o salir
    bandeja = new Tray(nativeImage.createFromPath(path.join(RAIZ, 'icon-192.png')).resize({ width: process.platform === 'darwin' ? 18 : 24 })); bandeja.setToolTip(INFO.productName);
    bandeja.setContextMenu(Menu.buildFromTemplate([{ label: INFO.productName, click: muestra }, { label: 'La Tira', accelerator: ATAJO, click: laTira }, { type: 'separator' }, { role: 'quit' }])); bandeja.on('click', muestra);
  } catch (e) { /* sin bandeja en este escritorio */ }
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://juego/')) { e.preventDefault(); afuera(url); } });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.loadURL('app://juego/' + (process.env.BDP_PRUEBA ? '?qa=1' : ''));
  if (process.env.BDP_PRUEBA) win.webContents.once('did-finish-load', async () => { // comprobación del paquete: arranca, guarda y sale
    const r = await win.webContents.executeJavaScript("new Promise(function(r){setTimeout(function(){localStorage.setItem('t','1');r(JSON.stringify({t:document.title,b:!!window.__bdp,e:window.__bdp&&window.__bdp.errors.length,ls:localStorage.getItem('t'),c:window.__bdp&&window.__bdp.ED.canal}))},1500)})");
    console.log('PRUEBA ' + r);
    // y La Tira: se abre pegada abajo, avanza sola con el juego escondido, y al volver el juego reaparece
    await win.webContents.executeJavaScript("(function(){var s=BDP.newState({name:'Prueba'});s.tips.mover=1;__bdp.start(s,false);})()", true); await new Promise(k => setTimeout(k, 900)); laTira(); await new Promise(k => setTimeout(k, 6500));
    const lee = () => win.webContents.executeJavaScript('JSON.stringify([__bdp.S.tira.p,__bdp.S.tira.g,__bdp.TIR.fuera,__bdp.errors.length])');
    const a = await lee(), v = tira && { b: tira.getBounds(), arriba: tira.isAlwaysOnTop(), visible: tira.isVisible(), juego: win.isVisible(), area: screen.getPrimaryDisplay().workArea };
    if (process.env.BDP_FOTO && tira) require('fs').writeFileSync(process.env.BDP_FOTO, (await tira.webContents.capturePage()).toPNG());
    laTira(); await new Promise(k => setTimeout(k, 900)); console.log('TIRA ' + JSON.stringify({ antes: a, ventana: v, despues: await lee(), juego: win.isVisible(), cerrada: !tira })); app.quit();
  });
});
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => app.quit());
