const router = require("express").Router();
const ticketController = require("../controllers/ticket.controller");
const auth = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const ticketValidator = require("../validators/ticket.validator");
const ticketLimiter = require("../middlewares/limits/ticket.limit");
const role = require("../middlewares/role.middleware");

// Buy ticket (primary sale)
router.post(
  "/buy",
  auth,
  ticketLimiter,
  validate(ticketValidator.buyTicket),
  ticketController.buyTicket
);

// Resell ticket (list for resale)
router.post(
  "/resell",
  auth,
  ticketLimiter,
  validate(ticketValidator.resellTicket),
  ticketController.resellTicket
);

// Buy resold ticket (secondary market)
router.post(
  "/resale/buy",
  auth,
  ticketLimiter,
  ticketController.buyResaleTicket
);

// Invalidate ticket + refund (Admin only)
router.post(
  "/:ticketId/invalidate",
  auth,
  role("admin"),
  ticketController.invalidateTicket
);

// View refund status (Owner only)
router.get(
  "/:ticketId/refund",
  auth,
  ticketController.getRefundStatus
);

router.get(
  "/my",
  auth,
  ticketController.getMyTickets
);

router.get(
  "/resale",
  ticketController.getResaleTickets
);

module.exports = router;
