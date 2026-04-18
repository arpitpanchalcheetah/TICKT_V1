const Joi = require("joi");

exports.buyTicket = Joi.object({
  eventId: Joi.string().hex().length(24).required(),
  tierName: Joi.string().required(),
});

exports.resellTicket = Joi.object({
  ticketId: Joi.string().hex().length(24).required(),
  newPrice: Joi.number().positive().required(),
});
