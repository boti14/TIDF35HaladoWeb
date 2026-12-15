const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  voicepart: { type: String, required: true },
  joindate: { type: Date, default: Date.now }
});

// A 'Member' modellből a Mongoose automatikusan 'members' nevű collection-t csinál a MongoDB-ben
module.exports = mongoose.model('Member', memberSchema);