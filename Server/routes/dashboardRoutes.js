const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const Booking =require("../models/Booking");
const User = require('../models/User');
const cloudinary = require('cloudinary').v2;

// ✅ Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    // ✅ Fetch user profile
    const user = await User.findById(req.user.id).select('name email avatar');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // ✅ Make sure avatar is a full Cloudinary URL
    let avatarUrl = user.avatar;
    if (avatarUrl && !avatarUrl.startsWith('http')) {
      avatarUrl = cloudinary.url(avatarUrl, { secure: true });
    }

    // ✅ Fetch bookings with salon & service details
    const bookings = await Booking.find({ user: req.user.id })
      .populate('salon', 'name address')
      .populate('service', 'name price durationMinutes imageUrl')
      .sort({ date: 1 });

    // ✅ Ensure each service image is a Cloudinary URL
    const bookingsWithCloudinary = bookings.map(booking => {
      let serviceImage = booking.service?.imageUrl;
      if (serviceImage && !serviceImage.startsWith('http')) {
        serviceImage = cloudinary.url(serviceImage, { secure: true });
      }
      return {
        ...booking._doc,
        service: {
          ...booking.service._doc,
          imageUrl: serviceImage
        }
      };
    });

    res.json({
      profile: {
        name: user.name,
        email: user.email,
        avatar: avatarUrl
      },
      bookings: bookingsWithCloudinary
    });

  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
