const express = require('express');
const { getDashboardStats, getAllUsers } = require('../controllers/adminController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/dashboard', protect, getDashboardStats);
router.get('/users', protect, getAllUsers);

module.exports = router;
