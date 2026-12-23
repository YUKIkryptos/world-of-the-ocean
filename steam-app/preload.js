// 预加载脚本：把默认联机服务器地址和 Steam 成就接口交给游戏页面。
const { contextBridge, ipcRenderer } = require('electron');
const cfg = ipcRenderer.sendSync('nutao:cfg') || {};
contextBridge.exposeInMainWorld('NUTAO_DEFAULT_SERVER', cfg.server || 'ws://localhost:8787');
contextBridge.exposeInMainWorld('nutaoHost', {
  platform: 'steam',
  steam: !!cfg.steam,
  // 以后给游戏加成就时调用：window.nutaoHost.achievement('FIRST_WIN')
  achievement: id => ipcRenderer.send('nutao:achievement', String(id)),
});
