const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  getProfile,
  updateProfile,
  getDonors,
  getDonorById,
  getUserById,
  searchUsers,
  updateLastDonationDate
} = require('../controllers/userController');

router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.get('/donors', auth, getDonors);
router.get('/donors/:id', auth, getDonorById);
router.get('/user/:id', auth, getUserById);
router.get('/search', auth, searchUsers);
router.put('/donation-date', auth, updateLastDonationDate);

module.exports = router;
