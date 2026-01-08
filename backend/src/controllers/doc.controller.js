const Doc = require("../models/Doc");

// CREATE
async function create(req, res) {
    try {
        const { title, kind, format, content, topic, text } = req.body;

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
            author: req.user.sub, // protected route
        });

        return res.status(201).json({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            topic: doc.topic,
            text: doc.text,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        });
    } catch (error) {
        console.error("Create document failed:", error);
        return res.status(400).json({ message: "Failed to create document" });
    }
}

// UPDATE
async function update(req, res) {
    const { id } = req.params;
    const { title, kind, format, content, text, topic } = req.body;

    if (!title || !kind || !format || !content) {
        return res.status(400).json({ message: "title, kind, format and content are required" });
    }

    try {
        const doc = await Doc.findOneAndUpdate(
            { _id: id, author: req.user.sub }, // Only Author
            {
                title: title.trim(),
                kind,
                format,
                content,
                text: typeof text === 'string' ? text.trim() : undefined,
                topic: typeof topic === 'string' ? topic.trim() : undefined,
                updatedAt: Date.now()
            },
            { new: true }
        );

        if (!doc) {
            return res.status(404).json({ message: "Document not found or not authorized" });
        }

        return res.status(200).json({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            content: doc.content,
            topic: doc.topic,
            text: doc.text,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        });
    } catch (error) {
        console.error("Update document failed:", error);
        return res.status(400).json({ message: "Failed to update document" });
    }
}

// GET BY ID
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
            content: doc.content,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        });

    } catch (error) {
        console.error("Get document failed:", error);
        return res.status(400).json({ message: "Invalid document id" });
    }
}

// DELETE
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

// SEARCH
async function search(req, res) {
    const { q, kind, format } = req.query; // q = Que
    const filter = { author: req.user.sub };

    // TITLE OR TEXT
    if (q) {
        filter.$or = [
            { title: { $regex: q, $options: "i" } }, // option "i" -> case insensitive
            { text: { $regex: q, $options: "i" } }
        ];
    }
    if (kind) filter.kind = kind; // kind -> type of document
    if (format) filter.format = format; // format -> format of document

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

// LIST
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
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        })));
    } catch (error) {
        console.error("List documents failed:", error);
        return res.status(400).json({ message: "Failed to list documents" });
    }
}

module.exports = { create, update, getById, remove, search, list };