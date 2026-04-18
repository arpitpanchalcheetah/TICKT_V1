const { ethers } = require("ethers");
const abi = require("../blockchain/TicketNFT.json");

const provider = new ethers.JsonRpcProvider(process.env.CHAIN_RPC);
const wallet = new ethers.Wallet(process.env.BACKEND_PRIVATE_KEY, provider);

const contract = new ethers.Contract(
  process.env.TICKET_NFT_ADDRESS,
  abi,
  wallet
);

/* ======================================================
   INTERNAL HELPERS
====================================================== */

// Check if token exists on-chain
async function tokenExists(tokenId) {
  try {
    await contract.ownerOf(tokenId);
    return true;
  } catch {
    return false;
  }
}

// Unified tx handler (retry-safe)
async function waitForTx(txPromise) {
  try {
    const tx = await txPromise;
    const receipt = await tx.wait();
    return {
      txStatus: "CONFIRMED",
      txHash: receipt.hash,
    };
  } catch (err) {
    return {
      txStatus: "FAILED",
      txHash: null,
      error: err.message,
    };
  }
}

/* ======================================================
   MINT NFT (IDEMPOTENT + SAFE)
====================================================== */
exports.mintTicketNFT = async ({ to, ticketId }) => {
  const exists = await tokenExists(ticketId);

  if (exists) {
    return {
      skipped: true,
      txStatus: "CONFIRMED",
      txHash: null,
    };
  }

  return waitForTx(contract.mintTicket(to, ticketId));
};

/* ======================================================
   INVALIDATE NFT (SAFE)
====================================================== */
exports.invalidateTicketNFT = async (ticketId) => {
  const exists = await tokenExists(ticketId);

  if (!exists) {
    return {
      skipped: true,
      txStatus: "CONFIRMED",
      txHash: null,
    };
  }

  return waitForTx(contract.invalidateTicket(ticketId));
};

/* ======================================================
   TRANSFER NFT (RESELL)
====================================================== */
exports.transferTicketNFT = async ({ from, to, ticketId }) => {
  const exists = await tokenExists(ticketId);

  // NFT not on-chain (e.g. Hardhat not running) — record as pending for retry job
  if (!exists) {
    return {
      skipped: true,
      txStatus: "FAILED",
      txHash: null,
    };
  }

  return waitForTx(
    contract.resaleTransfer(from, to, ticketId)
  );
};
