const User = require('../models/User');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const Payment = require('../models/Payment');

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const totalEvents = await Event.countDocuments();
    
    // Calculate total revenue from completed payments
    const payments = await Payment.find({ status: 'Completed' });
    const totalRevenue = payments.reduce((acc, curr) => acc + curr.amount, 0);

    res.json({
      totalUsers,
      totalBookings,
      totalEvents,
      totalRevenue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats, getAllUsers };
