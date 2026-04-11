const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const transportRoutes = require('./routes/transportRoutes');
require('dotenv').config(); // This loads your .env file

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/transport', transportRoutes);
// This is the actual connection logic
const URI = process.env.MONGODB_URI;

mongoose.connect(URI)
  .then(() => {
    console.log("✅ SUCCESS: Connected to MongoDB Cloud!");
  })
  .catch((err) => {
    console.error("❌ ERROR: Could not connect to MongoDB:", err);
  });

// ... your routes go here ...

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server alive on port ${PORT}`));