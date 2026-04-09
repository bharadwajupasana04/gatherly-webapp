const express = require('express');
const { processPayment, getMyPayments } = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', protect, processPayment);
router.get('/mypayments', protect, getMyPayments);

module.exports = router;
