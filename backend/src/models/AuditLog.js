const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        "TICKET_PURCHASED",
        "TICKET_RELISTED",
        "TICKET_RESALE_PURCHASED",
        "TICKET_REFUNDED",
        "EVENT_CREATED",
        "EVENT_CANCELLED",
        "TICKET_INVALIDATED",
      ],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
    },
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
    },
    metadata: {
      type: Object,
      default: {},
    },
    txHash: { type: String },
    txStatus: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "FAILED"],
      default: "PENDING",
    },
     txType: {
      type: String,
      enum: ["MINT", "TRANSFER", "INVALIDATE"],
    },

  },
    
  { timestamps: true }
);



auditLogSchema.index({ user: 1 });
auditLogSchema.index({ event: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ txStatus: 1 });
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);