const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Salon = require("../models/Salon");
const Service = require("../models/Services");
const Booking = require("../models/Booking");

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../utils/multer");

const JWT_SECRET = process.env.JWT_SECRET;

router.post("/register", upload.single("image"), async (req, res) => {
  const { name, email, password, role, imageUrl: imageUrlFromBody } = req.body;

  if (!name || name.length < 2 || name.length > 50) {
    return res.status(400).json({ msg: "Name must be 2-50 characters long" });
  }

  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ msg: "Invalid email format" });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ msg: "Password must be at least 6 characters" });
  }

  if (!["user", "barber"].includes(role)) {
    return res.status(400).json({ msg: "Role must be either 'user' or 'barber'" });
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "User already exists" });

    const passwordHash = await bcrypt.hash(password, 10);

    // ✅ Decide image URL (frontend upload OR backend upload)
    let finalImageUrl = null;
    if (req.file && req.file.path) {
      finalImageUrl = req.file.path; // multer-cloudinary uploaded
    } else if (imageUrlFromBody) {
      finalImageUrl = imageUrlFromBody; // direct cloudinary upload from frontend
    }

    if (!finalImageUrl) {
      return res.status(400).json({ msg: "Profile image is required" });
    }

    const user = new User({
      name,
      email,
      passwordHash,
      role,
      imageUrl: finalImageUrl,
    });

    await user.save();

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      role: user.role,
      name: user.name,
      imageUrl: user.imageUrl,
    });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  console.log("Backend received:", req.body);

  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ msg: "Invalid email format" });
  }


  if (!password || password.length < 6) {
    return res.status(400).json({ msg: "Password must be at least 6 characters" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User does not exist" });

    console.log("Stored hash:", user.passwordHash);
   console.log("Plain password from frontend:", password);

    const isMatch = await bcrypt.compare(password, user.passwordHash);
     console.log("Password match result:", isMatch);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });
    console.log("Password match result:", isMatch);

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
      expiresIn: "7d",
    });

    // Store token in cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

        res.json({
        user: {
        role: user.role,
        name: user.name,
        id: user._id,
        imageUrl: user.imageUrl
        }
      });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});




router.post("/logout", (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0, // Expire immediately
  });

  res.status(200).json({ msg: "Logged out successfully" });
});




// routes/auth.js

router.get("/me", authMiddleware, async (req, res) => {

  const user = await User.findById(req.user.id).select("_id name email role imageUrl");

  if (!user) return res.status(401).json({ msg: "Not authenticated" });


  res.json({ id: user._id, name: user.name, role: user.role, email: user.email, imageUrl: user.imageUrl });
});

router.get("/barber/me", authMiddleware, async (req, res) => {
  try {
    // ✅ 1. Fetch the logged-in user (barber or user)
    const user = await User.findById(req.user.id)
      .select("_id name email role imageUrl");

    if (!user) {
      return res.status(401).json({ msg: "Not authenticated" });
    }

    // If user is NOT a barber → return just profile
    if (user.role !== "barber") {
      return res.json({
        id: user._id,
        name: user.name,
        role: user.role,
        email: user.email,
        imageUrl: user.imageUrl,
      });
    }

    // ✅ 2. Get barber’s salon
    const salon = await Salon.findOne({ barberId: user._id });

    // ✅ 3. Get services for this salon
    const services = salon
      ? await Service.find({ salonId: salon._id })
      : [];

    // ✅ 4. Get bookings for this salon
    const bookings = salon
      ? await Booking.find({ salonId: salon._id })
          .populate("serviceId", "name price durationMinutes")
          .populate("userId", "name email imageUrl")
          .sort({ startTime: 1 })
      : [];

    // ✅ 5. Send combined response
    res.json({
      id: user._id,
      name: user.name,
      role: user.role,
      email: user.email,
      imageUrl: user.imageUrl,
      salon,
      services,
      bookings,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});


module.exports = router;
