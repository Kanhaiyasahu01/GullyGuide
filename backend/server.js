require('dotenv').config();
const express = require('express');
const cors = require('cors'); // ✅ keep only this one
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');
const connectDB = require('./config/database');

const authRoutes = require('./routes/auth');
const newsRoutes = require('./routes/news');
const jobsRoutes = require('./routes/jobs');
const eventsRoutes = require('./routes/events');
const placesRoutes = require('./routes/places');
const shopsRoutes = require('./routes/shops');
const reportsRoutes = require('./routes/reports');
const adminRoutes = require('./routes/admin');
const contributorRoutes = require('./routes/contributor');
const notificationsRoutes = require('./routes/notifications');
const applicationsRoutes = require('./routes/applications');

const app = express();
connectDB();

// ✅ CORS (correct place)
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  credentials: true
}));

app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 }));

// Static files
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/shops', shopsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contributor', contributorRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/applications', applicationsRoutes);

// Cron job
cron.schedule('0 0 * * *', async () => {
  const Job = require('./models/Job');
  await Job.updateMany(
    { expiresAt: { $lt: new Date() } },
    { status: 'expired' }
  );
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));