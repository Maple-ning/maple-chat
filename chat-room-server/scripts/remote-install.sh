#!/usr/bin/env bash
set -euo pipefail
mkdir -p /home/chat-room-server
tar -xzf /tmp/chat-room-server-deploy.tgz -C /home/chat-room-server
{
  echo PORT=3002
  grep -E '^DB_' /home/blog-server/shared/.env
} > /home/chat-room-server/.env
chmod 600 /home/chat-room-server/.env
mkdir -p /home/chat-room-server/shared/chat-uploads
cd /home/chat-room-server
npm ci --omit=dev
npm run sql:init
pm2 delete chat-room-server 2>/dev/null || true
pm2 start ecosystem.config.cjs
pm2 save
curl -sS http://127.0.0.1:3002/health
echo ""
