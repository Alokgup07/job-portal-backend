const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { 
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword
 } = require("../controllers/userController")

// update logged-in user,s profile
router.patch("/profile", authMiddleware, updateProfile);
// change passward
router.patch("/change-password", authMiddleware, changePassword);
// forget password
router.post("/forgot-password", forgotPassword);
// Reset password
router.post("/reset-password", resetPassword);


module.exports = router;