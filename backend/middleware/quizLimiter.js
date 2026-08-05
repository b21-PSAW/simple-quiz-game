const { rateLimit, ipKeyGenerator } = require('express-rate-limit')
const { sendError } = require('../utils/response')

const quizSubmitLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 2,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    if (req.user?.userId) {
      return `user:${req.user.userId}`
    }

    return ipKeyGenerator(req.ip)
  },
  handler: (req, res) => {
    return sendError(
      res,
      429,
      'Too many quiz submissions. Please wait a moment and try again.'
    )
  }
})

module.exports = {
  quizSubmitLimiter
}
