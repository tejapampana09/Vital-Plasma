const Request = require('../models/Request');
const DonationResponse = require('../models/DonationResponse');
const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');

// Find matching donors
const findMatchingDonors = asyncHandler(async (req, res) => {
  const { requestId } = req.params;

  const request = await Request.findById(requestId);
  if (!request) {
    return res.status(404).json({ success: false, message: 'Request not found' });
  }

  // Find donors with matching blood type
  const matchingDonors = await User.find({
    bloodType: request.bloodType,
    city: request.city,
    role: 'donor',
    isActive: true,
    _id: { $ne: request.patientId }
  })
  .select('fullName email phone bloodType city address rating totalDonations')
  .limit(20);

  res.status(200).json({ success: true, donors: matchingDonors });
});

// Get match statistics
const getMatchStats = asyncHandler(async (req, res) => {
  const totalRequests = await Request.countDocuments();
  const completedRequests = await Request.countDocuments({ status: 'completed' });
  const totalDonors = await User.countDocuments({ role: 'donor' });
  const totalPatients = await User.countDocuments({ role: 'patient' });

  const stats = {
    totalRequests,
    completedRequests,
    totalDonors,
    totalPatients,
    successRate: totalRequests > 0 ? ((completedRequests / totalRequests) * 100).toFixed(2) : 0
  };

  res.status(200).json({ success: true, stats });
});

// Get nearby donors
const getNearbyDonors = asyncHandler(async (req, res) => {
  const { city, bloodType } = req.query;

  let query = { role: 'donor', isActive: true };
  if (city) query.city = { $regex: city, $options: 'i' };
  if (bloodType) query.bloodType = bloodType;

  const donors = await User.find(query)
    .select('fullName email phone bloodType city address rating totalDonations')
    .sort({ rating: -1 })
    .limit(50);

  res.status(200).json({ success: true, donors });
});

// Get requests by city and blood type
const getRequestsByLocation = asyncHandler(async (req, res) => {
  const { city, bloodType } = req.query;

  let query = { status: { $in: ['pending', 'matched'] } };
  if (city) query.city = { $regex: city, $options: 'i' };
  if (bloodType) query.bloodType = bloodType;

  const requests = await Request.find(query)
    .populate('patientId', 'fullName email phone')
    .sort({ urgencyLevel: -1, createdAt: -1 });

  res.status(200).json({ success: true, requests });
});

module.exports = {
  findMatchingDonors,
  getMatchStats,
  getNearbyDonors,
  getRequestsByLocation
};
