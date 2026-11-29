const authController = require("../controllers/auth.controller")
const authMiddleware = require("../middleware/auth.middleware")
const express = require("express")

const router = express.Router();

router.post("/register", authController.registerUser)
router.post("/verify", authController.verifyUser)
router.post("/login", authController.loginUser)
router.post("/update", authMiddleware, authController.updateUserInfo)
router.post("/logout", authMiddleware, authController.logOut)

router.get("/me", authMiddleware, (req,res) => {
    res.status(200).json({
        message:"User authenticated successfully",
    user:{
        id:req.user._id,
        fullname:req.user.fullname,
        email:req.user.email,
        role:req.user.role
    }

    })
    })
module.exports = router;