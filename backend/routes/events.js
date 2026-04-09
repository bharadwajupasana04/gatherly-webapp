const express = require('express');
const { createEvent, getEvents, joinEvent } = require('../controllers/eventController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', getEvents);
router.post('/', protect, createEvent);
router.post('/:id/join', protect, joinEvent);

module.exports = router;
