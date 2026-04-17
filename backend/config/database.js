const mongoose = require('mongoose');
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    const db = mongoose.connection.db;
    try {
      await db.collection('votes').dropIndex('contributorId_1_ip_1');
      console.log('Dropped stale votes index contributorId_1_ip_1');
    } catch (dropErr) {
      if (dropErr.codeName === 'IndexNotFound' || dropErr.message?.includes('index not found')) {
        // nothing to do if old index is already gone
      } else {
        console.warn('Could not drop stale votes index:', dropErr.message || dropErr);
      }
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};
module.exports = connectDB;