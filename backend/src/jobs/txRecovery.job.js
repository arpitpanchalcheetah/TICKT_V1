const AuditLog = require("../models/AuditLog");
const blockchainService = require("../services/blockchain.service");

async function recoverFailedTxs() {
  const pending = await AuditLog.find({
    txStatus: "FAILED",
  }).limit(20);

  for (const log of pending) {
    try {
      let result;

      if (log.txType === "MINT") {
        result = await blockchainService.mintTicketNFT({
          to: log.metadata.walletAddress,
          ticketId: log.ticket.toString(),
        });
      }

      if (result?.txStatus === "CONFIRMED") {
        log.txHash = result.txHash;
        log.txStatus = "CONFIRMED";
        await log.save();
      }
    } catch (_) {}
  }
}

module.exports = recoverFailedTxs;