const { sendError } = require('../utils/response')

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return sendError(res, 403, 'Admin access required')
  }

  return next()
}

module.exports = {
  requireAdmin
}
