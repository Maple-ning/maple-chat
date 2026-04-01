/** PM2：与 Nginx 中 /api-chat、/api/chat-socket 一致，默认端口 3002（.env 的 PORT） */
module.exports = {
  apps: [
    {
      name: 'chat-room-server',
      cwd: __dirname,
      script: './src/server.js',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_memory_restart: '200M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
}
