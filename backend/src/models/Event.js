const mongoose = require("mongoose");

const ticketTierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  supply: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    default: "",
  },
  ticketType: {
    type: String,
    enum: ["gold", "diamond", "emerald", "ruby"],
    default: "gold",
  },
  visual: {
    glowIntensity: { type: Number, default: 80, min: 0, max: 100 },
    reflectivity: { type: Number, default: 70, min: 0, max: 100 },
    translucency: { type: Number, default: 60, min: 0, max: 100 },
    smokeEnabled: { type: Boolean, default: true },
  },
});

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: String,
    date: {
      type: Date,
      required: true,
    },
    venue: {
      type: String,
      required: true,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    ticketTiers: [ticketTierSchema],
    resalePriceCapMultiplier: {
      type: Number,
      default: 1.5, // 150% max resale
    },
    royaltyPercent: {
      type: Number,
      default: 5, // organizer royalty on resale
    },
    category: {
      type: String,
      enum: [
        "Music",
        "Sports",
        "Cultural",
        "College Fest",
        "Theatre",
        "Comedy",
        "In-House",
        "Conference",
        "Workshop",
        "Other",
      ],
      default: "Other",
    },
    venueType: {
      type: String,
      enum: [
        "Stadium",
        "Theatre",
        "Auditorium",
        "Resort",
        "Ground",
        "Arena",
        "Club",
        "Convention Centre",
        "College Campus",
        "Online",
        "Other",
      ],
      default: "Other",
    },
    venueCapacity: {
      type: Number,
      default: null,
    },
    location: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      address: { type: String, default: null },
    },
    poster: { type: String, default: null },
    venueBlueprint: { type: String, default: null },
    gallery: [{ type: String }],

    /* ── Additional Event Info ── */
    duration: {
      type: { type: String, enum: ["fixed", "range"], default: "fixed" },
      hours: { type: Number, default: null },
      minutes: { type: Number, default: null },
      endTime: { type: Date, default: null },
    },
    agePolicy: {
      minAge: { type: Number, default: 3 },
      idRequired: { type: Boolean, default: false },
    },
    eventRating: {
      type: String,
      enum: ["All Ages", "Kids Friendly", "7+", "12+", "16+", "18+ Adults Only"],
      default: "All Ages",
    },
    languages: [{ type: String }],

    /* Amenities & Facilities */
    amenities: {
      petsAllowed: { type: Boolean, default: false },
      washrooms: { type: Boolean, default: true },
      parking: { type: String, enum: ["None", "Free", "Paid"], default: "None" },
      foodBeverages: { type: String, enum: ["Not Available", "Available", "Included in Ticket"], default: "Not Available" },
      alcohol: { type: Boolean, default: false },
      wheelchairAccessible: { type: Boolean, default: false },
      wifi: { type: Boolean, default: false },
      firstAid: { type: Boolean, default: false },
      cloakroom: { type: Boolean, default: false },
      chargingStation: { type: Boolean, default: false },
      atm: { type: Boolean, default: false },
      smokingZone: { type: Boolean, default: false },
    },

    /* Rules & Policies */
    rules: {
      photographyAllowed: { type: String, enum: ["Allowed", "No Flash", "Not Allowed"], default: "Allowed" },
      reEntryAllowed: { type: Boolean, default: false },
      outsideFoodAllowed: { type: Boolean, default: false },
      dressCode: { type: String, enum: ["None", "Casual", "Smart Casual", "Formal", "Theme Based", "Traditional"], default: "None" },
      seatingType: { type: String, enum: ["Assigned", "First Come First Serve", "Standing Only", "Mixed"], default: "First Come First Serve" },
      specialInstructions: { type: String, default: "" },
    },

    /* Contact & Links */
    contact: {
      phone: { type: String, default: "" },
      email: { type: String, default: "" },
      website: { type: String, default: "" },
      instagram: { type: String, default: "" },
      twitter: { type: String, default: "" },
    },

    /* Accessibility & Safety */
    safety: {
      covidProtocol: { type: Boolean, default: false },
      securityCheck: { type: Boolean, default: true },
      emergencyExits: { type: Boolean, default: true },
      cctv: { type: Boolean, default: false },
    },

    /* Items */
    bannedItems: [{ type: String }],

    isCancelled: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

eventSchema.index({ title: "text" });
eventSchema.index({ date: 1 });
eventSchema.index({ venue: 1 });


module.exports = mongoose.model("Event", eventSchema);
