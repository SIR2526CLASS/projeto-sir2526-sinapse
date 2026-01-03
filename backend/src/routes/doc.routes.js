const express = require("express");
const { create, getById, list } = require("../controllers/doc.controller");
const requireAuth = require("../middleware/auth.middleware");
const router = express.Router();

router.post("/", requireAuth, create);
router.get("/", requireAuth, list);
router.get("/:id", getById);

module.exports = router;
