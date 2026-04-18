const Joi = require("joi");

exports.createEvent = Joi.object({
  title: Joi.string().min(3).max(100).required(),
  description: Joi.string().allow("").optional(),
  date: Joi.date().greater("now").required(),
  venue: Joi.string().min(3).required(),
  ticketTiers: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().required(),
        price: Joi.number().positive().required(),
        supply: Joi.number().integer().positive().required(),
      })
    )
    .min(1)
    .required(),
  resalePriceCapMultiplier: Joi.number().min(1).optional(),
  royaltyPercent: Joi.number().min(0).max(100).optional(),
  category: Joi.string()
    .valid("Music","Sports","Cultural","College Fest","Theatre","Comedy","In-House","Conference","Workshop","Other")
    .optional(),
  venueType: Joi.string()
    .valid("Stadium","Theatre","Auditorium","Resort","Ground","Arena","Club","Convention Centre","College Campus","Online","Other")
    .optional(),
  venueCapacity: Joi.number().integer().min(1).optional(),
  location: Joi.object({
    lat: Joi.number().min(-90).max(90).required(),
    lng: Joi.number().min(-180).max(180).required(),
    address: Joi.string().allow("").optional(),
  }).optional(),
});
