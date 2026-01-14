const mongoose = require("mongoose");
const Session = require("../models/Session");
const Subscription = require("../models/Subscription");
const Doc = require("../models/Doc");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function sameId(a, b) {
  return String(a) === String(b);
}


async function create(req, res) {
  try {
    const { title, startsAt } = req.body;

    if (title !== undefined && typeof title !== "string") {
      return res.status(400).json({ message: "title must be a string" });
    }

    let startsAtDate = null;
    if (startsAt !== undefined && startsAt !== null) {
      const date = new Date(startsAt);
      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({ message: "startsAt must be a valid date" });
      }
      startsAtDate = date;
    }

    const session = await Session.create({
      hostUserId: req.user.sub,
      title: typeof title === "string" && title.trim() ? title.trim() : undefined,
      startsAt: startsAtDate,
      status: "scheduled",
    });

    return res.status(201).json({
      id: session._id,
      hostUserId: session.hostUserId,
      title: session.title,
      startsAt: session.startsAt,
      status: session.status,
      startedAt: session.startedAt,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    });
  } catch (error) {
    console.error("Create session failed:", error);
    return res.status(400).json({ message: "Failed to create session" });
  }
}

async function list(req, res) {
  try {
    const sessions = await Session.find({})
      .sort({ createdAt: -1 })
      .select("hostUserId title startsAt status startedAt createdAt updatedAt");

    return res.json({
      sessions: sessions.map((session) => ({
        id: session._id,
        hostUserId: session.hostUserId,
        title: session.title,
        startsAt: session.startsAt,
        status: session.status,
        startedAt: session.startedAt,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
      })),
    });
  } catch (error) {
    console.error("List sessions failed:", error);
    return res.status(400).json({ message: "Failed to list sessions" });
  }
}

async function getById(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid session id" });

    const session = await Session.findById(id).select(
      "hostUserId title startsAt status startedAt createdAt updatedAt"
    );
    if (!session) return res.status(404).json({ message: "Session not found" });

    const userId = req.user.sub;
    const isHost = sameId(session.hostUserId, userId);

    let isSubscribed = false;
    if (!isHost) {
      const sub = await Subscription.findOne({
        sessionId: id,
        userId,
        status: "subscribed",
      }).select("_id");
      isSubscribed = !!sub;
    }

    const canSeeJoinLink = isHost || (isSubscribed && session.status === "live");

    let joinLink;
    if (canSeeJoinLink) {
      const withLink = await Session.findById(id).select("joinLink");
      joinLink = withLink?.joinLink || null;
    }

    return res.json({
      session: {
        id: session._id,
        hostUserId: session.hostUserId,
        title: session.title,
        startsAt: session.startsAt,
        status: session.status,
        startedAt: session.startedAt,
        joinLink: canSeeJoinLink ? joinLink : undefined,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
      },
      viewer: {
        isHost,
        isSubscribed,
        canSeeJoinLink,
      },
    });
  } catch (error) {
    console.error("Get session failed:", error);
    return res.status(400).json({ message: "Failed to get session" });
  }
}

async function updateJoinLink(req, res) {
  try {
    const { id } = req.params;
    const { joinLink } = req.body;

    if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid session id" });
    if (typeof joinLink !== "string" || !joinLink.trim()) {
      return res.status(400).json({ message: "joinLink must be a non-empty string" });
    }

    const session = await Session.findById(id).select("hostUserId status joinLink");
    if (!session) return res.status(404).json({ message: "Session not found" });

    if (!sameId(session.hostUserId, req.user.sub)) {
      return res.status(403).json({ message: "Forbidden: only host can set join link" });
    }

    session.joinLink = joinLink.trim();
    await session.save();

    return res.json({ message: "Join link updated" });
  } catch (error) {
    console.error("Update join link failed:", error);
    return res.status(400).json({ message: "Failed to update join link" });
  }
}

