const mysql = require('mysql2')
require('dotenv').config()

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    dateStrings: true,
    connectionLimit: 5,
    maxIdle: 5,
    idleTimeout: 60000,
    enableKeepAlive: true
})

db.getConnection((err, connection) => {
    if (err) {
        console.log(`ERROR ${err}`)
        return
    }
    console.log("DB connected")
    connection.release()
})

module.exports = db