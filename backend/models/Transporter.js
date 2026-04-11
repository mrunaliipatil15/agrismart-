const mongoose = require('mongoose');

const TransporterSchema = new mongoose.Schema({
  bizName: { type: String, required: true },
  driverName: { type: String, required: true },
  vehicleType: { type: String, required: true },
  capacity: { type: String, required: true },
  rate: { type: Number, required: true },
  location: { type: String, required: true },
  phone: { type: String, required: true }, // Ensure this includes country code for WhatsApp
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transporter', TransporterSchema);