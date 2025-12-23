const express = require("express");
const { register, login } = require("../controllers/auth.controller");
const requireAuth = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// protected route
router.get("/me", requireAuth, (req, res) => {
    res.json({
        user: {
            id: req.user.sub,
            email: req.user.email,
        },
    });
});

module.exports = router;
