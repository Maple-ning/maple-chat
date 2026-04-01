/**
 * 读取项目根 .env，执行 sql/init.sql（可重复执行，表为 IF NOT EXISTS）
 */
const fs = require('fs')
const path = require('path')
const mysql = require('mysql2/promise')

require('dotenv').config({ path: path.resolve(__dirname, '../.env') })

async function main() {
  const sqlPath = path.resolve(__dirname, '../sql/init.sql')
  const sql = fs.readFileSync(sqlPath, 'utf8')
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  })
  try {
    await conn.query(sql)
    console.log('apply-sql: ok')
  } finally {
    await conn.end()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
