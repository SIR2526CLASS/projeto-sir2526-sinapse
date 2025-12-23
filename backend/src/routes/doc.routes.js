const express = require("express");
const { create, getById } = require("../controllers/doc.controller");
const requireAuth = require("../middleware/auth.middleware");
const router = express.Router();

router.post("/", requireAuth, create);
router.get("/:id", getById);

module.exports = router;
