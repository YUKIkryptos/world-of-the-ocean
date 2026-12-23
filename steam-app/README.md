# 海战世界 · Steam 桌面版（Electron）

这个项目用 Electron 把游戏打包成 Windows、Mac 或 Linux 程序，并可选接入 Steam（成就、浮层）。

## 需要的环境

- Node.js 20 或更新版本。
- 打 Windows 版：建议在 Windows 电脑上运行打包命令。打 Mac 版：需要在 Mac 上运行。

## 试运行

```
npm install
npm start
```

- 启动后，游戏以窗口形式打开，按 F11 切换全屏。
- `steamworks.js` 是可选依赖。如果它安装失败，或者 Steam 客户端没有运行，游戏仍然可以正常玩，只是没有 Steam 功能。
- 测试 Steam 接入：先打开 Steam 客户端并登录，再运行 `npm start`。终端里出现 `[steam] signed in as 你的昵称` 就说明接入成功。测试时用的是 Valve 的示例应用 Spacewar（AppID 480）。

## 配置 `config.json`

```json
{
  "server": "wss://relay.example.com",
  "steamAppId": 480
}
```

- `server`：联机服务器的默认地址，玩家仍然可以在游戏里自己修改。
- `steamAppId`：发布前改成你自己的 AppID（`steam_appid.txt` 也一起改）。
- 打包后，在程序旁边放一个同名的 `config.json`，可以覆盖内置的设置。不重新打包就能换服务器地址。

## 打包

```
npm run dist:win     # 输出到 dist/win-unpacked/，里面有 The World of the Ocean.exe
npm run dist:mac     # 在 Mac 上运行
npm run dist:linux
```

Steam 发布用的是解压后的文件夹，不需要安装程序。

## 上传到 Steam

1. 在 Steamworks 后台创建应用，记下 **AppID**，并为 Windows 创建一个 **Depot**，记下 **DepotID**。
2. 把 `config.json` 和 `steam_appid.txt` 里的 480 改成你的 AppID，然后重新运行 `npm run dist:win`。
3. 打开 `steam/app_build.vdf` 和 `steam/depot_build_win.vdf`，把里面的「你的AppID」「你的Windows DepotID」替换成真实编号。
4. 从 Steamworks 下载 SDK，用其中的 `steamcmd` 上传：
   ```
   steamcmd +login 你的Steam账号 +run_app_build 完整路径/steam/app_build.vdf +quit
   ```
5. 回到 Steamworks 后台：
   1. 在「SteamPipe → 版本」里，把刚上传的版本设为 default 分支。
   2. 在「安装 → 通用安装」里，添加启动选项，可执行文件填 `The World of the Ocean.exe`。
6. 填好商店页面，然后提交商店页面审核和版本审核。

## Steam 功能说明

- **成就**：先在 Steamworks 后台定义成就 ID，然后在游戏代码里调用 `window.nutaoHost.achievement('成就ID')`。目前游戏里还没有调用任何成就。
- **Shift+Tab 浮层**：Electron 程序默认可能不显示 Steam 浮层。这不影响上架和游戏本身。
- **存档位置**：存档保存在系统的应用数据文件夹里（Windows 是 `%APPDATA%\The World of the Ocean`）。如果要用 Steam 云同步，需要另外设置并测试。

## 上架前清单

- [ ] 加入 Steamworks，支付 Steam Direct 费用，取得 AppID 和 DepotID。
- [ ] 准备商店素材：各尺寸的胶囊图、截图、预告片和简介。
- [ ] 架好公网联机服务器（`wss://` 地址），并填进 `config.json`。
- [ ] 把 `config.json` 和 `steam_appid.txt` 里的测试编号 480 换成你自己的 AppID，把 `package.json` 里的 `appId`（`com.example.…`）和 `author` 换成你自己的。
- [ ] 舰船数据参考了《战舰世界》。不要使用它的名称、图片或模型，商店介绍里也不要暗示与它有关联。收费发售前，建议先请专业人士确认。
- [ ] 联机服务器能看到玩家的 IP 地址。如果公开运营，商店页面需要附上隐私说明。
