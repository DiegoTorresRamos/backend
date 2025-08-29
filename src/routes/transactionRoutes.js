const express = require("express")
const { getTransactions, createTransfer, getTopExpenses } = require("../controllers/transactionController")
const authMiddleware = require("../middlewares/authMiddleware")

const router = express.Router()

router.get("/", authMiddleware, getTransactions)
router.post("/transfer", authMiddleware, createTransfer)
router.get("/top-expenses", authMiddleware, getTopExpenses)

module.exports = router
