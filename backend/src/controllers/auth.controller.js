const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Otp = require("../models/Otp");
const Wallet = require("../models/wallet");
const bcrypt = require("bcrypt");

/* ======================================================
   REGISTER (EMAIL + PASSWORD)
====================================================== */
exports.register = async (req, res) => {
  try {
    const bcrypt = require("bcrypt");

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        error: "Name, email, and password are required",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        error: "User already exists",
      });
    }

    // ✅ HASH PASSWORD (CRITICAL FIX)
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // Create wallet
    await Wallet.create({ user: user._id });

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ success: true, token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Registration failed" });
  }
};

/* ======================================================
   REGISTER ORGANIZER
====================================================== */
exports.registerOrganizer = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: "Name, email, and password are required" });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword, role: "organizer" });
    await Wallet.create({ user: user._id });

    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ success: true, token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Registration failed" });
  }
};

/* ======================================================
   LOGIN (EMAIL + PASSWORD)
====================================================== */
exports.login = async (req, res) => {
  try {
    const bcrypt = require("bcrypt");

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });

    // ❌ User not found OR OTP-only user
    if (!user || !user.password) {
      return res.status(400).json({
        error: "This account uses OTP login. Please use OTP.",
      });
    }

    // 🔐 Compare password with hash
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        error: "Invalid credentials",
      });
    }

    // ✅ Generate token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Login failed" });
  }
};

/* ======================================================
   OTP LOGIC (UNCHANGED — YOUR ORIGINAL)
====================================================== */

// Generate 6-digit OTP
const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

/**
 * Request OTP
 */
exports.requestOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const otp = generateOtp();

    await Otp.create({
      email,
      otp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    console.log(`OTP for ${email}: ${otp}`);

    return res.json({
      success: true,
      message: "OTP sent to email",
    });
  } catch (error) {
    return res.status(500).json({ error: "Failed to generate OTP" });
  }
};

/**
 * Verify OTP & Login
 */
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP required" });
    }

    const record = await Otp.findOne({ email, otp });
    if (!record) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    await Otp.deleteMany({ email });

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name: email.split("@")[0],
        email,
      });
    }

    const existingWallet = await Wallet.findOne({ user: user._id });
    if (!existingWallet) {
      await Wallet.create({ user: user._id });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Login failed" });
  }
};