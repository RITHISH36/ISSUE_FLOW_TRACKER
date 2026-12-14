const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const JWT_ISSUER = 'issueflow-api';
const JWT_AUDIENCE = 'issueflow-client';

const register = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const passwordBytes = Buffer.byteLength(password, 'utf8');

  if (normalizedName.length < 1 || normalizedName.length > 100) {
    return res.status(400).json({ message: 'Name must be between 1 and 100 characters.' });
  }

  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return res.status(400).json({ message: 'A valid email address is required.' });
  }

  if (password.length < 8 || password.length > 128 || passwordBytes > 72) {
    return res.status(400).json({
      message: 'Password must be 8–128 characters and no more than 72 UTF-8 bytes.',
    });
  }

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = new User({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
    });

    await user.save();
    const token = jwt.sign({}, process.env.JWT_SECRET, {
      algorithm: 'HS256',
      subject: user._id.toString(),
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: '7d',
    });

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Registration details are invalid.' });
    }

    console.error('User registration failed:', error);
    return res.status(500).json({ message: 'Unable to register user.' });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordBytes = Buffer.byteLength(password, 'utf8');

  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return res.status(400).json({ message: 'A valid email address is required.' });
  }

  if (password.length === 0 || passwordBytes > 72) {
    return res.status(400).json({ message: 'A valid password is required.' });
  }

  try {
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      await bcrypt.compare(password, '$2b$12$C6UzMDM.H6dfI/f/IKcEe.4eOz9Tn9Tm8zIuOLVexm4XH9xQvHh6K');
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign({}, process.env.JWT_SECRET, {
      algorithm: 'HS256',
      subject: user._id.toString(),
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: '7d',
    });

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('User login failed:', error);
    return res.status(500).json({ message: 'Unable to log in.' });
  }
};

const notImplemented = (_req, res) => {
  res.status(501).json({ message: 'Not Implemented' });
};

module.exports = {
  register,
  login,
};
