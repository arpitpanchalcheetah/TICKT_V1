const mongoose = require("mongoose");
const Ticket = require("../models/Ticket");
const Event = require("../models/Event");
const AuditLog = require("../models/AuditLog");
const Wallet = require("../models/wallet");
const walletService = require("../services/wallet.service");
const blockchainService = require("../services/blockchain.service");

/* ======================================================
   BUY PRIMARY TICKET (DB + WALLET + ON-CHAIN MINT)
====================================================== */
exports.buyTicket = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const { eventId, tierName } = req.body;
    const userId = req.user._id;
    const idempotencyKey = req.headers["idempotency-key"];

    if (!idempotencyKey) {
      throw new Error("Idempotency-Key header required");
    }

    const wallet = await Wallet.findOne({ user: userId }).session(session);
    if (!wallet) throw new Error("Wallet not found");

    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        isCancelled: false,
        "ticketTiers.name": tierName,
        "ticketTiers.supply": { $gt: 0 },
      },
      { $inc: { "ticketTiers.$.supply": -1 } },
      { new: true, session }
    );

    if (!event) throw new Error("Ticket not available");

    const tier = event.ticketTiers.find((t) => t.name === tierName);

    await walletService.applyTransaction({
      walletId: wallet._id,
      type: "DEBIT",
      amount: tier.price,
      reason: "Ticket purchase",
      referenceType: "TICKET",
      referenceId: event._id,
      idempotencyKey,
      session,
    });

    const [ticket] = await Ticket.create(
      [
        {
          event: event._id,
          owner: userId,
          tierName,
          ticketType: tier.ticketType || "gold",
          visual: tier.visual || {},
          originalPrice: tier.price,
          currentPrice: tier.price,
          expiresAt: event.date,
        },
      ],
      { session }
    );

    const { txHash: mintTxHash, txStatus } =
      await blockchainService.mintTicketNFT({
        to: req.user.walletAddress,
        ticketId: ticket._id.toString(),
      });

    await AuditLog.create(
      [
        {
          action: "TICKET_PURCHASED",
          user: userId,
          event: event._id,
          ticket: ticket._id,
          txType: "MINT",
          txHash: mintTxHash,
          txStatus,
          metadata: {
            tierName,
            price: tier.price,
            idempotencyKey,
          },
        },
      ],
      { session }
    );

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: "Ticket purchased successfully",
      ticket,
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ error: error.message });
  } finally {
    session.endSession();
  }
};

/* ======================================================
   RESELL TICKET (DB ONLY)
====================================================== */
exports.resellTicket = async (req, res) => {
  try {
    const { ticketId, newPrice } = req.body;
    const userId = req.user._id;

    const ticket = await Ticket.findById(ticketId).populate("event");
    if (!ticket || !ticket.isValid)
      return res.status(400).json({ error: "Invalid ticket" });

    if (ticket.owner.toString() !== userId.toString())
      return res.status(403).json({ error: "You do not own this ticket" });

    if (ticket.event.isCancelled) {
      ticket.isValid = false;
      await ticket.save();
      return res.status(400).json({ error: "Event cancelled" });
    }

    if (ticket.expiresAt < new Date()) {
      ticket.isValid = false;
      await ticket.save();
      return res.status(400).json({ error: "Ticket expired" });
    }

    const maxPrice =
      ticket.originalPrice * ticket.event.resalePriceCapMultiplier;

    if (newPrice > maxPrice)
      return res.status(400).json({ error: "Resale price exceeds limit" });

    const previousPrice = ticket.currentPrice;
    ticket.currentPrice = newPrice;
    ticket.isListedForResale = true;
    await ticket.save();

    await AuditLog.create({
      action: "TICKET_RELISTED",
      user: userId,
      event: ticket.event._id,
      ticket: ticket._id,
      metadata: { previousPrice, newPrice },
    });

    res.json({ success: true, ticket });
  } catch {
    res.status(500).json({ error: "Failed to resell ticket" });
  }
};

/* ======================================================
   INVALIDATE + REFUND + ON-CHAIN INVALIDATE
====================================================== */
exports.invalidateTicket = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const ticket = await Ticket.findById(req.params.ticketId)
      .populate("event")
      .session(session);

    if (!ticket || !ticket.isValid) throw new Error("Invalid ticket");

    ticket.isValid = false;

    if (ticket.refundStatus !== "REFUNDED") {
      const wallet = await Wallet.findOne({ user: ticket.owner }).session(
        session
      );

      await walletService.applyTransaction({
        walletId: wallet._id,
        type: "CREDIT",
        amount: ticket.originalPrice,
        reason: "Ticket refund",
        referenceType: "REFUND",
        referenceId: ticket._id,
        idempotencyKey: `refund-${ticket._id}`,
        session,
      });

      ticket.refundStatus = "REFUNDED";
      ticket.refundAmount = ticket.originalPrice;
    }

    await ticket.save({ session });

    const { txHash: invalidateTxHash, txStatus } =
      await blockchainService.invalidateTicketNFT(ticket._id.toString());

    await AuditLog.create(
      [
        {
          action: "TICKET_REFUNDED",
          user: req.user._id,
          event: ticket.event,
          ticket: ticket._id,
          txType: "INVALIDATE",
          txHash: invalidateTxHash,
          txStatus,
          metadata: {
            refundAmount: ticket.refundAmount,
          },
        },
      ],
      { session }
    );

    await session.commitTransaction();
    res.json({ success: true });
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ error: error.message });
  } finally {
    session.endSession();
  }
};

