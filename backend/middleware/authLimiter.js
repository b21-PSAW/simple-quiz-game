const { rateLimit, ipKeyGenerator } = require('express-rate-limit')
const { sendError } = require('../utils/response')

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.ip),
  handler: (req, res) => {
    return sendError(
      res,
      429,
      'Too many login attempts. Please wait a moment and try again.'
    )
  }
})

module.exports = {
  loginLimiter
}
