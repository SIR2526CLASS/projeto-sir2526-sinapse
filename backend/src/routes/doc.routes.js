const express = require("express");
const { create, update, getById, remove, search, list } = require("../controllers/doc.controller");
const requireAuth = require("../middleware/auth.middleware");
const router = express.Router();

router.post("/", requireAuth, create);
router.put("/:id", requireAuth, update);
router.get("/search", requireAuth, search);
router.get("/", requireAuth, list);
router.get("/:id", requireAuth, getById);
router.delete("/:id", requireAuth, remove);

module.exports = router;