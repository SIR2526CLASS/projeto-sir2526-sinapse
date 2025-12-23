const Doc = require("../models/Doc");

async function create(req, res) {
    try {
        const { title, kind, format, content } = req.body;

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
            author: req.user.sub, // protected route
        });

        return res.status(201).json({
            id: doc._id,
            title: doc.title,
            kind: doc.kind,
            format: doc.format,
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
            content: doc.content,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        });

    } catch (error) {
        console.error("Get document failed:", error);
        return res.status(400).json({ message: "Invalid document id" });
    }
}

module.exports = { create, getById };
