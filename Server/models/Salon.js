const mongoose = require('mongoose');

const salonSchema = new mongoose.Schema({
  barberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
    minlength: 2,
    maxlength: 100,
  },
  address: {
    type: String,
    required: true,
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  openTime: {
    type: String, // e.g. "09:00"
    required: true,
  },
  closeTime: {
    type: String, // e.g. "21:00"
    required: true,
  },
  images: {
    type: [String],
    default: []
  }
}, { timestamps: true });

// Create a geospatial index
salonSchema.index({ location: "2dsphere" });

module.exports = mongoose.model('Salon', salonSchema);
