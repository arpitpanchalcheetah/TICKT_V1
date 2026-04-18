const Joi = require("joi");

exports.requestOtp = Joi.object({
  email: Joi.string().email().required(),
});

exports.verifyOtp = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required(),
});
