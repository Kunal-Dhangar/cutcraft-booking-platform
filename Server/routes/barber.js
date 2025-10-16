const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const Booking = require('../models/Booking');
const Salon = require('../models/Salon');
const User = require('../models/User');
const Service = require('../models/Services');

router.get('/bookings', authMiddleware, async (req, res) => {
  try {
    const barberId = req.user.id;

    if (req.user.role !== 'barber') {
      return res.status(403).json({ msg: 'Access denied: Only barbers can view bookings' });
    }

    // Find salons owned by this barber
    const salons = await Salon.find({ barberId }).select('_id');
    const salonIds = salons.map(salon => salon._id);

    // Find bookings related to those salons
    const bookings = await Booking.find({ salonId: { $in: salonIds } })
      .populate('userId', 'name email imageUrl')        // populate user info
      .populate('serviceId', 'name durationMinutes price imageUrl') // populate service details
      .populate('salonId', 'name address')             // populate salon info
      .sort({ startTime: 1 }); // sort by upcoming time

    res.json(bookings); // return array directly
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Server error', error: error.message });
  }
});


router.get("/barber-all", authMiddleware, async (req, res) => {
  try {
    // Find salons for this barber
    const salons = await Salon.find({ barberId: req.user.id }).select("_id");
    if (!salons.length) {
      return res.status(404).json({ msg: "No salons found for this barber" });
    }
    const salonIds = salons.map((s) => s._id);

    // Query filters
    const { status, date, search } = req.query;
    const filter = { salonId: { $in: salonIds } };

    // ✅ Default to today's date if no date filter
    let startOfDay, endOfDay;
    if (date) {
      startOfDay = new Date(date);
    } else {
      startOfDay = new Date();
    }
    startOfDay.setHours(0, 0, 0, 0);

    endOfDay = new Date(startOfDay);
    endOfDay.setHours(23, 59, 59, 999);

    filter.startTime = { $gte: startOfDay, $lte: endOfDay };

    if (status && status !== "all") {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate("userId", "name email imageUrl")
      .populate("serviceId", "name price durationMinutes")
      .populate("salonId", "name address")
      .sort({ startTime: 1 });

    // ✅ If search term provided, filter in-memory (fuzzy match)
    let finalBookings = bookings;
    if (search) {
      const lower = search.toLowerCase();
      finalBookings = bookings.filter(
        (b) =>
          b.userId?.name?.toLowerCase().includes(lower) ||
          b.userId?.email?.toLowerCase().includes(lower) ||
          b.serviceId?.name?.toLowerCase().includes(lower)
      );
    }

    res.json(finalBookings);
  } catch (err) {
    console.error("Error fetching barber bookings:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Update booking status
router.put("/:id/status", authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    )
    res.json(booking)
  } catch (err) {
    res.status(500).json({ msg: "Error updating status" })
  }
})

// Delete booking
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id)
    res.json({ msg: "Booking deleted" })
  } catch (err) {
    res.status(500).json({ msg: "Error deleting booking" })
  }
})



module.exports = router;
