const mongoose = require("mongoose");

const walletTransactionSchema = new mongoose.Schema(
  {
    wallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["CREDIT", "DEBIT"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    reason: {
      type: String,
      required: true,
    },
    referenceType: {
      type: String,
      enum: ["TOPUP", "TICKET_PURCHASE", "REFUND", "RESALE"],
      required: true,
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    idempotencyKey: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["SUCCESS", "FAILED"],
      default: "SUCCESS",
    },
  },
  { timestamps: true }
);

// Prevent duplicate processing
walletTransactionSchema.index(
  { wallet: 1, idempotencyKey: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "WalletTransaction",
  walletTransactionSchema
);
