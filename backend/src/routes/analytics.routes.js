const router = require("express").Router();
const analytics = require("../controllers/analytics.controller");
const auth = require("../middlewares/auth.middleware");

router.get("/event/:eventId/sales", auth, analytics.getEventSales);
router.get("/top-users", auth, analytics.getTopUsers);
router.get("/failed-tx", auth, analytics.getFailedTransactions);
router.get("/",analytics.getAnalytics);

module.exports = router;