const mysql = require("mysql2/promise")

class Database {
  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "examen_rsg",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    })

    this.testConnection()
  }

  async testConnection() {
    try {
      const connection = await this.pool.getConnection()
      console.log("✅ Connected to MySQL database successfully")
      connection.release()
    } catch (error) {
      console.error("❌ Error connecting to database:")
      console.error("Error code:", error.code)
      console.error("Error message:", error.message)

      if (error.code === "ER_ACCESS_DENIED_ERROR") {
        console.error("🔑 Access denied - check username and password")
      } else if (error.code === "ER_BAD_DB_ERROR") {
        console.error("🗄️ Database does not exist - check database name")
      } else if (error.code === "ECONNREFUSED") {
        console.error("🔌 Connection refused - check if MySQL server is running")
      }
    }
  }

  getPool() {
    return this.pool
  }
}

const db = new Database()
module.exports = db
