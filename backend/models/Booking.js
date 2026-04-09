const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  resource: {
    type: String, // e.g., 'Hall A', 'Tennis Court'
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  startTime: {
    type: String, // e.g., '14:00'
    required: true,
  },
  endTime: {
    type: String, // e.g., '16:00'
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Cancelled'],
    default: 'Pending',
  }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
