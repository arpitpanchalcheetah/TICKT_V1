const router = require("express").Router();
const auth = require("../middlewares/auth.middleware");
const walletController = require("../controllers/wallet.controller");

router.get("/", auth, walletController.getWallet);
router.post("/add", auth, walletController.addBalance);
router.get("/transactions", auth, walletController.getTransactions);

module.exports = router;
