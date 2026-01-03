const Doc = require("../models/Doc");

async function create(req, res) {
    try {
        const { title, kind, format, content, topic } = req.body;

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
            topic: typeof topic === 'string' ? topic.trim() : undefined,
            author: req.user.sub, // protected route
        });

        return res.status(201).json({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            topic: doc.topic,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        });
    } catch (error) {
        console.error("Create document failed:", error);
        return res.status(400).json({ message: "Failed to create document" });
    }
}



async function getById(req, res) {
    const { id } = req.params;
    try {

        const doc = await Doc.findById(id);

        if (!doc) {
            return res.status(404).json({ message: "Document not found" });
        }

        return res.status(201).json({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            topic: doc.topic,
            content: doc.content,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        });

    } catch (error) {
        console.error("Get document failed:", error);
        return res.status(400).json({ message: "Invalid document id" });
    }
}

async function list(req, res) {
    try {
        const docs = await Doc.find({ author: req.user.sub }).sort({ updatedAt: -1 });

        const result = docs.map(doc => ({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
            topic: doc.topic,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        }));

        return res.status(200).json(result);
    } catch (error) {
        console.error("List documents failed:", error);
        return res.status(400).json({ message: "Failed to list documents" });
    }
}

module.exports = { create, getById, list };
