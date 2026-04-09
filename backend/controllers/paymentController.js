const Payment = require('../models/Payment');

const processPayment = async (req, res) => {
  try {
    const { amount, bookingId, eventId } = req.body;
    if (!amount) return res.status(400).json({ message: 'Amount is required' });

    // Mock an external gateway interaction (Stripe / Razorpay abstraction)
    const transactionId = 'txn_' + Math.random().toString(36).substr(2, 9);
    
    const payment = await Payment.create({
      user: req.user.id,
      amount,
      booking: bookingId || null,
      event: eventId || null,
      status: 'Completed',
      transactionId
    });

    res.status(200).json({ success: true, payment, message: 'Payment successful' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user.id }).sort('-createdAt');
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { processPayment, getMyPayments };
