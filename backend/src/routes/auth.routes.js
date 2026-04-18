const router = require("express").Router();
const authController = require("../controllers/auth.controller");
const validate = require("../middlewares/validate.middleware");
const authValidator = require("../validators/auth.validator");
const otpLimiter = require("../middlewares/limits/otp.limit");

router.post(
  "/request-otp",
  otpLimiter,
  validate(authValidator.requestOtp),
  authController.requestOtp
);

router.post(
  "/verify-otp",
  validate(authValidator.verifyOtp),
  authController.verifyOtp
);

router.post("/register", authController.register);
router.post("/register-organizer", authController.registerOrganizer);
router.post("/login", authController.login);

module.exports = router;

