const accountController = require("../controllers/account.controller")
const authMiddleware = require("../middleware/auth.middleware")
const admin = require("../controllers/admin.controller")
const express = require("express")

const router = express.Router()

router.post("/create-account",authMiddleware, accountController.createAccount)
router.post("/deposit",authMiddleware, accountController.depositMoney)

router.get("/get-balance", authMiddleware, accountController.viewBalance)
router.post("/withdraw", authMiddleware, accountController.withdrawMoney)
router.post("/transfer", authMiddleware, accountController.transferMoney)

router.get("/history", authMiddleware, accountController.getAllRecords)
router.get("/", authMiddleware, admin.getAllUser)

module.exports = router;