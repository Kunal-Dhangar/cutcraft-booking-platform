const express = require('express');
const router = express.Router();

const Salon = require('../models/Salon');
const Service = require('../models/Services');
const Booking = require('../models/Booking');
const User=require('../models/User')

const { findNextSlot, formatter } = require("../utils/slotUtils");


const sendEmail=require("../utils/sendEmails") // adjust path if different



const authMiddleware = require("../middleware/authMiddleware");

const { hhmmToDateToday, dateToHHMM, getTodayBase } = require('../utils/time');

// Helper: load today's bookings for salon, sorted by startTime asc
async function loadBookingsForDate(salonId, date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  return Booking.find({
    salonId,
    startTime: { $gte: startOfDay, $lt: endOfDay },
    status: 'upcoming'
  }).sort({ startTime: 1 }).exec();
}

/**
 * GET /api/bookings/next-slot/:salonId/:serviceId
 * - preview the next assigned slot (based on current time & queue)
 * - returns assignedStart, assignedEnd, position, bookedSlots (strings)
 */
// routes/bookings.js


router.get("/next-slot/:salonId/:serviceId", authMiddleware, async (req, res) => {
  try {
    const { salonId, serviceId } = req.params;

    const salon = await Salon.findById(salonId);
    if (!salon) return res.status(404).json({ msg: "Salon not found" });

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ msg: "Service not found" });

    // ✅ Use the shared slot logic
    const { startTime, endTime } = await findNextSlot(salon, service, new Date());

    return res.json({
      msg: "Next available slot",
      slot: {
        startTime,
        endTime,
        startTimeFormatted: formatter.format(startTime),
        endTimeFormatted: formatter.format(endTime)
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Server error", error: err.message });
  }
});




/**
 * POST /api/bookings/book
 * Body: { salonId, serviceId }
 * Auth required (req.user._id)
 * Creates booking for today following queue rules
 */
// routes/bookings.js


router.post("/book", authMiddleware, async (req, res) => {
  try {
    const { salonId, serviceId } = req.body;
    const userId = req.user.id;

    if (!salonId || !serviceId) {
      return res.status(400).json({ msg: "salonId and serviceId required" });
    }

    const salon = await Salon.findById(salonId);
    if (!salon) return res.status(404).json({ msg: "Salon not found" });

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ msg: "Service not found" });

    // ✅ Find the next available slot
    const { startTime, endTime } = await findNextSlot(salon, service, new Date());

    // Save booking
    const booking = new Booking({ salonId, serviceId, userId, startTime, endTime });
    await booking.save();

    // Find queue position
    const position = await Booking.countDocuments({
      salonId,
      startTime: { $lt: startTime },
      status: "upcoming"
    });

    return res.status(201).json({
      msg: "Booking confirmed",
      booking: {
        id: booking._id,
        salonId,
        serviceId,
        userId,
        startTime,
        endTime,
        startTimeFormatted: formatter.format(startTime),
        endTimeFormatted: formatter.format(endTime)
      },
      position
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Server error", error: err.message });
  }
});





router.get('/today', authMiddleware, async (req, res) => {
  try {
    // Get today's start and end times (local timezone)
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Find bookings for the logged-in user that fall within today
    const bookings = await Booking.find({
      userId: req.user.id,
      startTime: { $gte: startOfDay, $lte: endOfDay }
    })
    .populate('salonId', 'name address')
    .populate('serviceId', 'name price durationMinutes imageUrl')
    .sort({ startTime: 1 });

    res.json(bookings);
  } catch (err) {
    console.error('Error fetching today bookings:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get("/user-bookings", authMiddleware, async (req, res) => {
  try {
    console.log("Fetching user bookings for:", req.user.id);
    const bookings = await Booking.find({ userId: req.user.id })
      .populate("salonId", "name address")
      .populate("serviceId", "name price durationMinutes imageUrl")
      .sort({ startTime: -1 });

    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error fetching bookings" });
  }
});




module.exports = router;