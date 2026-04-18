const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  findMatchingDonors,
  getMatchStats,
  getNearbyDonors,
  getRequestsByLocation
} = require('../controllers/matchController');

router.get('/donors/:requestId', auth, findMatchingDonors);
router.get('/stats', auth, getMatchStats);
router.get('/nearby/donors', auth, getNearbyDonors);
router.get('/requests/location', auth, getRequestsByLocation);

module.exports = router;
