const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');
const Notification = require('../models/Notification');
const path = require('path');
const fs = require('fs');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const isCloudinaryConfigured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const getEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: 'approved' })
      .populate('postedBy', 'name')
      .populate('registrants', '_id email name');
    res.json(events);
  } catch (error) {
    console.error('getEvents error:', error);
    res.status(500).json({ error: 'Failed to fetch events', details: error.message });
  }
};

const addEvent = async (req, res) => {
  try {
    const { title, description, date, location, latitude, longitude, organizer, registrationLink } = req.body;
    const status = req.user.role === 'admin' ? 'approved' : 'pending';
    
    const eventData = {
      title,
      description,
      date,
      location,
      latitude: latitude ? Number(latitude) : null,
      longitude: longitude ? Number(longitude) : null,
      organizer,
      registrationLink,
      postedBy: req.user._id,
      status
    };

    // If a file was uploaded by multer
    if (req.file) {
      const localPath = req.file.path;
      console.log('Local uploaded file path:', localPath);

      if (isCloudinaryConfigured) {
        console.log('Uploading event image to Cloudinary...');
        const folderName = process.env.FOLDER_NAME || 'events';
        const result = await cloudinary.uploader.upload(localPath, {
          folder: folderName,
          resource_type: 'auto'
        });
        eventData.image = result.secure_url;
        console.log('Cloudinary upload successful:', eventData.image);
        // cleanup local
        try { fs.unlinkSync(localPath); } catch (e) { console.warn('unlink after cloud upload failed', e); }
      } else {
        eventData.image = `/uploads/${path.basename(localPath)}`;
        console.warn('Cloudinary not configured. Using local image path:', eventData.image);
      }
    }

    const event = new Event(eventData);
    await event.save();
    res.status(201).json(event);
  } catch (error) {
    console.error('addEvent error:', error);
    res.status(500).json({ error: 'Failed to add event', details: error.message });
  }
};

const approveEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, { status: 'approved' }, { new: true });
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    console.error('approveEvent error:', error);
    res.status(500).json({ error: 'Failed to approve event', details: error.message });
  }
};

const submitEventRegistration = async (req, res) => {
  try {
    console.log('=== submitEventRegistration called ===');
    console.log('Body:', req.body);
    console.log('User:', req.user ? { _id: req.user._id, name: req.user.name } : 'No user');

    const { eventId, name, dateOfBirth, address, email, phone, message } = req.body;
    
    // Validate required fields
    if (!eventId) {
      return res.status(400).json({ error: 'Event ID is required' });
    }
    if (!name || !dateOfBirth || !address || !email) {
      return res.status(400).json({ error: 'Missing required fields: name, dateOfBirth, address, email' });
    }

    console.log('Validation passed, finding event:', eventId);
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    console.log('Event found:', event.title);

    // Check if user already registered
    const existingReg = await EventRegistration.findOne({ eventId, registrantId: req.user._id });
    if (existingReg) {
      return res.status(400).json({ error: 'You have already registered for this event' });
    }

    // Create registration
    const registration = new EventRegistration({
      eventId,
      registrantId: req.user._id,
      name,
      dateOfBirth,
      address,
      email,
      phone,
      message
    });

    await registration.save();
    console.log('Event registration saved:', registration._id);

    // Add to event registrants
    if (!event.registrants) event.registrants = [];
    if (!event.registrants.includes(req.user._id)) {
      event.registrants.push(req.user._id);
      await event.save();
      console.log('Event registrants list updated');
    }

    // Create notification for event organizer
    await Notification.create({
      recipientId: event.postedBy,
      registrantId: req.user._id,
      eventId: event._id,
      registrationId: registration._id,
      type: 'event_registration',
      message: `New registration for event: ${event.title}`
    });

    res.status(201).json({ message: 'Registration submitted successfully', registration });
  } catch (error) {
    console.error('submitEventRegistration error:', error);
    res.status(500).json({ error: 'Failed to submit registration', details: error.message });
  }
};

module.exports = { getEvents, addEvent, approveEvent, submitEventRegistration };