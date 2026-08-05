const { sendSuccess, sendError } = require('../utils/response')
const { parsePaginationQuery, buildPaginationMeta } = require('../utils/pagination')
const mongoose = require('mongoose')
const questionService = require('../services/question.service')
const scoreService = require('../services/score.service')
const { shuffle } = require('../services/helper')
const QUIZ_QUESTION_LIMIT = 10
const QUIZ_QUESTION_MIN = 6

class ClientInputError extends Error {
    constructor(message) {
        super(message)
        this.name = 'ClientInputError'
    }
}

const getQuizQuestions = async (req, res) => {
    try {
        const availableQuestions = await questionService.getAvailableQuizQuestions()
        if (availableQuestions.length < QUIZ_QUESTION_MIN) {
            return sendError(res, 422, 'Fewer than 6 available questions. Quiz cannot start.')
        }
        if (availableQuestions.length < QUIZ_QUESTION_LIMIT && req.query.allowShortQuiz !== 'true') {
            return sendSuccess(res, 200, {
                status: 'SHORT_QUIZ_CONFIRMATION_REQUIRED',
                availableQuestions: availableQuestions.length,
                requiredQuestions: QUIZ_QUESTION_LIMIT
            })
        }
        const shuffledQuestions = shuffle(availableQuestions)
        const selectedQuestions = shuffledQuestions.slice(0, QUIZ_QUESTION_LIMIT).map((q) => ({
            _id: q._id,
            questionText: q.questionText,
            options: q.options
        }))
        return sendSuccess(res, 200, {
            status: 'READY',
            questions: selectedQuestions,
            totalQuestions: selectedQuestions.length
        })
    } catch (error) {
        console.error('getQuizQuestions error:', error)
        return sendError(res, 500, 'Failed to fetch quiz questions')
    }
}

const submitQuiz = async (req, res) => {
    try {
        const { answers } = req.body || {}

        if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
            return sendError(res, 400, 'Answers are required')
        }

        const answerEntries = Object.entries(answers).filter(
            ([, selectedAnswer]) =>
                typeof selectedAnswer === 'string' && selectedAnswer.trim() !== ''
        )

        if (answerEntries.length < QUIZ_QUESTION_MIN || answerEntries.length > QUIZ_QUESTION_LIMIT) {
            return sendError(
                res,
                400,
                `Quiz submission must include between ${QUIZ_QUESTION_MIN} and ${QUIZ_QUESTION_LIMIT} answers`
            )
        }

        const questionIds = answerEntries.map(([questionId]) => questionId)

        const questions = await questionService.getQuestionsByIds(questionIds)

        if (questions.length !== questionIds.length) {
            return sendError(res, 400, 'Some questions are no longer available. Please quit and try again.')
        }

        const questionMap = new Map(
            questions.map((question) => [String(question._id), question])
        )

        let score = 0

        const answerDocs = answerEntries.map(([questionId, selectedAnswer]) => {
            const question = questionMap.get(questionId)

            // normally would not be executed
            if (!question) {
                throw new ClientInputError(`Question not found: ${questionId}`)
            }

            if (!Array.isArray(question.options) || !question.options.includes(selectedAnswer)) {
                throw new ClientInputError(`Invalid selected answer for question: ${questionId}`)
            }

            const isCorrect = selectedAnswer === question.correctAnswer

            if (isCorrect) {
                score += 1
            }

            return {
                questionId,
                questionSnapshot: {
                    questionText: question.questionText,
                    options: question.options,
                    correctAnswer: question.correctAnswer,
                    explanation: question.explanation || 'No explanation available.'
                },
                selectedAnswer,
                isCorrect
            }
        })

        const savedScore = await scoreService.createQuizAttempt({
            userId: req.user.userId,
            score,
            answerDocs
        })

        return sendSuccess(res, 201, {
            attemptId: savedScore._id,
            score: savedScore.score,
            totalQuestions: savedScore.totalQuestions,
            answers: savedScore.answers
        })
    } catch (error) {
        if (error instanceof ClientInputError) {
            return sendError(res, 400, error.message)
        }
        console.error('submitQuiz error:', error)
        return sendError(res, 500, 'Failed to submit quiz.')
    }
}

const getMyAttempts = async (req, res) => {
    const pagination = parsePaginationQuery(req.query)
    if (pagination.error) {
        return sendError(res, 400, pagination.error)
    }

    const { page, pageSize, skip } = pagination

    try {
        const userId = req.user.userId
        const [items, total] = await scoreService.getAttemptsByUser({ userId, skip, pageSize })

        const rows = items.map((attempt) => ({
            attemptId: attempt._id,
            score: attempt.score,
            totalQuestions: attempt.totalQuestions,
            createdAt: attempt.createdAt
        }))

        return sendSuccess(res, 200, {
            items: rows,
            pagination: buildPaginationMeta({ page, pageSize, total })
        })
    } catch (error) {
        console.error('getMyAttempts error:', error)
        return sendError(res, 500, 'Failed to fetch attempts')
    }
}

const getAttemptById = async (req, res) => {
    try {
        const { attemptId } = req.params
        if (!mongoose.Types.ObjectId.isValid(attemptId)) {
            return sendError(res, 400, 'Invalid attempt ID')
        }

        const attempt = await scoreService.getAttemptById(attemptId)
        if (!attempt) {
            return sendError(res, 404, 'Attempt not found')
        }

        if (String(attempt.userId) !== String(req.user.userId)) {
            return sendError(res, 404, 'Attempt not found')
        }

        return sendSuccess(res, 200, {
            attemptId: attempt._id,
            score: attempt.score,
            totalQuestions: attempt.totalQuestions,
            createdAt: attempt.createdAt,
            answers: attempt.answers
        })
    } catch (error) {
        console.error('getAttemptById error:', error)
        return sendError(res, 500, 'Failed to fetch attempt details')
    }
}

const getLeaderboard = async (req, res) => {
    try {
        const rows = await scoreService.getLeaderboardRows({ limit: 15 })

        const items = rows.map((row, index) => ({
            rank: index + 1,
            ...row
        }))

        return sendSuccess(res, 200, { items })
    } catch (error) {
        console.error('getLeaderboard error:', error)
        return sendError(res, 500, 'Failed to fetch leaderboard')
    }
}


module.exports = {
    getQuizQuestions,
    submitQuiz,
    getMyAttempts,
    getAttemptById,
    getLeaderboard
}
