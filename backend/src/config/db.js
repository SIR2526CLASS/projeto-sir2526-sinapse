const mongoose = require("mongoose");

async function connectDatabase(uri) {
  if (!uri) {
    throw new Error("MongoDB URI is required");
  }

  await mongoose.connect(uri, { autoIndex: false });
  return mongoose.connection;
}

module.exports = { connectDatabase };
