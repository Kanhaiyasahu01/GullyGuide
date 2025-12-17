require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');
const connectDB = require('./config/database');
const authRoutes = require('./routes/auth');
const newsRoutes = require('./routes/news');
const jobsRoutes = require('./routes/jobs');
const eventsRoutes = require('./routes/events');
const placesRoutes = require('./routes/places');
const reportsRoutes = require('./routes/reports');
const adminRoutes = require('./routes/admin');
const contributorRoutes = require('./routes/contributor');

const app = express();
connectDB();

// Middleware
app.use(cors({ origin: 'http://localhost:3000' })); // Adjust for production
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 })); // Rate limit: 1000 requests per 15 minutes

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contributor', contributorRoutes);

// Cron job for expiring jobs
cron.schedule('0 0 * * *', async () => { // Daily at midnight
  const Job = require('./models/Job');
  await Job.updateMany({ expiresAt: { $lt: new Date() } }, { status: 'expired' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));