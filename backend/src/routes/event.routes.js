const router = require("express").Router();
const eventController = require("../controllers/event.controller");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const validate = require("../middlewares/validate.middleware");
const eventQueryValidator = require("../validators/event.query.validator");
const upload = require("../middlewares/upload.middleware");

// Create event with poster + gallery images
router.post(
  "/",
  auth,
  role("organizer", "admin"),
  upload.fields([
    { name: "poster", maxCount: 1 },
    { name: "venueBlueprint", maxCount: 1 },
    { name: "gallery", maxCount: 10 },
  ]),
  eventController.createEvent
);

router.get(
  "/",
  validate(eventQueryValidator.getEvents, "query"),
  eventController.getEvents
);

router.post(
  "/:eventId/cancel",
  auth,
  role("admin"),
  eventController.cancelEvent
);

router.get("/my", auth, role("organizer", "admin"), eventController.getMyEvents);
router.get("/:eventId", eventController.getEvent);
router.get("/:eventId/sales", auth, role("organizer", "admin"), eventController.getEventSales);

module.exports = router;
