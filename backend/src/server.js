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

        socket.join(`user:${socket.userId}`);

        return next();
      } catch (error) {
        return next(new Error("Unauthorized"));
      }
    });

    io.on("connection", (socket) => {
      console.log("Socket connected:", socket.userId, socket.id);
      console.log("Total connections:", io.engine.clientsCount);

      socket.on("join:session", (data) => {
        const { sessionId } = data;
        if (sessionId) {
          socket.join(`session:${sessionId}`);
          const roomSize = io.sockets.adapter.rooms.get(`session:${sessionId}`)?.size || 0;
          console.log(`User ${socket.userId} joined session ${sessionId} (${roomSize} users in room)`);
          
          io.to(`session:${sessionId}`).emit("session:user-count", {
            sessionId,
            userCount: roomSize,
          });
        }
      });

      socket.on("document:update", (data) => {
        const { sessionId, documentId, content } = data;
        console.log(`Document update from user ${socket.userId}`);
        console.log(`Session: ${sessionId}, Document: ${documentId}`);
        
        if (sessionId) {
          const roomSize = io.sockets.adapter.rooms.get(`session:${sessionId}`)?.size || 0;
          console.log(`Broadcasting to ${roomSize} users in session:${sessionId}`);
          
          socket.to(`session:${sessionId}`).emit("document:update", {
            documentId,
            content,
            userId: socket.userId,
          });
          console.log(`Broadcasted to ${roomSize - 1} other users`);
        }
      });

      socket.on("disconnect", () => {
        console.log("Socket disconnected:", socket.userId, socket.id);
        console.log("Total connections:", io.engine.clientsCount);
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
