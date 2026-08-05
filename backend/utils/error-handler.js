const { sendError } = require('./response')

const sendMappedError = (res, error, fallbackMessage = 'Server error') => {
  if (error?.name === 'ValidationError') {
    const firstValidationError = Object.values(error.errors || {})[0]
    return sendError(
      res,
      400,
      firstValidationError?.message || 'Validation failed'
    )
  }

  if (error?.name === 'CastError') {
    return sendError(res, 400, 'Invalid request data')
  }

  if (error?.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0]
    if (duplicateField === 'email') {
      return sendError(res, 409, 'Email already exists')
    }
    if (duplicateField === 'username') {
      return sendError(res, 409, 'Username already exists')
    }
    return sendError(res, 409, 'Duplicate value already exists')
  }

  return sendError(res, 500, fallbackMessage)
}

module.exports = {
  sendMappedError
}
