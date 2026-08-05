const express = require('express')
const {
  getQuizQuestions,
  submitQuiz,
  getMyAttempts,
  getAttemptById,
  getLeaderboard
} = require('../controllers/quiz.controller')
const { requireAuth } = require('../middleware/auth.middleware')
const { quizSubmitLimiter } = require('../middleware/quizLimiter')

const router = express.Router()


router.get('/questions', requireAuth, getQuizQuestions)
router.post('/submit', requireAuth, quizSubmitLimiter, submitQuiz)
router.get('/attempts', requireAuth, getMyAttempts)
router.get('/attempts/:attemptId', requireAuth, getAttemptById)
router.get('/leaderboard', requireAuth, getLeaderboard)

module.exports = router
