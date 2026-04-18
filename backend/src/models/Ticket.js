const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tierName: {
      type: String,
      required: true,
    },
    ticketType: {
      type: String,
      enum: ["gold", "diamond", "emerald", "ruby"],
      default: "gold",
    },
    visual: {
      glowIntensity: { type: Number, default: 80 },
      reflectivity: { type: Number, default: 70 },
      translucency: { type: Number, default: 60 },
      smokeEnabled: { type: Boolean, default: true },
    },
    originalPrice: {
      type: Number,
      required: true,
    },
    currentPrice: {
      type: Number,
      required: true,
    },
    isListedForResale: {
      type: Boolean,
      default: false,
    },
    isUsed: {
      type: Boolean,
      default: false,
    },
    isValid: {
      type: Boolean,
      default: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    refundStatus: {
      type: String,
      enum: ["NONE", "PENDING", "REFUNDED"],
      default: "NONE",
    },
    refundAmount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// TTL / cleanup support (used later for automation)
ticketSchema.index({ expiresAt: 1 });
ticketSchema.index({ owner: 1 });
ticketSchema.index({ event: 1 });
ticketSchema.index({ owner: 1, isValid: 1 });
ticketSchema.index({ event: 1, isValid: 1 });

module.exports = mongoose.model("Ticket", ticketSchema);