async function start(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid session id" });

    const session = await Session.findById(id).select("hostUserId status joinLink startedAt");
    if (!session) return res.status(404).json({ message: "Session not found" });

    if (!sameId(session.hostUserId, req.user.sub)) {
      return res.status(403).json({ message: "Forbidden: only host can start the session" });
    }

    if (session.status === "live") {
      return res.json({
        message: "Session already live",
        session: {
          id: session._id,
          status: session.status,
          startedAt: session.startedAt,
        },
      });
    }

    if (!session.joinLink) {
      return res.status(400).json({ message: "Join link must be set before starting" });
    }

    session.status = "live";
    session.startedAt = new Date();
    await session.save();

    const io = req.app.get("io");
    if (io) {
      const subscriptions = await Subscription.find({
        sessionId: session._id,
        status: "subscribed",
      }).select("userId");

      for (const sub of subscriptions) {
        io.to(`user:${sub.userId}`).emit("session:started", {
          sessionId: String(session._id),
          title: session.title,
          joinLink: session.joinLink,
          startedAt: session.startedAt,
        });
      }
    }


    return res.json({
      message: "Session started",
      session: {
        id: session._id,
        status: session.status,
        startedAt: session.startedAt,
      },
    });
  } catch (error) {
    console.error("Start session failed:", error);
    return res.status(400).json({ message: "Failed to start session" });
  }
}

async function getOrCreateDocument(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid session id" });
    }

    const session = await Session.findById(id);
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const userId = req.user.sub;
    const isHost = sameId(session.hostUserId, userId);

    if (!isHost) {
      const sub = await Subscription.findOne({
        sessionId: id,
        userId,
        status: "subscribed",
      });
      if (!sub) {
        return res.status(403).json({ message: "Not subscribed to this session" });
      }
    }

    let doc = await Doc.findOne({
      title: { $regex: `${session.title}.*Session Notes`, $options: "i" },
      author: session.hostUserId,
    });

    if (!doc) {
      doc = await Doc.create({
        title: `${session.title} - Session Notes`,
        kind: "richtext",
        format: "tiptap",
        topic: "Session",
        content: {
          type: "doc",
          content: [
            {
              type: "heading",
              attrs: { level: 1 },
              content: [{ type: "text", text: `${session.title}` }]
            },
            {
              type: "paragraph",
              content: [{ type: "text", text: "Start taking notes for this session..." }]
            }
          ]
        },
        author: session.hostUserId,
      });
    }

    return res.json({
      id: doc._id,
      title: doc.title,
      kind: doc.kind,
      format: doc.format,
      content: doc.content,
      text: doc.text,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      sessionId: id,
      isOwner: isHost,
    });
  } catch (error) {
    console.error("Get or create session document failed:", error);
    return res.status(400).json({ message: "Failed to get session document" });
  }
}

async function end(req, res) {
  try {
    const { id } = req.params;
    const { documentContent } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid session id" });
    }

    const session = await Session.findById(id);
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    const userId = req.user.sub;
    if (!sameId(session.hostUserId, userId)) {
      return res.status(403).json({ message: "Only the host can end the session" });
    }

    if (session.status !== "live") {
      return res.status(400).json({ message: "Session is not live" });
    }

    // Get all subscribers
    const subscriptions = await Subscription.find({
      sessionId: id,
      status: "subscribed",
    }).select("userId");

    const allUserIds = [session.hostUserId, ...subscriptions.map(s => s.userId)];
    const uniqueUserIds = Array.from(new Set(allUserIds.map(id => String(id))));

    const documentCopies = [];
    for (const targetUserId of uniqueUserIds) {
      try {
        const docCopy = await Doc.create({
          title: session.title,
          kind: "richtext",
          format: "tiptap",
          topic: "Session",
          content: documentContent || {
            type: "doc",
            content: [
              {
                type: "heading",
                attrs: { level: 1 },
                content: [{ type: "text", text: session.title }]
              }
            ]
          },
          author: targetUserId,
        });
        documentCopies.push({
          userId: targetUserId,
          documentId: docCopy._id,
        });
      } catch (err) {
        console.error(`Failed to create document copy for user ${targetUserId}:`, err);
      }
    }

    session.status = "ended";
    session.endedAt = new Date();
    await session.save();

    const io = req.app.get("io");
    if (io) {
      io.to(`session:${id}`).emit("session:ended", {
        sessionId: String(id),
        message: "Session has ended. Your copy has been saved.",
      });
    }

    return res.json({
      message: "Session ended successfully",
      session: {
        id: session._id,
        status: session.status,
        endedAt: session.endedAt,
      },
      documentCopies,
    });
  } catch (error) {
    console.error("End session failed:", error);
    return res.status(400).json({ message: "Failed to end session" });
  }
}

module.exports = {
  create,
  list,
  getById,
  getOrCreateDocument,
  updateJoinLink,
  start,
  end,
};