/* ======================================================
   GET REFUND STATUS
====================================================== */
exports.getRefundStatus = async (req, res) => {
  const ticket = await Ticket.findById(req.params.ticketId);
  if (!ticket) return res.status(404).json({ error: "Ticket not found" });
  if (ticket.owner.toString() !== req.user._id.toString())
    return res.status(403).json({ error: "Access denied" });

  res.json({
    refundStatus: ticket.refundStatus,
    refundAmount: ticket.refundAmount,
  });
};

/* ======================================================
   BUY RESALE TICKET (DB + WALLET + ON-CHAIN TRANSFER)
====================================================== */
exports.buyResaleTicket = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const { ticketId } = req.body;
    const buyerId = req.user._id;
    const idempotencyKey = req.headers["idempotency-key"];

    if (!idempotencyKey) {
      throw new Error("Idempotency-Key header required");
    }

    const ticket = await Ticket.findById(ticketId)
      .populate("event")
      .session(session);

    if (!ticket || !ticket.isValid) throw new Error("Invalid ticket");
    if (ticket.expiresAt < new Date()) throw new Error("Ticket expired");
    if (ticket.owner.toString() === buyerId.toString())
      throw new Error("Cannot buy your own ticket");

    const resalePrice = ticket.currentPrice;
    const originalPrice = ticket.originalPrice;
    const royaltyPercent = ticket.event.royaltyPercent || 0;
    const royalty = (resalePrice * royaltyPercent) / 100;
    const sellerPayout = resalePrice - royalty;

    const buyerWallet = await Wallet.findOne({ user: buyerId }).session(
      session
    );
    const sellerWallet = await Wallet.findOne({ user: ticket.owner }).session(
      session
    );
    const organizerWallet = await Wallet.findOne({
      user: ticket.event.organizer,
    }).session(session);

    if (!buyerWallet || !sellerWallet || !organizerWallet)
      throw new Error("Wallet not found");

    await walletService.applyTransaction({
      walletId: buyerWallet._id,
      type: "DEBIT",
      amount: resalePrice,
      reason: "Resale ticket purchase",
      referenceType: "RESALE",
      referenceId: ticket._id,
      idempotencyKey,
      session,
    });

    await walletService.applyTransaction({
      walletId: sellerWallet._id,
      type: "CREDIT",
      amount: sellerPayout,
      reason: "Ticket resale income",
      referenceType: "RESALE",
      referenceId: ticket._id,
      idempotencyKey: `${idempotencyKey}-seller`,
      session,
    });

    await walletService.applyTransaction({
      walletId: organizerWallet._id,
      type: "CREDIT",
      amount: royalty,
      reason: "Resale royalty",
      referenceType: "ROYALTY",
      referenceId: ticket._id,
      idempotencyKey: `${idempotencyKey}-royalty`,
      session,
    });

    const { txHash: transferTxHash, txStatus } =
      await blockchainService.transferTicketNFT({
        from: ticket.ownerWalletAddress,
        to: req.user.walletAddress,
        ticketId: ticket._id.toString(),
      });

    ticket.owner = buyerId;
    ticket.currentPrice = ticket.originalPrice;
    ticket.isListedForResale = false;
    await ticket.save({ session });

    await AuditLog.create(
      [
        {
          action: "TICKET_RESALE_PURCHASED",
          user: buyerId,
          event: ticket.event._id,
          ticket: ticket._id,
          txType: "TRANSFER",
          txHash: transferTxHash,
          txStatus,
          metadata: {
            resalePrice,
            sellerPayout,
            royalty,
          },
        },
      ],
      { session }
    );

    await session.commitTransaction();
    res.json({ success: true, ticket });
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ error: error.message });
  } finally {
    session.endSession();
  }
};

exports.getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({
      owner: req.user._id,
    }).populate("event");

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch tickets" });
  }
};

exports.getResaleTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({
  isValid: true,
  isListedForResale: true,
})
  .populate("event")
  .populate("owner", "name");  

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch resale tickets" });
  }
};