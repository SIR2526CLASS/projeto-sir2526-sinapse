const express = require("express");
const sessions = require("../controllers/session.controller");
const subscriptions = require("../controllers/subscription.controller");
const requireAuth = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", requireAuth, sessions.list);
router.post("/", requireAuth, sessions.create);

router.get("/:id", requireAuth, sessions.getById);
router.get("/:id/document", requireAuth, sessions.getOrCreateDocument);

router.patch("/:id/join-link", requireAuth, sessions.updateJoinLink);
router.post("/:id/start", requireAuth, sessions.start);
router.post("/:id/end", requireAuth, sessions.end);

router.post("/:id/subscribe", requireAuth, subscriptions.subscribe);
router.post("/:id/unsubscribe", requireAuth, subscriptions.unsubscribe);

module.exports = router;
