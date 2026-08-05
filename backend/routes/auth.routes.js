const express = require('express')
const {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser
} = require('../controllers/auth.controller')
const { requireAuth } = require('../middleware/auth.middleware')
const { loginLimiter } = require('../middleware/authLimiter')

const router = express.Router()

router.post('/register', registerUser)
router.post('/login', loginLimiter, loginUser)
router.get('/me', requireAuth, getCurrentUser)
router.post('/logout', requireAuth, logoutUser)

module.exports = router
