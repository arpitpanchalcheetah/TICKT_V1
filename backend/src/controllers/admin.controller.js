const User = require("../models/User");
const Wallet = require("../models/wallet");

const VALID_ROLES = ["user", "organizer", "admin"];

/* ======================================================
   GET ALL USERS (paginated)
====================================================== */
exports.getUsers = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find({}, "name email role createdAt").sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(),
    ]);

    res.json({ users, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

/* ======================================================
   UPDATE USER ROLE
====================================================== */
exports.updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!VALID_ROLES.includes(role))
      return res.status(400).json({ error: `Role must be one of: ${VALID_ROLES.join(", ")}` });

    if (id === req.user._id.toString())
      return res.status(400).json({ error: "Cannot change your own role" });

    const user = await User.findByIdAndUpdate(id, { role }, { new: true, select: "name email role" });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Ensure organizer gets a wallet if they didn't have one
    if (role === "organizer") {
      const existing = await Wallet.findOne({ user: id });
      if (!existing) await Wallet.create({ user: id });
    }

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: "Failed to update role" });
  }
};
