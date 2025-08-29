const express = require("express")
const { getAccounts } = require("../controllers/accountController")
const authMiddleware = require("../middlewares/authMiddleware")

const router = express.Router()

router.get("/", authMiddleware, getAccounts)

module.exports = router
