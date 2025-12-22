const User = require("../models/User");

async function createUser(req, res) {
    try {
        const user = await User.create(req.body);

        res.status(201).json({
            id: user._id,
            name: user.name,
            email: user.email,
        });
    } catch (error) {
        console.error("Create user failed:", error);
        res.status(400).json({ message: "Failed to create user" });
    }
}

async function getAllUsers(req, res) {
    try {
        const users = await User.find().select("name email");

        res.json(users);
    } catch (error) {
        console.error("Fetch users failed:", error);
        res.status(500).json({ message: "Failed to fetch users" });
    }
}

module.exports = { createUser, getAllUsers };
