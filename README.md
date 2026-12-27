# 海战世界 · The World of the Ocean · ワールドオブオーシャン

**中文** | [English](README.en.md)

俯视角即时战略海战游戏。编组舰队，在战争迷雾中用侦察、雷达和舰载机找到对手，指挥多艘战舰作战。

整个游戏是一个 HTML 文件，用浏览器打开就能玩，支持电脑和手机，界面有中文、英文、日文。

![战斗画面](docs/battle.jpg)

![编队画面](docs/fleet.jpg)

## 内容

- **193 艘战舰**：二战 118 艘、冷战 51 艘、旗舰 24 艘，来自美、日、德、英、苏、法、意、中、俄。
- **五种玩法**：人机对战（5 档难度）、剧情模式（4 条战线共 38 关）、任务模式（每日挑战和随机任务）、沙盒模式（最多 40 对 40）、2–4 人联机。
- **武器与侦察**：主炮、鱼雷、导弹、深弹、水雷、舰载机编队、反潜直升机、潜艇、烟幕、雷达和水听。
- **20 张地图**：其中 12 张参照真实海域的地形，例如铁底湾、苏里高海峡、塞班岛、丹麦海峡、直布罗陀海峡。
- **占领据点**、部件损伤与损管、昼夜和天气、29 位舰长与军衔、各国战舰特色。
- **房间规则**：联机时房主可以限制鱼雷、导弹和舰载机的操作方式，以及舰种、时代、舰船数量、地图大小等。
- **详细战报**：战斗后可以查看双方每艘船的伤害、命中率、侦察和击沉。
- 快捷键可以全部自定义，音效和音乐由程序实时合成。

## 开始玩

下载本仓库，双击 `index.html` 即可单机游玩。存档保存在浏览器里。

联机也不用安装任何东西：打开「联机对战」，一人创建房间，其他人输入 4 位房间号加入。

### 基本操作

| 操作 | 电脑 | 手机 |
|---|---|---|
| 选中战舰 | 点击，或按住拖动框选 | 点击战舰或下方卡片 |
| 移动 / 攻击 | 点海面 / 点敌舰 | 同左 |
| 多段移动 | 按住 Shift 依次点击 | 先点「航点」再依次点击 |
| 移动视角 / 缩放 | WASD 或方向键 / 滚轮 | 拖动 / 双指缩放 |

其余操作见游戏内的教程、说明和设置。

## 文件夹

| 路径 | 用途 |
|---|---|
| `index.html` | 生成好的游戏，直接打开 |
| `source/` | 游戏源代码、翻译和生成脚本 |
| `online-server/` | 联机转发服务器（Node.js），[说明](online-server/README.md) |
| `render.yaml` | Render 部署设置 |
| `steam-app/` | 桌面版打包项目（Electron），[说明](steam-app/README.md) |

## 联机

游戏默认使用部署在 Render 免费方案上的服务器 `wss://world-of-the-ocean.onrender.com`，不用自己填写。一段时间没人用时它会休眠，游戏会自动唤醒并等待，大约需要 1 分钟。

下面的办法用来建立你自己的服务器。

### 办法一：免费部署到 Render（不用自己的电脑）

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/YUKIkryptos/world-of-the-ocean)

1. 点上面的按钮，或在 Render 里选 New → Blueprint，再选这个仓库。设置已经写在 `render.yaml` 里，确认后就会开始部署。
2. 部署完成后，会得到 `https://……onrender.com` 这样的网址。用浏览器打开，看到 `ocean relay ok` 就说明服务器在运行。
3. 把这个网址填进游戏的「联机对战 → 服务器」，所有玩家填同一个。`https://` 开头的网址可以直接粘贴。

想把它设为默认地址，就写进 `source/server.json` 的 `default`，再重新生成游戏。

### 办法二：在自己的电脑上运行

1. 安装 Node.js 20 或更新版本。
2. 在 `online-server` 里运行 `npm install`，再运行 `npm start`。
3. 打开游戏 → 联机对战，「服务器」填 `ws://localhost:8787`。同一局域网的其他电脑填 `ws://这台电脑的IP:8787`。
4. 一人创建房间，其他人输入 4 位房间号加入。

要用自己的云服务器和外地朋友玩，需要把服务器放到公网。如果游戏网页用 `https://` 打开（例如 GitHub Pages），服务器地址必须是 `wss://`，做法见 [online-server/README.md](online-server/README.md)。

对战由房主的设备计算，房主要让游戏保持在前台。

## 用链接直接玩（GitHub Pages）

在仓库的 Settings → Pages 里，把 Source 选为「Deploy from a branch」，分支选 `main`，文件夹选 `/ (root)`，保存。几分钟后会得到 `https://你的用户名.github.io/仓库名/` 这样的链接，打开就能单机游玩。

## 修改游戏

源代码是 `source/game.html`，界面文字以中文写在里面，英文和日文在 `source/i18n/dict.json`。改完后运行：

```
cd source
python3 build_standalone.py
```

这会重新生成 `index.html` 和 `steam-app/app/index.html`。新增中文文字后，脚本会列出缺少翻译的词条（MISSING），补进 `dict.json`（格式 `"中文": ["English", "日本語"]`）再运行一次。

代码和存档里的 `nutao` 是旧的内部代号，玩家看不到。保留它是为了让现有存档继续有效。

## 说明

- 舰船数据参考《战舰世界》公开资料与史实，并按本游戏比例简化。本作是非官方的同人游戏，与 Wargaming 没有关联，也没有使用它的图片、模型或声音。
- 黄金只是游戏内的数值，目前没有接入任何支付，无法购买。
- 第三方组件的许可见 [THIRD_PARTY.md](THIRD_PARTY.md)。
- 版本记录见 [CHANGELOG.md](CHANGELOG.md)。旧版本保留在 `version/版本号` 分支里，在 GitHub 页面左上角的分支菜单中可以切换和下载。
