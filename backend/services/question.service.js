const mongoose = require('mongoose')
const Question = require('../models/Question')
const { isAvailable } = require('./helper')

const buildBulkQuestionPayload = (questions) => {
  return questions.map((raw) => {
    if (
      raw === null ||
      raw === undefined ||
      typeof raw !== 'object' ||
      Array.isArray(raw)
    ) {
      return null
    }

    const options = Array.isArray(raw.options)
      ? raw.options.map((opt) =>
          typeof opt === 'string' ? opt.trim() : String(opt ?? '').trim()
        )
      : []

    return {
      questionText:
        typeof raw.questionText === 'string'
          ? raw.questionText.trim()
          : String(raw.questionText ?? '').trim(),
      options,
      correctAnswer:
        typeof raw.correctAnswer === 'string'
          ? raw.correctAnswer.trim()
          : String(raw.correctAnswer ?? '').trim(),
      explanation:
        typeof raw.explanation === 'string' ? raw.explanation.trim() : '',
      // New questions are always created as inactive by default.
      active: false
    }
  })
}

const getSelectedQuestions = async (ids = []) => {
  if (!ids.length) {
    return Question.find()
  }
  return Question.find({ _id: { $in: ids } })
}
const getAvailableQuizQuestions = async () => {
  const questions = await Question.find({ active: true }).lean()
  return questions.filter(isAvailable)
}
const getQuestionsByIds = async (ids = []) => {
  return Question.find({ _id: { $in: ids } }).lean()
}
const createSelectedQuestion = async (questionData = {}) => Question.insertMany(questionData)
const updateSelectedQuestionById = async (id, questionData = {}) => {
  const question = await Question.findById(id)
  if (!question) {
    return null
  }

  const data =
    questionData && typeof questionData === 'object' ? { ...questionData } : {}
  delete data._id
  delete data.__v

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      question.set(key, value)
    }
  }
  if (Object.prototype.hasOwnProperty.call(data, 'options')) {
    question.markModified('options')
  }

  await question.save()
  return question
}
/**
 * Deletes questions by id. Deduplicates ids, verifies all exist first (all-or-nothing),
 * then runs deleteMany so a partial miss never removes some rows and reports failure.
 */
const deleteSelectedQuestions = async (ids = []) => {
  const uniqueIds = [...new Set(ids.map((id) => String(id)))]

  if (uniqueIds.length === 0) {
    return {
      ok: false,
      deletedCount: 0,
      requestedCount: 0,
      notFoundIds: [],
    }
  }

  const objectIds = uniqueIds.map((id) => new mongoose.Types.ObjectId(id))
  const existing = await Question.find({ _id: { $in: objectIds } })
    .select('_id')
    .lean()

  const existingIdSet = new Set(existing.map((doc) => String(doc._id)))
  const notFoundIds = uniqueIds.filter((id) => !existingIdSet.has(id))

  if (notFoundIds.length > 0) {
    return {
      ok: false,
      deletedCount: 0,
      requestedCount: uniqueIds.length,
      notFoundIds,
    }
  }

  const result = await Question.deleteMany({ _id: { $in: objectIds } })

  return {
    ok: true,
    deletedCount: result.deletedCount ?? 0,
    requestedCount: uniqueIds.length,
    notFoundIds: [],
  }
}

module.exports = {
  getSelectedQuestions,
  createSelectedQuestion,
  updateSelectedQuestionById,
  deleteSelectedQuestions,
  buildBulkQuestionPayload,
  getAvailableQuizQuestions,
  getQuestionsByIds
}
