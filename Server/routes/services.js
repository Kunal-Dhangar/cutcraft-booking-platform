const express = require("express");
const router = express.Router();
const Service = require("../models/Services");
const Salon = require("../models/Salon");
const authMiddleware = require("../middleware/authMiddleware");
const User=require("../models/User");
const upload = require("../utils/multer");

// CREATE Service (Only barber who owns the salon can add)
// ✅ Create Service (Only barber who owns the salon)


router.post("/create/service", authMiddleware, (req, res, next) => {
  upload.single("image")(req, res, function(err) {
    if (err) {
      console.error("Multer / Cloudinary error:", err);
      return res.status(400).json({ msg: "Image upload failed", error: err.message });
    }
    next();
  });
}, async (req, res) => {
  try {
    const { name, price, durationMinutes, description } = req.body;
    const imageUrl = req.file?.path;

    if (!name || !price || !durationMinutes || !imageUrl) {
      return res.status(400).json({
        msg: "Name, price, durationMinutes, and image are required"
      });
    }

    // Find the barber's salon
    const barberSalon = await Salon.findOne({ barberId: req.user.id });
    if (!barberSalon) {
      return res.status(400).json({ msg: "You must create a salon first" });
    }

    const newService = new Service({
      salonId: barberSalon._id, // automatically assign
      name,
      price,
      durationMinutes,
      description: description || "",
      imageUrl
    });

    await newService.save();
    res.status(201).json({ msg: "Service created successfully", service: newService });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});



router.patch('/update/service/:serviceId', authMiddleware, (req, res, next) => {
  upload.single("image")(req, res, function(err) {
    if (err) {
      console.error("Multer / Cloudinary error:", err);
      return res.status(400).json({ msg: "Image upload failed", error: err.message });
    }
    next();
  });
}, async (req, res) => {
  try {
    const { serviceId } = req.params;
    const userId = req.user.id;
    const { name, price, durationMinutes, description } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ msg: "Service not found" });

    const salon = await Salon.findById(service.salonId);
    if (!salon) return res.status(404).json({ msg: "Salon not found" });

    if (salon.barberId.toString() !== userId) {
      return res.status(403).json({ msg: "Unauthorized to update this service" });
    }

    // Update allowed fields
    if (name) service.name = name;
    if (price) service.price = price;
    if (durationMinutes) service.durationMinutes = durationMinutes;
    if (description) service.description = description;
    if (req.file?.path) service.imageUrl = req.file.path;

    await service.save();
    res.status(200).json({ msg: "Service updated successfully", service });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// GET all services for a specific salon
router.get('/:salonId/services', authMiddleware, async (req, res) => {
  try {
    const { salonId } = req.params;

    const services = await Service.find({ salonId });

    if (!services.length) {
      return res.status(404).json({ message: 'No services found for this salon.' });
    }

    res.status(200).json({
      message: 'Services fetched successfully',
      services
    });
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ message: 'Server error', error });
  }
});

router.delete('/services/:id', authMiddleware, async (req, res) => {
  try {
    const serviceId = req.params.id;

    // Find the service to get salonId
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ msg: 'Service not found' });
    }

    // Find the salon to check ownership
    const salon = await Salon.findById(service.salonId);
    if (!salon) {
      return res.status(404).json({ msg: 'Salon not found' });
    }

    // Check if the logged-in user is the barber owner of the salon
    if (salon.barberId.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'You are not authorized to delete this service' });
    }

    // Delete the service
    await Service.findByIdAndDelete(serviceId);

    res.json({ msg: 'Service deleted successfully' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Server error' });
  }
});





module.exports = router;
