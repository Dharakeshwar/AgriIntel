const jwt  = require('jsonwebtoken')
const User = require('../models/User')

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'agriintel_secret_2024', { expiresIn: '30d' })

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, location, farmSize } = req.body
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required' })

    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ message: 'Email already registered' })

    const user = await User.create({ name, email, password, phone, location, farmSize })

    res.status(201).json({
      _id:      user._id,
      name:     user.name,
      email:    user.email,
      phone:    user.phone,
      location: user.location,
      farmSize: user.farmSize,
      role:     user.role,
      token:    generateToken(user._id),
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' })

    const user = await User.findOne({ email })
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' })

    res.json({
      _id:      user._id,
      name:     user.name,
      email:    user.email,
      phone:    user.phone,
      location: user.location,
      farmSize: user.farmSize,
      role:     user.role,
      token:    generateToken(user._id),
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// GET /api/auth/profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    const { name, phone, location, farmSize, crops } = req.body
    if (name)     user.name     = name
    if (phone)    user.phone    = phone
    if (location) user.location = location
    if (farmSize) user.farmSize = farmSize
    if (crops)    user.crops    = crops

    const updated = await user.save()
    res.json({
      _id:      updated._id,
      name:     updated.name,
      email:    updated.email,
      phone:    updated.phone,
      location: updated.location,
      farmSize: updated.farmSize,
      crops:    updated.crops,
      role:     updated.role,
      token:    generateToken(updated._id),
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
