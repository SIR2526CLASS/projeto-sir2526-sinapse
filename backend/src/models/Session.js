const mongoose = require("mongoose");

const SESSION_STATUSES = ["scheduled", "live", "ended", "cancelled"];

const sessionSchema = new mongoose.Schema(
    {
        hostUserId: {
            type: mongoose.Schema.Types.ObjectId, ref: "User",
            required: true,
            immutable: true,
        },
        title: {
            type: String,
            trim: true,
            default: "Mentoring session",
            maxlength: 120,
        },

        startsAt: {
            type: Date,
            default: null,
        },

        status: {
            type: String,
            enum: SESSION_STATUSES,
            default: "scheduled",
        },

        joinLink: {
            type: String,
            trim: true,
            default: null,
            maxlength: 2048,
            select: false,
        },

        startedAt: {
            type: Date,
            default: null,
        },

        endedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

sessionSchema.methods.canEdit = function(userId) {
    return this.hostUserId.equals(userId) && this.status === "live";
};

module.exports = mongoose.model("Session", sessionSchema);
module.exports.SESSION_STATUSES = SESSION_STATUSES;
