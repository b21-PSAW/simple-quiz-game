const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const { sendSuccess, sendError } = require('../utils/response')
const { sendMappedError } = require('../utils/error-handler')

const emailRegex = /^\S+@\S+\.\S+$/

const createToken = (user) => {
  const secret = process.env.JWT_SECRET
  if (!secret || String(secret).trim() === '') {
    const err = new Error('JWT_SECRET is not set in backend/.env')
    err.code = 'MISSING_JWT_SECRET'
    throw err
  }
  return jwt.sign(
    {
      userId: user._id,
      role: user.role
    },
    secret,
    { expiresIn: '1h' }
  )
}

const buildUserResponse = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  role: user.role
})

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body

    if (!username || !email || !password) {
      return sendError(res, 400, 'Username, email and password are required')
    }

    if (!emailRegex.test(email)) {
      return sendError(res, 400, 'Invalid email format')
    }

    const existingEmail = await User.findOne({ email: email.toLowerCase() })
    if (existingEmail) {
      return sendError(res, 409, 'Email already exists')
    }

    const existingUsername = await User.findOne({ username })
    if (existingUsername) {
      return sendError(res, 409, 'Username already exists')
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await User.create({
      username,
      email,
      passwordHash
    })

    return sendSuccess(res, 201, {
      user: buildUserResponse(user)
    })
  } catch (error) {
    return sendMappedError(res, error, 'Server error')
  }
}

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required')
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return sendError(res, 401, 'Invalid email or password')
    }

    if (!user.passwordHash || typeof user.passwordHash !== 'string') {
      console.error(
        '[login] User document has no password hash (often happens if the user was inserted manually in MongoDB). Set passwordHash with bcrypt or register via /api/auth/register.'
      )
      return sendError(
        res,
        401,
        'This account has no password set. Register again or fix the user in the database.'
      )
    }

    let isMatch
    try {
      isMatch = await bcrypt.compare(password, user.passwordHash)
    } catch (compareErr) {
      console.error('[login] bcrypt.compare failed:', compareErr.message)
      return sendError(res, 401, 'Invalid email or password')
    }
    if (!isMatch) {
      return sendError(res, 401, 'Invalid email or password')
    }

    const token = createToken(user)

    return sendSuccess(res, 200, {
      user: buildUserResponse(user),
      token
    })
  } catch (error) {
    if (error.code === 'MISSING_JWT_SECRET') {
      console.error('[login]', error.message)
      return sendError(res, 500, 'Server misconfiguration: set JWT_SECRET in backend/.env')
    }
    return sendMappedError(res, error, 'Server error')
  }
}

const logoutUser = async (req, res) => {
  return sendSuccess(res, 200, {
    message: 'Logged out successfully'
  })
}

const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
    if (!user) {
      return sendError(res, 401, 'Invalid or expired token')
    }

    return sendSuccess(res, 200, {
      user: buildUserResponse(user)
    })
  } catch (error) {
    return sendMappedError(res, error, 'Server error')
  }
}

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser
}
