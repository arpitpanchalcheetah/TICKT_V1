const Event = require("../models/Event");
const AuditLog = require("../models/AuditLog");
const Ticket = require("../models/Ticket");
const mongoose = require("mongoose");

/* ======================================================
   CREATE EVENT (ADMIN / ORGANIZER)
====================================================== */
exports.createEvent = async (req, res) => {
  try {
    // When using multer (multipart/form-data), fields arrive as strings
    const body = req.body;
    const title = body.title;
    const description = body.description || "";
    const date = body.date;
    const venue = body.venue;
    const category = body.category;
    const venueType = body.venueType;
    const venueCapacity = body.venueCapacity ? Number(body.venueCapacity) : undefined;
    const resalePriceCapMultiplier = body.resalePriceCapMultiplier ? Number(body.resalePriceCapMultiplier) : undefined;
    const royaltyPercent = body.royaltyPercent ? Number(body.royaltyPercent) : undefined;
    const ticketTiers = body.ticketTiers ? JSON.parse(body.ticketTiers) : [];
    const location = body.location ? JSON.parse(body.location) : undefined;
    const extraInfo = body.extraInfo ? JSON.parse(body.extraInfo) : {};

    if (!title || !date || !venue) {
      return res.status(400).json({
        error: "Missing required fields: title, date, and venue",
      });
    }

    // Handle uploaded files
    const poster = req.files?.poster?.[0]
      ? `/uploads/${req.files.poster[0].filename}`
      : null;
    const venueBlueprint = req.files?.venueBlueprint?.[0]
      ? `/uploads/${req.files.venueBlueprint[0].filename}`
      : null;
    const gallery = req.files?.gallery
      ? req.files.gallery.map((f) => `/uploads/${f.filename}`)
      : [];

    const event = await Event.create({
      title,
      description,
      date,
      venue,
      organizer: req.user._id,
      ticketTiers,
      resalePriceCapMultiplier,
      royaltyPercent,
      category,
      venueType,
      venueCapacity,
      location,
      poster,
      venueBlueprint,
      gallery,
      ...extraInfo,
    });

    await AuditLog.create({
      action: "EVENT_CREATED",
      user: req.user._id,
      event: event._id,
      metadata: {
        title: event.title,
        venue: event.venue,
        date: event.date,
      },
    });

    return res.status(201).json({
      success: true,
      event,
    });
  } catch (error) {
    console.error("Error creating event:", error);
    return res.status(400).json({ error: error.message });
  }
};

/* ======================================================
   GET EVENTS (FRONTEND COMPATIBLE)
====================================================== */
exports.getEvents = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      venue,
      fromDate,
      toDate,
      search,
    } = req.query;

    const filter = {};

    if (venue) {
      filter.venue = venue;
    }

    if (fromDate || toDate) {
      filter.date = {};
      if (fromDate) filter.date.$gte = new Date(fromDate);
      if (toDate) filter.date.$lte = new Date(toDate);
    }

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    const skip = (page - 1) * limit;

    const events = await Event.find(filter)
      .populate("organizer", "name")
      .skip(skip)
      .limit(Number(limit))
      .sort({ date: 1 });

    // 🔥 IMPORTANT: return array directly (frontend expects this)
    return res.status(200).json(events);

  } catch (error) {
    console.error("Error fetching events:", error);
    return res.status(500).json({ error: "Failed to fetch events" });
  }
};

/* ======================================================
   GET SINGLE EVENT
====================================================== */
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId).populate("organizer", "name");
    if (!event) return res.status(404).json({ error: "Event not found" });
    return res.json(event);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch event" });
  }
};

/* ======================================================
   CANCEL EVENT (ADMIN)
====================================================== */
exports.cancelEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    if (event.isCancelled) {
      return res.status(400).json({ error: "Event already cancelled" });
    }

    event.isCancelled = true;
    await event.save();

    await Ticket.updateMany(
      {
        event: event._id,
        isValid: true,
        expiresAt: { $gte: new Date() },
      },
      {
        $set: {
          isValid: false,
          refundStatus: "PENDING",
        },
      }
    );

    await AuditLog.create({
      action: "EVENT_CANCELLED",
      user: req.user._id,
      event: event._id,
      metadata: { refundsInitiated: true },
    });

    return res.status(200).json({
      success: true,
      message: "Event cancelled and refunds initiated",
    });
  } catch (error) {
    console.error("Error cancelling event:", error);
    return res.status(500).json({ error: "Failed to cancel event" });
  }
};

/* ======================================================
   GET MY EVENTS (ORGANIZER)
====================================================== */
exports.getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ date: 1 });
    return res.json(events);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch events" });
  }
};

/* ======================================================
   GET EVENT SALES (ORGANIZER / ADMIN)
====================================================== */
exports.getEventSales = async (req, res) => {
  try {
    const { eventId } = req.params;

    const result = await Ticket.aggregate([
      { $match: { event: new mongoose.Types.ObjectId(eventId) } },
      {
        $group: {
          _id: "$tierName",
          ticketsSold: { $sum: 1 },
          revenue: { $sum: "$originalPrice" },
        },
      },
    ]);

    const totalRevenue = result.reduce((sum, r) => sum + r.revenue, 0);
    const totalSold = result.reduce((sum, r) => sum + r.ticketsSold, 0);

    return res.json({ tiers: result, totalRevenue, totalSold });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch sales" });
  }
};




