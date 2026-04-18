const Wallet = require("../models/wallet");

// Get wallet details (Owner only, auto-create if missing)
exports.getWallet = async (req, res) => {
  try {
    let wallet = await Wallet.findOne({ user: req.user._id });

    // Auto-create wallet if missing (Epic 2 invariant)
    if (!wallet) {
      wallet = await Wallet.create({
        user: req.user._id,
        balance: 0,
        currency: "INR",
        status: "ACTIVE",
      });
    }

    return res.status(200).json({
      balance: wallet.balance,
      currency: wallet.currency,
      status: wallet.status,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to fetch wallet" });
  }
};

const WalletTransaction = require("../models/walletTransaction");

exports.addBalance = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0)
      return res.status(400).json({ error: "Invalid amount" });

    const wallet = await Wallet.findOne({ user: req.user._id });
    if (!wallet) return res.status(404).json({ error: "Wallet not found" });

    const walletService = require("../services/wallet.service");
    await walletService.applyTransaction({
      walletId: wallet._id,
      type: "CREDIT",
      amount,
      reason: "Wallet top-up",
      referenceType: "TOPUP",
      referenceId: wallet._id,
      idempotencyKey: `topup-${req.user._id}-${Date.now()}`,
    });

    const updated = await Wallet.findById(wallet._id);
    res.json({ balance: updated.balance });
  } catch (error) {
    res.status(500).json({ error: "Failed to add balance" });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ user: req.user._id });
    if (!wallet) return res.json([]);

    const transactions = await WalletTransaction.find({
      wallet: wallet._id,
    }).sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
};