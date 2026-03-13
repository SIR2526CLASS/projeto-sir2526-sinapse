const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
	const header = req.headers.authorization || "";
	const [type, token] = header.split(" ");

	if (type !== "Bearer" || !token) {
		return res.status(401).json({ message: "missing or invalid authorization header" });
	}

	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET);
		req.user = payload; // { sub, email, iat, exp }
		return next();
	} catch {
		return res.status(401).json({ message: "invalid or expired token" });
	}
}

module.exports = requireAuth;
