const Ticket = require("../models/Ticket");
const AuditLog = require("../models/AuditLog");
const WalletTransaction = require("../models/walletTransaction");
const mongoose = require("mongoose");

/* ======================================================
   TOTAL SALES FOR EVENT
====================================================== */
exports.getEventSales = async (req, res) => {
  try {
    const { eventId } = req.params;

    const result = await Ticket.aggregate([
      {
        $match: {
          event: new mongoose.Types.ObjectId(eventId),
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$originalPrice" },
          ticketsSold: { $sum: 1 },
        },
      },
    ]);

    res.json(result[0] || { totalRevenue: 0, ticketsSold: 0 });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch event sales" });
  }
};

/* ======================================================
   TOP USERS (SPENDERS)
====================================================== */
exports.getTopUsers = async (req, res) => {
  try {
    const result = await AuditLog.aggregate([
      { $match: { action: "TICKET_PURCHASED" } },
      {
        $group: {
          _id: "$user",
          totalSpent: { $sum: "$metadata.price" },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch top users" });
  }
};

/* ======================================================
   FAILED TX MONITOR
====================================================== */
exports.getFailedTransactions = async (req, res) => {
  try {
    const failed = await AuditLog.find({ txStatus: "FAILED" })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(failed);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch failed transactions" });
  }
};

/* ======================================================
   GLOBAL DASHBOARD ANALYTICS (NEW)
====================================================== */
exports.getAnalytics = async (req, res) => {
  try {
    // Total tickets created
    const totalTickets = await Ticket.countDocuments();

    // Total revenue (all debits = money spent)
    const revenueAgg = await WalletTransaction.aggregate([
      { $match: { type: "DEBIT" } },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    // Resale volume
    const resaleAgg = await WalletTransaction.aggregate([
      { $match: { referenceType: "RESALE" } },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    res.json({
      totalTickets,
      totalRevenue: revenueAgg[0]?.total || 0,
      resaleVolume: resaleAgg[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({ error: "Analytics failed" });
  }
};