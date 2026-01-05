require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");

app.use(cors({
    origin: process.env.CLIENT_ORIGIN
}));

app.use(express.json());

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/docs", require("./routes/doc.routes"));
app.use("/api/sessions", require("./routes/session.routes"));

module.exports = app;
