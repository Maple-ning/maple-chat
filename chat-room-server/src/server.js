const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '../.env') })

const http = require('http')
const express = require('express')
const cors = require('cors')
const chatRoutes = require('./routes/chat')
const { attachChatSocket } = require('./socket/chatSocket')

const app = express()
const port = Number(process.env.PORT || 3002)

app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'chat-room-server' })
})

app.use('/api/chat', chatRoutes)
const chatUploadDir = process.env.CHAT_UPLOAD_DIR || path.join(__dirname, '../shared/chat-uploads')
app.use('/api/chat/uploads', express.static(chatUploadDir))

const server = http.createServer(app)
attachChatSocket(server)

server.listen(port, () => {
  console.log(`chat-room-server listening on http://localhost:${port}`)
  console.log('[chat] HTTP /api/chat, static /api/chat/uploads, Socket.io /api/chat-socket/')
})
