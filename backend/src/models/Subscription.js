const mongoose = require("mongoose");

const SUBSCRIPTION_STATUSES = ["subscribed", "cancelled"];

const subscriptionSchema = new mongoose.Schema(
    {
        sessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Session",
            required: true,
            index: true,
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        status: {
            type: String,
            enum: SUBSCRIPTION_STATUSES,
            default: "subscribed",
            index: true,
        },

        // Set when the host starts and subscribers are notified
        notifiedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Subscription", subscriptionSchema);
module.exports.SUBSCRIPTION_STATUSES = SUBSCRIPTION_STATUSES;
