const db = require("../config/db")
const { updateAccountBalance } = require("./accountController")

const getTransactions = async (req, res) => {
  try {
    const userId = req.user.userId
    console.log("[v0] Getting transactions for user ID:", userId)

    const [transactions] = await db.getPool().execute(
      `
      SELECT t.transaction_id, t.destination_account, t.transaction_amount, 
             t.transaction_concept, t.transaction_created_at, a.account_number as from_account
      FROM transactions t 
      JOIN accounts a ON t.account_id = a.account_id 
      WHERE a.user_id = ? 
      ORDER BY t.transaction_created_at DESC
    `,
      [userId],
    )

    console.log("[v0] Found transactions:", transactions.length)
    res.json(transactions)
  } catch (error) {
    console.error("Get transactions error:", error)
    res.status(500).json({ message: "Database error" })
  }
}

const createTransfer = async (req, res) => {
  try {
    const { fromAccount, toAccount, amount, concept } = req.body
    const userId = req.user.userId

    // Validations
    if (!fromAccount || !toAccount || !amount) {
      return res.status(400).json({ message: "All fields are required" })
    }

    if (toAccount.length !== 8) {
      return res.status(400).json({ message: "Destination account must be 8 characters long" })
    }

    if (amount > 100000) {
      return res.status(400).json({ message: "Transfer amount cannot exceed 100,000" })
    }

    const [accounts] = await db
      .getPool()
      .execute("SELECT account_id, account_balance FROM accounts WHERE account_number = ? AND user_id = ?", [
        fromAccount,
        userId,
      ])

    if (accounts.length === 0) {
      return res.status(404).json({ message: "Source account not found" })
    }

    const account = accounts[0]
    if (account.account_balance < amount) {
      return res.status(400).json({ message: "Insufficient funds" })
    }

    // Create transaction
    const [result] = await db
      .getPool()
      .execute(
        "INSERT INTO transactions (account_id, destination_account, transaction_amount, transaction_concept) VALUES (?, ?, ?, ?)",
        [account.account_id, toAccount, amount, concept || "Transfer"],
      )

    // Update account balance
    const newBalance = Number.parseFloat(account.account_balance) - Number.parseFloat(amount)
    const updateSuccess = await updateAccountBalance(fromAccount, newBalance)

    if (!updateSuccess) {
      return res.status(500).json({ message: "Error updating balance" })
    }

    res.json({
      message: "Transfer completed successfully",
      transaction: {
        id: result.insertId,
        from_account: fromAccount,
        to_account: toAccount,
        amount: amount,
        concept: concept || "Transfer",
      },
    })
  } catch (error) {
    console.error("Create transfer error:", error)
    res.status(500).json({ message: "Error creating transaction" })
  }
}

const getTopExpenses = async (req, res) => {
  try {
    const userId = req.user.userId
    console.log("[v0] Getting top expenses for user ID:", userId)

    const [expenses] = await db.getPool().execute(
      `
      SELECT t.transaction_concept as concept, SUM(t.transaction_amount) as total_amount, COUNT(*) as count 
      FROM transactions t 
      JOIN accounts a ON t.account_id = a.account_id 
      WHERE a.user_id = ? AND t.transaction_concept IS NOT NULL
      GROUP BY t.transaction_concept 
      ORDER BY total_amount DESC 
      LIMIT 3
    `,
      [userId],
    )

    console.log("[v0] Found top expenses:", expenses.length)
    res.json(expenses)
  } catch (error) {
    console.error("Get top expenses error:", error)
    res.status(500).json({ message: "Database error" })
  }
}

module.exports = { getTransactions, createTransfer, getTopExpenses }
