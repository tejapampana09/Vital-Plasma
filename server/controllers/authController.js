const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { generateToken, generateRefreshToken, customError, asyncHandler } = require('../utils/helpers');
const { validateUserInput } = require('../utils/validators');

// Register
const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, confirmPassword, bloodType, phone, address, city, state, role } = req.body;

  // Validate input
  const validation = validateUserInput({ fullName, email, password, bloodType, phone });
  if (!validation.isValid) {
    return res.status(400).json({ success: false, errors: validation.errors });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'Passwords do not match' });
  }

  // Check if user exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'User already exists with this email' });
  }

  // Create new user
  const user = new User({
    fullName,
    email,
    password,
    bloodType,
    phone,
    address,
    city,
    state,
    role: role || 'donor'
  });

  await user.save();

  const token = generateToken(user._id, user.email, user.role);
  const refreshToken = generateRefreshToken(user._id);
  
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    token,
    refreshToken,
    user: user.toJSON()
  });
});

// Login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  // Find user and select password
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  const token = generateToken(user._id, user.email, user.role);
  const refreshToken = generateRefreshToken(user._id);
  
  res.status(200).json({
    success: true,
    message: 'Login successful',
    token,
    refreshToken,
    user: user.toJSON()
  });
});

// Logout
const logout = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Logout successful' });
});

// Refresh Token
const refreshTokenHandler = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ success: false, message: 'Refresh token is required' });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret-key');
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    const newToken = generateToken(user._id, user.email, user.role);
    res.status(200).json({
      success: true,
      token: newToken
    });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
});

module.exports = { register, login, logout, refreshTokenHandler };
