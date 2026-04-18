const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Patient ID is required']
  },
  bloodType: {
    type: String,
    enum: ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
    required: [true, 'Blood type is required']
  },
  unitsRequired: {
    type: Number,
    required: [true, 'Units required is required'],
    min: 1
  },
  urgencyLevel: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  hospitalName: {
    type: String,
    required: [true, 'Hospital name is required']
  },
  hospitalAddress: {
    type: String,
    required: [true, 'Hospital address is required']
  },
  city: {
    type: String,
    required: [true, 'City is required']
  },
  state: {
    type: String,
    required: [true, 'State is required']
  },
  reason: {
    type: String,
    required: [true, 'Reason for request is required']
  },
  medicalReport: {
    type: String,
    default: null
  },
  requiredDate: {
    type: Date,
    required: [true, 'Required date is required']
  },
  status: {
    type: String,
    enum: ['pending', 'matched', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  responses: [{
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    status: {
      type: String,
      enum: ['interested', 'confirmed', 'rejected'],
      default: 'interested'
    },
    respondedAt: {
      type: Date,
      default: Date.now
    }
  }],
  selectedDonor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  notes: {
    type: String,
    default: ''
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

module.exports = mongoose.model('Request', requestSchema);
