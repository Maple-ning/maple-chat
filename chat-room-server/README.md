# chat-room-server

聊天室独立后端：REST（`/api/chat`）、图片静态（`/api/chat/uploads`）、Socket.io（路径 `/api/chat-socket/`）。

## 环境

复制 `.env.example` 为 `.env`，配置 MySQL（可与 `blog-server` 共用 `blog_db`）。

建表：

```bash
mysql -u root -p < sql/init.sql
```

若库名不是 `blog_db`，先编辑 `sql/init.sql` 中的 `USE ...`。

## 开发

```bash
npm install
npm run dev
```

默认端口 `3002`（`PORT`）。

上传目录默认 `shared/chat-uploads`，可用 `CHAT_UPLOAD_DIR` 覆盖。

## 与 chat-room 前端联调

前端 `VITE_API_BASE_URL` 默认为 `/api-chat`，Vite 会把 `/api-chat` 代理到本服务并改写为 `/api`。

生产环境 Nginx 示例见本仓库 Cursor 项目中的 `deploy/README.md`（`location ^~ /api-chat/` 与 `location ^~ /api/chat-socket/`）。
