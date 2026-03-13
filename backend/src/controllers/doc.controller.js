const Doc = require("../models/Doc");

async function create(req, res) {
    try {
        const { title, kind, format, content, topic, text, public: isPublic } = req.body;

        if (!title || !kind || !format || !content) {
            return res.status(400).json({ message: "title, kind, format and content are required" });
        }

        if (typeof title !== "string") {
            return res.status(400).json({ message: "title must be a string" });
        }

        const doc = await Doc.create({
            title: title.trim(),
            kind,
            format,
            content,
            text: typeof text === 'string' ? text.trim() : undefined,
            topic: typeof topic === 'string' ? topic.trim() : undefined,
            public: !!isPublic,
            author: req.user.sub, // protected route
        });

        return res.status(201).json({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            topic: doc.topic,
            text: doc.text,
            public: doc.public,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        });
    } catch (error) {
        console.error("Create document failed:", error);
        return res.status(400).json({ message: "Failed to create document" });
    }
}

async function update(req, res) {
    const { id } = req.params;
    const { title, kind, format, content, text, topic, public: isPublic } = req.body;

    try {
        const updateDoc = {};
        if (typeof title === 'string') updateDoc.title = title.trim();
        if (typeof kind === 'string') updateDoc.kind = kind;
        if (typeof format === 'string') updateDoc.format = format;
        if (typeof content !== 'undefined') updateDoc.content = content;
        if (typeof text === 'string') updateDoc.text = text.trim();
        if (typeof topic === 'string') updateDoc.topic = topic.trim();
        if (typeof isPublic === 'boolean') updateDoc.public = isPublic;
        updateDoc.updatedAt = Date.now();

        const doc = await Doc.findOneAndUpdate(
            { _id: id, author: req.user.sub }, // Only Author
            updateDoc,
            { new: true }
        );

        if (!doc) {
            return res.status(404).json({ message: "Document not found" });
        }

        const isAuthor = String(doc.author) === String(req.user.sub);

        if (!isAuthor) {
            if (!doc.title.includes("Session Notes")) {
                return res.status(403).json({ message: "Not authorized to update this document" });
            }
            const Session = require("../models/Session");
            const Subscription = require("../models/Subscription");

            const sessionTitleBase = doc.title.replace(/ - Session Notes$/, "");
            const session = await Session.findOne({
                title: sessionTitleBase,
                status: "live"
            });

            if (!session) {
                return res.status(403).json({ message: "Not authorized to update this document" });
            }

            const isHost = String(session.hostUserId) === String(req.user.sub);
            if (!isHost) {
                const subscription = await Subscription.findOne({
                    sessionId: session._id,
                    userId: req.user.sub,
                    status: "subscribed"
                });

                if (!subscription) {
                    return res.status(403).json({ message: "Not authorized to update this document" });
                }
            }
        }

        doc.title = title.trim();
        doc.kind = kind;
        doc.format = format;
        doc.content = content;
        doc.text = typeof text === 'string' ? text.trim() : undefined;
        doc.topic = typeof topic === 'string' ? topic.trim() : undefined;
        doc.updatedAt = Date.now();

        await doc.save();

        return res.status(200).json({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            content: doc.content,
            topic: doc.topic,
            text: doc.text,
            public: doc.public,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        });
    } catch (error) {
        console.error("Update document failed:", error);
        return res.status(400).json({ message: "Failed to update document", error: error.message });
    }
}

async function getById(req, res) {
    const { id } = req.params;
    try {
        const doc = await Doc.findById(id);

        if (!doc) {
            return res.status(404).json({ message: "Document not found" });
        }

        return res.status(200).json({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            topic: doc.topic,
            text: doc.text,
            public: doc.public,
            content: doc.content,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        });

    } catch (error) {
        console.error("Get document failed:", error);
        return res.status(400).json({ message: "Invalid document id" });
    }
}

async function remove(req, res) {
    const { id } = req.params;
    try {
        const doc = await Doc.findOneAndDelete({ _id: id, author: req.user.sub });
        if (!doc) {
            return res.status(404).json({ message: "Document not found or not authorized" });
        }
        return res.status(200).json({ message: "Document deleted" });
    } catch (error) {
        console.error("Delete document failed:", error);
        return res.status(400).json({ message: "Failed to delete document" });
    }
}

async function search(req, res) {
    const { q, kind, format } = req.query;
    const filter = { author: req.user.sub };

    // TITLE OR TEXT
    if (q) {
        filter.$or = [
            { title: { $regex: q, $options: "i" } },
            { text: { $regex: q, $options: "i" } }
        ];
    }
    if (kind) filter.kind = kind;
    if (format) filter.format = format;

    try {
        const docs = await Doc.find(filter).sort({ updatedAt: -1 });
        return res.status(200).json(docs.map(doc => ({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        })));
    } catch (error) {
        console.error("Search documents failed:", error);
        return res.status(400).json({ message: "Failed to search documents" });
    }
}

async function list(req, res) {
    try {
        const docs = await Doc.find({ author: req.user.sub }).sort({ updatedAt: -1 });

        return res.status(200).json(docs.map(doc => ({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            topic: doc.topic,
            text: doc.text,
            public: doc.public,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        })));
    } catch (error) {
        console.error("List documents failed:", error);
        return res.status(400).json({ message: "Failed to list documents" });
    }
}

// Public documents listing (top-level)
async function listPublic(req, res) {
    try {
        const docs = await Doc.find({ public: true }).sort({ updatedAt: -1 });
        return res.status(200).json(docs.map(doc => ({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            topic: doc.topic,
            text: doc.text,
            public: doc.public,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
            author: doc.author,
        })));
    } catch (error) {
        console.error("List public documents failed:", error);
        return res.status(400).json({ message: "Failed to list public documents" });
    }
}
async function copy(req, res) {
    const { id } = req.params;
    try {
        const src = await Doc.findById(id);
        if (!src) return res.status(404).json({ message: "Source document not found" });

        const newDoc = await Doc.create({
            title: `Copy of ${src.title}`,
            kind: src.kind,
            format: src.format,
            content: src.content,
            text: src.text,
            topic: src.topic,
            public: false,
            author: req.user.sub,
        });

        return res.status(201).json({
            id: newDoc._id,
            title: newDoc.title,
            kind: newDoc.kind,
            format: newDoc.format,
            topic: newDoc.topic,
            text: newDoc.text,
            public: newDoc.public,
            createdAt: newDoc.createdAt,
            updatedAt: newDoc.updatedAt,
        });
    } catch (error) {
        console.error("Copy document failed:", error);
        return res.status(400).json({ message: "Failed to copy document" });
    }
}
module.exports = { create, update, getById, remove, search, list, listPublic, copy };
