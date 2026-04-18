const express = require("express");
const cors = require("cors");
const path = require("path");

const eventRoutes = require("./routes/event.routes");
const ticketRoutes = require("./routes/ticket.routes");
const healthRoute = require("./routes/health.route");
const authRoutes = require("./routes/auth.routes");
const walletRoutes = require("./routes/wallet.routes");


const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.use("/api/health", healthRoute);
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/analytics", require("./routes/analytics.routes"));
app.use("/api/admin", require("./routes/admin.routes"));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});


module.exports = app;

