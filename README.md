# 聊天室

前后端分离的在线聊天室：支持实时消息（Socket.io）、HTTP 接口与 MySQL 存储。

## 在线访问

**演示地址：** [http://8.163.46.202/chat](http://8.163.46.202/chat)

## 源码仓库（GitHub）

[https://github.com/Maple-ning/maple-chat](https://github.com/Maple-ning/maple-chat)

## 项目结构

| 目录 | 说明 |
|------|------|
| `chat-room` | 前端：Vue 3 + Vite + TypeScript，Ant Design Vue、Tailwind CSS |
| `chat-room-server` | 后端：Express + Socket.io，数据层 MySQL |

## 本地开发（简要）

**前端**（`chat-room`）：

```bash
cd chat-room
npm install
npm run dev
```

**后端**（`chat-room-server`）：

```bash
cd chat-room-server
npm install
# 配置环境变量（如数据库连接）后：
npm run dev
```

具体数据库初始化可参考服务端目录内的脚本（如 `npm run sql:init`）。
