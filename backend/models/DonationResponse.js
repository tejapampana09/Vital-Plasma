const mongoose = require('mongoose');

const donationResponseSchema = new mongoose.Schema({
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Donor ID is required']
  },
  requestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Request',
    required: [true, 'Request ID is required']
  },
  status: {
    type: String,
    enum: ['interested', 'confirmed', 'completed', 'rejected', 'cancelled'],
    default: 'interested'
  },
  donationDate: {
    type: Date,
    default: null
  },
  units: {
    type: Number,
    default: 1
  },
  location: {
    type: String,
    default: null
  },
  feedback: {
    type: String,
    default: ''
  },
  donorRating: {
    type: Number,
    min: 1,
    max: 5,
    default: null
  },
  notes: {
    type: String,
    default: ''
  },
  respondedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for faster queries
donationResponseSchema.index({ donorId: 1, requestId: 1 }, { unique: true });

module.exports = mongoose.model('DonationResponse', donationResponseSchema);
