const express = require("express");

const router = express.Router();

const {registerUser, loginUser} = require("../controllers/authController");

// router.post("/register", (req, res) => {
//     res.send("Registration route is working!");
// });

router.post("/register", registerUser);
router.post("/login", loginUser);

module.exports = router;