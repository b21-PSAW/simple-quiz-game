const jwt = require('jsonwebtoken')
const { sendError } = require('../utils/response')

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 401, 'Authorization token is missing')
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )
    req.user = decoded
    return next()
  } catch (error) {
    return sendError(res, 401, 'Invalid or expired token')
  }
}

module.exports = {
  requireAuth
}
