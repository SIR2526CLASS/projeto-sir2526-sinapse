const mongoose = require("mongoose");
const Session = require("../models/Session");
const Subscription = require("../models/Subscription");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function subscribe(req, res) {
  try {
    const { id } = req.params; // sessionId
    if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid session id" });

    const session = await Session.findById(id).select("_id status");
    if (!session) return res.status(404).json({ message: "Session not found" });
    if (session.status === "cancelled") return res.status(400).json({ message: "Session is cancelled" });

    const userId = req.user.sub;

    let subscription = await Subscription.findOne({ sessionId: id, userId });

    if (!subscription) {
      subscription = new Subscription({ sessionId: id, userId });
    }

    subscription.status = "subscribed";
    await subscription.save();

    return res.json({
      message: "Subscribed",
      subscription: {
        id: subscription._id,
        sessionId: subscription.sessionId,
        userId: subscription.userId,
        status: subscription.status,
        createdAt: subscription.createdAt,
        updatedAt: subscription.updatedAt,
      },
    });
  } catch (error) {
    console.error("Subscribe failed:", error);
    return res.status(400).json({ message: "Failed to subscribe" });
  }
}

async function unsubscribe(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid session id" });

    const userId = req.user.sub;

    let subscription = await Subscription.findOne({ sessionId: id, userId });

    if (!subscription) {
      subscription = new Subscription({ sessionId: id, userId });
    }

    subscription.status = "cancelled";
    await subscription.save();

    return res.json({
      message: "Unsubscribed",
      sub: subscription
        ? {
          id: subscription._id,
          sessionId: subscription.sessionId,
          userId: subscription.userId,
          status: subscription.status,
          createdAt: subscription.createdAt,
          updatedAt: subscription.updatedAt,
        }
        : null,
    });
  } catch (error) {
    console.error("Unsubscribe failed:", error);
    return res.status(400).json({ message: "Failed to unsubscribe" });
  }
}

module.exports = { subscribe, unsubscribe };
