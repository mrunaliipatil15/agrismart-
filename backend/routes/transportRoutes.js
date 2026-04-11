const router = require('express').Router();
const Transporter = require('../models/Transporter');

// 1. Register a new business
router.post('/register', async (req, res) => {
  try {
    const newTransporter = new Transporter(req.body);
    const saved = await newTransporter.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Fetch all businesses for the farmer
router.get('/all', async (req, res) => {
  try {
    const transporters = await Transporter.find().sort({ createdAt: -1 });
    res.json(transporters);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;