const Event = require('../models/Event');

const getEvents = async (req, res) => {
  const events = await Event.find({ status: 'approved' }).populate('postedBy', 'name');
  res.json(events);
};

const addEvent = async (req, res) => {
  const { title, description, date, location, organizer, registrationLink } = req.body;
  const status = (req.user.role === 'admin' || req.user.role === 'verified_contributor') ? 'approved' : 'pending';
  const event = new Event({ title, description, date, location, organizer, registrationLink, postedBy: req.user._id, status });
  await event.save();
  res.status(201).json(event);
};

const approveEvent = async (req, res) => {
  const event = await Event.findByIdAndUpdate(req.params.id, { status: 'approved' });
  res.json(event);
};

module.exports = { getEvents, addEvent, approveEvent };