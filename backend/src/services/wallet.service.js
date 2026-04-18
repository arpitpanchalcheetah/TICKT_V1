const mongoose = require("mongoose");
const Wallet = require("../models/wallet");
const WalletTransaction = require("../models/walletTransaction");

exports.applyTransaction = async ({
  walletId,
  type,
  amount,
  reason,
  referenceType,
  referenceId,
  idempotencyKey,
}) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // 1️⃣ Idempotency check (fast path)
    const existingTx = await WalletTransaction.findOne(
      { wallet: walletId, idempotencyKey },
      null,
      { session }
    );

    if (existingTx) {
      await session.commitTransaction();
      return existingTx;
    }

    // 2️⃣ Atomically update wallet balance
    const balanceChange = type === "CREDIT" ? amount : -amount;

    const wallet = await Wallet.findOneAndUpdate(
      {
        _id: walletId,
        status: "ACTIVE",
        ...(type === "DEBIT" && { balance: { $gte: amount } }),
      },
      {
        $inc: { balance: balanceChange },
      },
      {
        new: true,
        session,
      }
    );

    if (!wallet) {
      throw new Error(
        type === "DEBIT"
          ? "Insufficient balance or wallet frozen"
          : "Wallet not found or frozen"
      );
    }

    // 3️⃣ Create ledger entry (source of truth)
    const [tx] = await WalletTransaction.create(
      [
        {
          wallet: walletId,
          type,
          amount,
          reason,
          referenceType,
          referenceId,
          idempotencyKey,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return tx;
  } catch (error) {
    await session.abortTransaction();

    // Handle duplicate idempotency safely
    if (error.code === 11000) {
      const existing = await WalletTransaction.findOne({
        wallet: walletId,
        idempotencyKey,
      });
      if (existing) return existing;
    }

    throw error;
  } finally {
    session.endSession();
  }
};
