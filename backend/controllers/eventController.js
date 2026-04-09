const Event = require('../models/Event');

const createEvent = async (req, res) => {
  try {
    const { title, description, date, capacity, price, poster } = req.body;
    const event = await Event.create({
      title,
      description,
      date,
      capacity: capacity || 50,
      price: price || 0,
      poster: poster || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
      creator: req.user.id
    });
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate('creator', 'name')
      .populate('attendees', 'name')
      .sort('date');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const joinEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.attendees.includes(req.user.id)) {
      return res.status(400).json({ message: 'Already joined this event' });
    }

    if (event.capacity && event.attendees.length >= event.capacity) {
      return res.status(400).json({ message: 'Event is fully booked! (Capacity reached)' });
    }

    event.attendees.push(req.user.id);
    await event.save();

    res.json({ message: 'Successfully joined event', event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createEvent, getEvents, joinEvent };
