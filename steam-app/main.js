// 海战世界 · Electron 主进程（Steam 桌面版外壳）
'use strict';
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');

// ---------- 配置：联机服务器默认地址 ----------
// 优先级：环境变量 NUTAO_SERVER > 程序旁的 config.json > 内置 config.json
function readConfig() {
  const cands = [
    path.join(path.dirname(app.getPath('exe')), 'config.json'),
    path.join(__dirname, 'config.json'),
  ];
  for (const f of cands) {
    try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
  }
  return {};
}
const CFG = readConfig();
const SERVER = process.env.NUTAO_SERVER || CFG.server || 'ws://localhost:8787';
ipcMain.on('nutao:cfg', e => { e.returnValue = { server: SERVER, steam: !!steam }; });

// ---------- Steam（可选） ----------
// 安装 steamworks.js 且通过 Steam 启动（或目录里有 steam_appid.txt）时才会启用。
let steam = null;
try {
  const sw = require('steamworks.js');
  steam = sw.init(CFG.steamAppId || undefined);
  console.log('[steam] signed in as', steam.localplayer.getName());
  ipcMain.on('nutao:achievement', (_e, id) => {
    try { if (typeof id === 'string' && id) steam.achievement.activate(id); } catch (err) { console.warn('[steam] achievement', err); }
  });
  // Steam 浮层（Shift+Tab）在 Electron 里可能不显示，见 README。
  try { sw.electronEnableSteamOverlay(); } catch {}
} catch (err) {
  console.log('[steam] not available:', err && err.message ? err.message : err);
}

// ---------- 窗口 ----------
function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 1024, minHeight: 640,
    backgroundColor: '#0b2233',
    title: '海战世界',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      backgroundThrottling: false,   // 房主切到后台时对战继续计算
    },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'app', 'index.html'));

  // 外部链接用系统浏览器打开（只允许 http/https），游戏窗口内不跳转到别的网站
  const openWeb = url => { if (/^https?:\/\//i.test(url)) shell.openExternal(url).catch(() => {}); };
  win.webContents.setWindowOpenHandler(({ url }) => { openWeb(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); openWeb(url); } });

  // F11 全屏，Ctrl+Shift+I 开发者工具（仅未打包时）
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (!app.isPackaged && input.control && input.shift && input.key.toLowerCase() === 'i') win.webContents.toggleDevTools();
  });

  // 冒烟测试：NUTAO_SMOKE=1 时加载完成后打印标题并退出
  if (process.env.NUTAO_SMOKE) {
    win.webContents.on('console-message', details => { if (details.level === 'error') console.log('[page error]', details.message); });
    win.webContents.once('did-finish-load', async () => {
      await new Promise(r => setTimeout(r, 2500));
      const info = await win.webContents.executeJavaScript(
        "JSON.stringify({title:document.title,server:document.getElementById('srv')&&document.getElementById('srv').value,sync:(document.getElementById('sync')||{}).textContent,ships:document.querySelectorAll('#adds canvas').length})");
      console.log('[smoke]', info);
      app.quit();
    });
  }
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
