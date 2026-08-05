const sendSuccess = (res, statusCode = 200, data = {}) => {
  return res.status(statusCode).json({
    success: true,
    data
  })
}

const sendError = (res, statusCode = 500, error = 'Server error') => {
  return res.status(statusCode).json({
    success: false,
    error
  })
}

module.exports = {
  sendSuccess,
  sendError
}
