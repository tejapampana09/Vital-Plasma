const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  createRequest,
  getAllRequests,
  getUserRequests,
  getRequestById,
  updateRequest,
  addDonorResponse,
  selectDonor,
  deleteRequest
} = require('../controllers/requestController');

router.post('/', auth, createRequest);
router.get('/', auth, getAllRequests);
router.get('/user/my-requests', auth, getUserRequests);
router.get('/:id', auth, getRequestById);
router.put('/:id', auth, updateRequest);
router.post('/response/add', auth, addDonorResponse);
router.post('/select-donor', auth, selectDonor);
router.delete('/:id', auth, deleteRequest);

module.exports = router;
