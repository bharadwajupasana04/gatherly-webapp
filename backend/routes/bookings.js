const express = require('express');
const { createBooking, getUserBookings, getAllBookings, getAvailability, getAvailableResources } = require('../controllers/bookingController');
const { protect, admin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/availability', getAvailability);
router.get('/available-resources', getAvailableResources);
router.post('/', protect, createBooking);
router.get('/mybookings', protect, getUserBookings);
router.get('/', protect, admin, getAllBookings);

module.exports = router;
