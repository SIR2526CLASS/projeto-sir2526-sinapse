const User = require("../models/User");
const { hashPassword, comparePassword } = require("../utils/password");
const jwt = require("jsonwebtoken");


const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("Missing required env var: JWT_SECRET");

const JWT_EXPIRES_IN = "7d";

function signToken(user) {
    return jwt.sign(
        { sub: user._id.toString(), email: user.email },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
}

async function register(req, res) {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "name, email and password are required" });
        }
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({ message: "password must be at least 8 characters" });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const passwordHash = await hashPassword(password);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash,
        });

        const token = signToken(user);

        return res.status(201).json({
            token,
            user: { id: user._id, name: user.name, email: user.email },
        });
    } catch (error) {
        if (error && error.code === 11000) {
            return res.status(409).json({ message: "email already in use" });
        }

        console.error("Register failed:", error);
        return res.status(500).json({ message: "server error" });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "email and password are required" });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");
        if (!user) {
            return res.status(401).json({ message: "invalid credentials" });
        }

        const ok = await comparePassword(password, user.passwordHash);
        if (!ok) {
            return res.status(401).json({ message: "invalid credentials" });
        }

        const token = signToken(user);

        return res.json({
            token,
            user: { id: user._id, name: user.name, email: user.email },
        });
    } catch (error) {
        console.error("Login failed:", error);
        return res.status(500).json({ message: "server error" });
    }
}

module.exports = { register, login };
