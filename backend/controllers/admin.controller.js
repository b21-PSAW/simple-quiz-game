const mongoose = require('mongoose')
const Question = require('../models/Question')
const { sendSuccess, sendError } = require('../utils/response')
const questionService = require('../services/question.service')
const { sendMappedError } = require('../utils/error-handler')
const { parsePaginationQuery, buildPaginationMeta } = require('../utils/pagination')

const QUESTION_UPDATE_KEYS = [
  'questionText',
  'options',
  'correctAnswer',
  'explanation',
  'active',
]

const getQuestions = async (req, res) => {
  const pagination = parsePaginationQuery(req.query)
  if (pagination.error) {
    return sendError(res, 400, pagination.error)
  }

  const { page, pageSize, skip } = pagination

  try {
    const [items, total] = await Promise.all([
      Question.find({}).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
      Question.countDocuments({})
    ])

    return sendSuccess(res, 200, {
      items,
      pagination: buildPaginationMeta({ page, pageSize, total })
    })
  } catch (error) {
    return sendMappedError(res, error, 'Failed to fetch questions')
  }
}


const updateQuestionActiveStatus = async (req, res) => {
  const { id } = req.params
  const { active } = req.body

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return sendError(res, 400, 'Invalid question ID')
  }

  if (active === undefined) {
    return sendError(res, 400, 'active is required')
  }

  if (typeof active !== 'boolean') {
    return sendError(res, 400, 'active must be a boolean value')
  }

  try {
    const updatedQuestion = await questionService.updateSelectedQuestionById(id, {
      active,
    })

    if (!updatedQuestion) {
      return sendError(res, 404, 'Question not found')
    }

    return sendSuccess(res, 200, {
      message: 'Question status updated successfully',
      questionId: updatedQuestion._id,
      active: updatedQuestion.active
    })
  } catch (error) {
    return sendMappedError(res, error, 'Failed to update question status')
  }
}

const bulkImportQuestions = async (req, res) => {
  const { questions } = req.body

  if (questions === undefined) {
    return sendError(res, 400, 'questions is required')
  }

  if (!Array.isArray(questions) || questions.length === 0) {
    return sendError(res, 400, 'questions must be a non-empty array')
  }

  const payload = questionService.buildBulkQuestionPayload(questions)
  if (payload.some((doc) => doc === null)) {
    return sendError(res, 400, 'Invalid question entry')
  }

  const session = await mongoose.startSession()

  try {
    let insertedQuestions

    await session.withTransaction(async () => {
      insertedQuestions = await Question.insertMany(payload, { session })
    })

    return sendSuccess(res, 201, {
      message: 'Questions imported successfully',
      insertedCount: insertedQuestions.length
    })
  } catch (error) {
    return sendMappedError(res, error, 'Failed to bulk import questions')
  } finally {
    await session.endSession()
  }
}



const createQuestions = async (req, res) => {
  try {
    const questions = req.body.questions
    if (!Array.isArray(questions) || questions.length === 0) {
      return sendError(res, 400, 'Questions must be a non-empty array')
    }
    for (const question of questions) {
      if (!question.questionText || !question.options || !question.correctAnswer) {
        return sendError(res, 400, 'Question must have questionText, options and correctAnswer')
      }
    }

    const payload = questionService.buildBulkQuestionPayload(questions)
    if (payload.some((doc) => doc === null)) {
      return sendError(res, 400, 'Invalid question entry')
    }

    const newQuestion = await questionService.createSelectedQuestion(payload)

    return sendSuccess(res, 201, { question: newQuestion })
  } catch (error) {
    return sendMappedError(res, error, 'Failed to create questions')
  }
}

const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, 'Invalid question ID')
    }

    const body = req.body ?? {}
    const payload = {}
    for (const key of QUESTION_UPDATE_KEYS) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        payload[key] = body[key]
      }
    }

    if (Object.keys(payload).length === 0) {
      return sendError(res, 400, 'At least one updatable field is required')
    }

    const question = await questionService.updateSelectedQuestionById(id, payload)
    if (!question) {
      return sendError(res, 404, 'Question not found')
    }

    return sendSuccess(res, 200, { question })
  } catch (error) {
    return sendMappedError(res, error, 'Failed to update question')
  }
}

const deleteQuestions = async (req, res) => {
  try {
    const { ids } = req.body

    if (ids === undefined || ids === null) {
      return sendError(res, 400, 'ids is required')
    }
    if (!Array.isArray(ids) || ids.length === 0) {
      return sendError(res, 400, 'ids must be a non-empty array')
    }
    if (ids.some((id) => !mongoose.Types.ObjectId.isValid(String(id)))) {
      return sendError(res, 400, 'One or more question IDs are invalid')
    }

    const result = await questionService.deleteSelectedQuestions(ids)

    if (!result.ok) {
      if (result.notFoundIds?.length > 0) {
        return sendError(
          res,
          404,
          `${result.notFoundIds.length} of ${result.requestedCount} question(s) were not found`
        )
      }
      return sendError(res, 404, 'No matching questions were found')
    }

    return sendSuccess(res, 200, {
      deletedCount: result.deletedCount,
      requestedCount: result.requestedCount,
    })
  } catch (error) {
    return sendMappedError(res, error, 'Failed to delete questions')
  }
}


module.exports = {
  updateQuestionActiveStatus,
  bulkImportQuestions,
  getQuestions,
  createQuestions,
  updateQuestion,
  deleteQuestions,
}
