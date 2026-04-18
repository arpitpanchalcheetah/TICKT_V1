require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const connectDB = require("../config/db");
const User = require("../models/User");
const Wallet = require("../models/wallet");
const Event = require("../models/Event");
const Ticket = require("../models/Ticket");

async function seed() {
  await connectDB();

  // Clean up previous test data
  await Event.deleteMany({});
  await Ticket.deleteMany({});
  const testEmails = ["organizer@test.com", "alice_test@test.com", "bob_test@test.com", "broke_test@test.com"];
  const oldUsers = await User.find({ email: { $in: testEmails } });
  const oldUserIds = oldUsers.map(u => u._id);
  await Wallet.deleteMany({ user: { $in: oldUserIds } });
  await User.deleteMany({ email: { $in: testEmails } });

  // Create organizer user
  const hashedPassword = await bcrypt.hash("Test1234!", 12);
  const organizer = await User.create({
    name: "Test Organizer",
    email: "organizer@test.com",
    password: hashedPassword,
    role: "organizer",
  });

  // Create organizer wallet
  await Wallet.deleteMany({ user: organizer._id });
  await Wallet.create({ user: organizer._id, balance: 0 });

  const futureDate1 = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const futureDate2 = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days

  await Event.insertMany([
    {
      title: "Concert Night",
      description: "A spectacular live music experience",
      date: futureDate1,
      venue: "Mumbai Arena",
      organizer: organizer._id,
      ticketTiers: [
        { name: "VIP", price: 2000, supply: 50 },
        { name: "Regular", price: 1000, supply: 100 },
      ],
      resalePriceCapMultiplier: 2,
      royaltyPercent: 10,
    },
    {
      title: "Tech Conference 2026",
      description: "The biggest developer conference of the year",
      date: futureDate2,
      venue: "Bangalore Convention Centre",
      organizer: organizer._id,
      ticketTiers: [
        { name: "Standard", price: 1500, supply: 200 },
        { name: "Workshop", price: 3000, supply: 30 },
      ],
      resalePriceCapMultiplier: 2,
      royaltyPercent: 10,
    },
  ]);

  console.log("✅ Seed complete:");
  console.log("   Organizer: organizer@test.com / Test1234!");
  console.log("   Events: Concert Night, Tech Conference 2026");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
