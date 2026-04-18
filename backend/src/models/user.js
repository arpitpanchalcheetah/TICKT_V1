const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    walletAddress: {
      type: String,
      default: null, // optional for custodial wallet
    },
    role: {
      type: String,
      enum: ["user", "organizer", "admin"],
      default: "user",
    },

    isCustodial: {
      type: Boolean,
      default: true,
    },
    password: {
      type: String,
      default: null, // null for OTP-only users
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
