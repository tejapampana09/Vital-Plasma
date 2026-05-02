const Request = require('../models/Request');
const User = require('../models/User');
const { asyncHandler, createNotification } = require('../utils/helpers');

// Create request
const createRequest = asyncHandler(async (req, res) => {
  const { bloodType, unitsRequired, urgencyLevel, hospitalName, hospitalAddress, city, state, reason, requiredDate } = req.body;

  const newRequest = new Request({
    patientId: req.user.id,
    bloodType,
    unitsRequired,
    urgencyLevel: urgencyLevel || 'medium',
    hospitalName,
    hospitalAddress,
    city,
    state,
    reason,
    requiredDate
  });

  await newRequest.save();
  await newRequest.populate('patientId', 'fullName email phone');

  // Notify matching donors
  const matchingDonors = await User.find({
    bloodType,
    city,
    role: 'donor',
    isActive: true,
    _id: { $ne: req.user.id }
  }).limit(10); // Limit to 10 donors to avoid spam

  for (const donor of matchingDonors) {
    await createNotification(
      donor._id,
      'new_request',
      'New Blood Request Match',
      `A new blood request for ${bloodType} matches your profile in ${city}`,
      newRequest._id,
      'Request'
    );
  }

  res.status(201).json({
    success: true,
    message: 'Request created successfully',
    request: newRequest
  });
});

// Get all requests
const getAllRequests = asyncHandler(async (req, res) => {
  const { status, city, bloodType, urgencyLevel } = req.query;
  let query = { status: { $ne: 'completed' } };

  if (status) query.status = status;
  if (city) query.city = { $regex: city, $options: 'i' };
  if (bloodType) query.bloodType = bloodType;
  if (urgencyLevel) query.urgencyLevel = urgencyLevel;

  const requests = await Request.find(query)
    .populate('patientId', 'fullName email phone bloodType')
    .populate('selectedDonor', 'fullName email phone')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, requests });
});

// Get user's requests
const getUserRequests = asyncHandler(async (req, res) => {
  const requests = await Request.find({ patientId: req.user.id, status: { $ne: 'completed' } })
    .populate('responses.donorId', 'fullName email phone')
    .populate('selectedDonor', 'fullName email phone')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, requests });
});

// Get request by ID
const getRequestById = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id)
    .populate('patientId', 'fullName email phone address')
    .populate('responses.donorId', 'fullName email phone bloodType rating')
    .populate('selectedDonor', 'fullName email phone');

  if (!request) {
    return res.status(404).json({ success: false, message: 'Request not found' });
  }

  res.status(200).json({ success: true, request });
});

// Update request
const updateRequest = asyncHandler(async (req, res) => {
  const { status, notes } = req.body;
  const request = await Request.findByIdAndUpdate(
    req.params.id,
    { status, notes, updatedAt: new Date() },
    { new: true }
  ).populate('patientId', 'fullName email').populate('selectedDonor', 'fullName email');

  res.status(200).json({ success: true, message: 'Request updated', request });
});

// Add donor response
const addDonorResponse = asyncHandler(async (req, res) => {
  const { requestId, status } = req.body;

  const request = await Request.findById(requestId);
  if (!request) {
    return res.status(404).json({ success: false, message: 'Request not found' });
  }

  // Check if donor already responded
  const existingResponse = request.responses.find(r => r.donorId.toString() === req.user.id);
  if (existingResponse) {
    return res.status(400).json({ success: false, message: 'You have already responded to this request' });
  }

  request.responses.push({
    donorId: req.user.id,
    status: status || 'interested'
  });

  if (request.status === 'pending') {
    request.status = 'matched';
  }

  await request.save();
  await request.populate('responses.donorId', 'fullName email phone');

  // Notify patient about donor response
  await createNotification(
    request.patientId,
    'donor_response',
    'Donor Response Received',
    `A donor has responded to your blood request for ${request.bloodType}`,
    request._id,
    'Request'
  );

  res.status(200).json({ success: true, message: 'Response added', request });
});

// Select donor
const selectDonor = asyncHandler(async (req, res) => {
  const { requestId, donorId } = req.body;

  const request = await Request.findById(requestId);
  if (!request || request.patientId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  request.selectedDonor = donorId;
  request.status = 'in-progress';

  // Update response status
  request.responses = request.responses.map(r => ({
    ...r.toObject(),
    status: r.donorId.toString() === donorId ? 'confirmed' : 'rejected'
  }));

  await request.save();
  await request.populate('selectedDonor', 'fullName email phone');

  // Notify selected donor
  await createNotification(
    donorId,
    'request_accepted',
    'Blood Request Accepted',
    `You have been selected for a blood donation request in ${request.city}`,
    request._id,
    'Request'
  );

  res.status(200).json({ success: true, message: 'Donor selected', request });
});

// Delete request
const deleteRequest = asyncHandler(async (req, res) => {
  const request = await Request.findByIdAndDelete(req.params.id);
  if (!request) {
    return res.status(404).json({ success: false, message: 'Request not found' });
  }
  res.status(200).json({ success: true, message: 'Request deleted' });
});

module.exports = {
  createRequest,
  getAllRequests,
  getUserRequests,
  getRequestById,
  updateRequest,
  addDonorResponse,
  selectDonor,
  deleteRequest
};
