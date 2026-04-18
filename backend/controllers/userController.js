const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');

// Get user profile
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  res.status(200).json({ success: true, user });
});

// Update user profile
const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone, address, city, state, medicalHistory, profileImage } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { fullName, phone, address, city, state, medicalHistory, profileImage },
    { new: true, runValidators: true }
  );

  res.status(200).json({ success: true, message: 'Profile updated', user });
});

// Get all donors (for patients)
const getDonors = asyncHandler(async (req, res) => {
  const { bloodType, city } = req.query;
  let query = { role: 'donor', isActive: true };

  if (bloodType) query.bloodType = bloodType;
  if (city) query.city = { $regex: city, $options: 'i' };

  const donors = await User.find(query).select('-password');
  res.status(200).json({ success: true, donors });
});

// Get donor by ID
const getDonorById = asyncHandler(async (req, res) => {
  const donor = await User.findById(req.params.id).select('-password');
  if (!donor || donor.role !== 'donor') {
    return res.status(404).json({ success: false, message: 'Donor not found' });
  }
  res.status(200).json({ success: true, donor });
});

// Get user by ID
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  res.status(200).json({ success: true, user });
});

// Search users
const searchUsers = asyncHandler(async (req, res) => {
  const { query, role, city } = req.query;
  let filter = {};

  if (query) {
    filter.$or = [
      { fullName: { $regex: query, $options: 'i' } },
      { email: { $regex: query, $options: 'i' } }
    ];
  }
  if (role) filter.role = role;
  if (city) filter.city = { $regex: city, $options: 'i' };

  const users = await User.find(filter).select('-password').limit(20);
  res.status(200).json({ success: true, users });
});

// Update last donation date
const updateLastDonationDate = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { lastDonationDate: new Date(), $inc: { totalDonations: 1 } },
    { new: true }
  );
  res.status(200).json({ success: true, message: 'Donation date updated', user });
});

module.exports = {
  getProfile,
  updateProfile,
  getDonors,
  getDonorById,
  getUserById,
  searchUsers,
  updateLastDonationDate
};
