require("dotenv").config();

const express = require("express");
const { connectDatabase } = require("./config/db");

const app = express();

async function startServer() {
  try {
    await connectDatabase(process.env.MONGODB_URI);

    const PORT = Number(process.env.PORT) || 4000;

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
