const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  salonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Salon',
    required: true,
  },
  name: {
    type: String,
    required: true,
    
  },
  description: {
    type: String,
    default: ''
  },
  price: {
    type: Number,
    required: true,
  },
  durationMinutes: {
    type: Number, // e.g., 30
    required: true,
  },
  imageUrl: {
    type: String, // image URL (uploaded image path or CDN link)
    default: '',
  }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
