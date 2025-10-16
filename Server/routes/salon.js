const express = require("express");
const router = express.Router();
const Salon = require("../models/Salon");
const authMiddleware = require("../middleware/authMiddleware");

// POST /api/salons - Create a new salon (Only for barbers)

// ✅ Create Salon (Only barber)
const upload = require("../utils/multer"); // this is the Multer instance

router.post(
  "/create/salon",
  authMiddleware,
  (req, res, next) => {
    upload.array("images", 5)(req, res, function (err) {
      if (err) {
        console.error("Multer / Cloudinary error:", err);
        return res
          .status(400)
          .json({ msg: "Image upload failed", error: err.message });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      const { name, address, location, openTime, closeTime } = req.body;

      if (req.user.role !== "barber") {
        return res.status(403).json({ msg: "Only barbers can create salons" });
      }

      const existingSalon = await Salon.findOne({ barberId: req.user.id });
      if (existingSalon) {
        return res.status(400).json({ msg: "You already have a salon" });
      }

      const imageUrls = req.files?.map((file) => file.path) || [];
      if (!name || !address || imageUrls.length === 0) {
        return res
          .status(400)
          .json({ msg: "All fields and at least one image are required" });
      }

      const timeRegex = /^([0-1]\d|2[0-3]):([0-5]\d)$/;
      if (!timeRegex.test(openTime) || !timeRegex.test(closeTime)) {
        return res
          .status(400)
          .json({ msg: "Opening and closing times must be HH:MM" });
      }

      const newSalon = new Salon({
        barberId: req.user.id,
        name,
        address,
        location:
          typeof location === "string" ? JSON.parse(location) : location,
        openTime,
        closeTime,
        images: imageUrls,
      });

      await newSalon.save();
      res
        .status(201)
        .json({ msg: "Salon created successfully", salon: newSalon });
    } catch (err) {
      console.error(err);
      res.status(500).json({ msg: "Server error", error: err.message });
    }
  }
);

router.put(
  "/update/salon/:id",
  authMiddleware,
  (req, res, next) => {
    upload.single("image")(req, res, function (err) {
      if (err) {
        console.error("Multer / Cloudinary error:", err);
        return res.status(400).json({ msg: "Image upload failed", error: err.message });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name, address, location, openTime, closeTime } = req.body;

      if (req.user.role !== "barber") {
        return res.status(403).json({ msg: "Only barbers can update salons" });
      }

      const salon = await Salon.findById(id);
      if (!salon) return res.status(404).json({ msg: "Salon not found" });

      if (salon.barberId.toString() !== req.user.id) {
        return res.status(403).json({ msg: "You can only update your own salon" });
      }

      if (name) salon.name = name;
      if (address) salon.address = address;
      if (location) salon.location = typeof location === "string" ? JSON.parse(location) : location;

      const timeRegex = /^([0-1]\d|2[0-3]):([0-5]\d)$/;
      if (openTime && timeRegex.test(openTime)) salon.openTime = openTime;
      if (closeTime && timeRegex.test(closeTime)) salon.closeTime = closeTime;

      // Only update image if new file is uploaded
      if (req.file) {
        salon.images = [req.file.path];
      }

      await salon.save();
      res.status(200).json({ msg: "Salon updated successfully", salon });
    } catch (err) {
      console.error(err);
      res.status(500).json({ msg: "Server error", error: err.message });
    }
  }
);


// router.post('/nearby/salons', authMiddleware, async (req, res) => {
//   try {
//     const { latitude, longitude } = req.body;

//     if (typeof latitude !== 'number' || typeof longitude !== 'number') {
//       return res.status(400).json({ msg: 'Invalid or missing coordinates' });
//     }

//     const nearbySalons = await Salon.find({
//       location: {
//         $near: {
//           $geometry: {
//             type: "Point",
//             coordinates: [longitude, latitude] // Mongo expects [lng, lat]
//           },
//           $maxDistance: 5000 // 5 km radius
//         }
//       }
//     });

//     res.json({ salons: nearbySalons });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ msg: 'Server error' });
//   }
// });

router.get("/nearby", authMiddleware, async (req, res) => {
  try {
    let { latitude, longitude, location, maxDistance } = req.query;

    // If location name is provided, geocode it
    if (location && (!latitude || !longitude)) {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          location
        )}`
      );
      const geoData = await geoRes.json();

      console.log("Geocoding result:", geoData);

      if (geoData.length === 0) {
        return res.status(404).json({ msg: "Location not found" });
      }

      latitude = geoData[0].lat;
      longitude = geoData[0].lon;

      console.log("Geocoded coordinates:", { latitude, longitude });
    }

    if (!latitude || !longitude) {
      return res
        .status(400)
        .json({ msg: "Latitude/longitude or location name is required" });
    }

    const distance = maxDistance ? parseInt(maxDistance) : 5000; // default 5km

    const salons = await Salon.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          $maxDistance: distance,
        },
      },
    });

    res.json(salons);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

router.get("/salons", async (req, res) => {
  const { search } = req.query;
  let query = {};

  if (search && search.trim() !== "") {
    query.name = { $regex: search, $options: "i" }; // filter by name
  }

  const salons = await Salon.find(query);
  res.json(salons);
});

module.exports = router;
