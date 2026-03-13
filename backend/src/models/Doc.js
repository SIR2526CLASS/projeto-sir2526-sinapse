const mongoose = require('mongoose');

const docSchema = new mongoose.Schema(
    {
        title: { type: String, trim: true, maxlength: 200 },
        kind: { type: String, enum: ["richtext", "diagram"], required: true },
        format: { type: String, required: true }, // ex "tiptap" or "excalidraw"
        content: { type: Object, required: true, default: {} }, // JSON
        text: { type: String }, // optional preview
        topic: { type: String, trim: true, maxlength: 200 },
        public: { type: Boolean, default: false },
        version: { type: Number, default: 1 },
        author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Doc", docSchema);
