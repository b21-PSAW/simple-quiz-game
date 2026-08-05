const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../../models/User')
const Question = require('../../models/Question')
const Score = require('../../models/Score')

let userSeq = 1
let questionSeq = 1

const makeToken = (user) =>
  jwt.sign(
    { userId: String(user._id), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  )

const createUser = async (overrides = {}) => {
  const idx = userSeq++
  const password = overrides.password || 'Password123'
  const passwordHash = await bcrypt.hash(password, 10)

  const user = await User.create({
    username: overrides.username || `user_${idx}`,
    email: overrides.email || `user_${idx}@example.com`,
    passwordHash,
    role: overrides.role || 'user'
  })

  return {
    user,
    password,
    token: makeToken(user)
  }
}

const createQuestion = async (overrides = {}) => {
  const idx = questionSeq++
  const options = overrides.options || [
    `Option A${idx}`,
    `Option B${idx}`,
    `Option C${idx}`,
    `Option D${idx}`
  ]

  return Question.create({
    questionText: overrides.questionText || `Question ${idx}?`,
    options,
    correctAnswer: overrides.correctAnswer || options[0],
    explanation: overrides.explanation || `Explanation ${idx}`,
    active: overrides.active ?? true
  })
}

const createAttempt = async ({ userId, score = 0, totalQuestions = 10, answers, createdAt }) => {
  const answerDocs = answers || [
    {
      questionId: (await createQuestion())._id,
      questionSnapshot: {
        questionText: 'Question snapshot',
        options: ['A', 'B', 'C', 'D'],
        correctAnswer: 'A',
        explanation: 'Snapshot explanation'
      },
      selectedAnswer: 'A',
      isCorrect: true
    }
  ]

  return Score.create({
    userId,
    score,
    totalQuestions,
    answers: answerDocs,
    ...(createdAt ? { createdAt, updatedAt: createdAt } : {})
  })
}

module.exports = {
  createUser,
  createQuestion,
  createAttempt,
  makeToken
}

