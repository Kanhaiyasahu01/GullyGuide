const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.MONGO_URI;

(async () => {
  try {
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
    const db = mongoose.connection.db;
    const coll = db.collection('votes');
    const indexes = await coll.indexes();
    console.log('Existing indexes:', indexes.map(i => i.name));
    const idxName = 'contributorId_1_ip_1';
    if (indexes.some(i => i.name === idxName)) {
      console.log('Dropping index:', idxName);
      await coll.dropIndex(idxName);
      console.log('Dropped index:', idxName);
    } else {
      console.log('Index not found, no drop needed.');
    }
    const updated = await coll.indexes();
    console.log('Updated indexes:', updated.map(i => i.name));
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.connection.close();
  }
})();