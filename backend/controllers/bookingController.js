const Booking = require('../models/Booking');

// Utility to check overlap (assuming HH:mm string format)
const checkOverlap = (start1, end1, start2, end2) => {
  return (end1 > start2 && start1 < end2);
};

const createBooking = async (req, res) => {
  try {
    const { resource, date, startTime, endTime } = req.body;
    
    // Check for existing bookings on the same date & resource
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const existingBookings = await Booking.find({
      resource,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: 'Cancelled' }
    });

    // Prevent double booking
    for (let b of existingBookings) {
      if (checkOverlap(startTime, endTime, b.startTime, b.endTime)) {
        return res.status(400).json({ message: 'Slot already booked' });
      }
    }

    const booking = await Booking.create({
      user: req.user.id,
      resource,
      date: startOfDay,
      startTime,
      endTime,
      status: 'Confirmed'
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).sort('date');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate('user', 'name email').sort('-createdAt');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAvailability = async (req, res) => {
  try {
    const { resource, date } = req.query;
    if (!resource || !date) return res.status(400).json({ message: 'resource and date are required' });

    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const bookings = await Booking.find({
      resource,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: 'Cancelled' }
    }).select('startTime endTime');

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllResources = () => [
  'Grand Party Hall',
  'Riverside Convention Center',
  'Cozy Host Studio',
  'Digital Workshop Room',
  'Tennis Court A'
];

const getAvailableResources = async (req, res) => {
  try {
    const { date, startTime, endTime } = req.query;
    if (!date || !startTime || !endTime) {
      return res.status(400).json({ message: 'date, startTime, and endTime are required' });
    }

    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const bookings = await Booking.find({
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: 'Cancelled' }
    });

    const overlappingBookings = bookings.filter(b => checkOverlap(startTime, endTime, b.startTime, b.endTime));
    const bookedResourceNames = overlappingBookings.map(b => b.resource);

    const allResources = getAllResources();
    const available = allResources.filter(r => !bookedResourceNames.includes(r));
    
    res.json(available);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createBooking, getUserBookings, getAllBookings, getAvailability, getAvailableResources };
