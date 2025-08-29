const db = require("../config/db")

const getAccounts = async (req, res) => {
  try {
    const userId = req.user.userId
    console.log("[v0] Getting accounts for user ID:", userId)

    const [accounts] = await db
      .getPool()
      .execute(
        "SELECT account_id, account_number, account_balance, account_created_at FROM accounts WHERE user_id = ?",
        [userId],
      )

    console.log("[v0] Found accounts:", accounts.length)
    res.json(accounts)
  } catch (error) {
    console.error("Get accounts error:", error)
    res.status(500).json({ message: "Database error" })
  }
}

const updateAccountBalance = async (accountNumber, newBalance) => {
  try {
    await db
      .getPool()
      .execute("UPDATE accounts SET account_balance = ? WHERE account_number = ?", [newBalance, accountNumber])
    return true
  } catch (error) {
    console.error("Update balance error:", error)
    return false
  }
}

module.exports = { getAccounts, updateAccountBalance }
