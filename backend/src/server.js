const http = require("http");
const app = require("./app");
const { connectDatabase } = require("./config/db");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

async function startServer() {
  try {
    await connectDatabase(process.env.MONGODB_URI);

    const PORT = Number(process.env.PORT) || 4000;

    const server = http.createServer(app);

    // attach socket.io
    const io = new Server(server, {
      cors: { origin: process.env.CLIENT_ORIGIN }
    });

    app.set("io", io);

    io.use((socket, next) => {
      try {
        const token = socket.handshake.auth?.token;
        if (!token) return next(new Error("Unauthorized"));

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = payload.sub;

        // Join a per-user room so you can emit to all tabs/devices
        socket.join(`user:${socket.userId}`);

        return next();
      } catch (error) {
        return next(new Error("Unauthorized"));
      }
    });

    io.on("connection", (socket) => {
      console.log("socket connected", socket.userId, socket.id);

      socket.on("disconnect", () => {
        console.log("socket disconnected", socket.userId, socket.id);
      });
    });

    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
