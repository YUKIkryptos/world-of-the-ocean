# 海战世界 · 联机转发服务器

对战由房主的设备计算。这个服务器只负责在同一房间的玩家之间转发消息，不保存任何数据。

## 本地运行

```
npm install
npm start
```

- 默认端口是 8787，可以用环境变量修改：`PORT=9000 npm start`。
- 用浏览器打开 `http://localhost:8787`，看到 `ocean relay ok` 就说明服务器在运行。
- 游戏里的服务器地址填 `ws://localhost:8787`；同一局域网的其他电脑填 `ws://这台电脑的IP:8787`。

## 免费部署到 Render

仓库根目录的 `render.yaml` 已经写好设置：免费方案、新加坡机房、只有 `online-server` 里的文件改动时才重新部署。

1. 打开 https://render.com/deploy?repo=https://github.com/YUKIkryptos/world-of-the-ocean 并确认部署。
2. 完成后把得到的 `https://……onrender.com` 填进游戏的「服务器」。

机房地点建立后不能改，要换地点需要删掉重建。

## 部署到公网（以 Ubuntu 云服务器为例）

1. 买一个域名，添加一条 A 记录（例如 `relay.你的域名.com`），指向云服务器的 IP。
2. 在服务器上运行这个程序，二选一：
   - **Docker**：
     ```
     docker build -t online-server .
     docker run -d --restart=always -p 127.0.0.1:8787:8787 online-server
     ```
   - **直接运行**：安装 Node.js 20，然后运行 `npm install --omit=dev`，再用 `pm2` 或 systemd 让 `node server.js` 一直保持运行。
3. 安装 Caddy（https://caddyserver.com ），把 `/etc/caddy/Caddyfile` 写成：
   ```
   relay.你的域名.com {
       reverse_proxy localhost:8787
   }
   ```
   重启 Caddy，它会自动申请 HTTPS 证书。
4. 在防火墙或云服务商的安全组里开放 80 和 443 端口。
5. 游戏里的服务器地址填 `wss://relay.你的域名.com`。

为什么要用 `wss://`：游戏网页如果是通过 `https://` 打开的，浏览器会拒绝连接不加密的 `ws://` 地址。

## 内置限制

| 项目 | 上限 |
|---|---|
| 每个房间的连接数 | 8 |
| 每个连接加入的房间数 | 8 |
| 每条玩家状态 | 4 KB |
| 每个连接的消息速率 | 每秒 120 条，超出的直接丢弃 |
| 服务器总连接数 | 500（可用环境变量 `MAX_CLIENTS` 修改） |

另外，服务器每 15 秒检查一次连接，没有响应的连接会被断开。

## 安全提示

房间号只有 4 位数字，任何知道房间号的人都能进入房间。朋友之间玩没有问题；如果要公开运营，建议以后改用更长的房间号，或加入登录。
