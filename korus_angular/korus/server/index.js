const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Member = require('./models/Member');

const app = express();
const PORT = 3000;

// Köztes szoftverek (middleware-ek): engedélyezzük a CORS-t és a bejövő JSON adatok olvasását
app.use(cors());
app.use(express.json());

// Csatlakozás a helyi MongoDB-hez (ezt látod a MongoDB Compassban is)
const MONGO_URI = 'mongodb://127.0.0.1:27017/korus_db';

mongoose.connect(MONGO_URI)
  .then(() => console.log('Sikeres csatlakozás a MongoDB-hez!'))
  .catch(err => console.error('MongoDB kapcsolódási hiba:', err));

// GET végpont: lekéri az összes tagot az adatbázisból
app.get('/api/members', async (req, res) => {
  try {
    const members = await Member.find();
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: 'Hiba a tagok lekérésekor', error: err.message });
  }
});

// Szerver indítása
app.listen(PORT, () => {
  console.log(`Backend szerver fut: http://localhost:${PORT}`);
});