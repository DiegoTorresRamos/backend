const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const db = require("../config/db")

const login = async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" })
    }

    const [users] = await db
      .getPool()
      .execute("SELECT user_id, user_name, user_password FROM users WHERE user_name = ?", [username])

    if (users.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    const user = users[0]

    let isValidPassword
    if (user.user_password.startsWith("$2")) {
      // Password is hashed
      isValidPassword = await bcrypt.compare(password, user.user_password)
    } else {
      // Password is plain text (for demo user diego)
      isValidPassword = password === user.user_password
    }

    if (!isValidPassword) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    const token = jwt.sign({ userId: user.user_id, username: user.user_name }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    })

    res.json({
      token,
      user: {
        id: user.user_id,
        username: user.user_name,
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ message: "Server error" })
  }
}

module.exports = { login }
