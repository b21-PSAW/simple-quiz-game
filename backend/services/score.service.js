const Score = require('../models/Score')

const createQuizAttempt = async ({ userId, score, answerDocs }) => {
  return Score.create({
    userId,
    score,
    createdAt: new Date(),
    totalQuestions: answerDocs.length,
    answers: answerDocs
  })
}

const getAttemptsByUser = async ({ userId, skip, pageSize }) => {
  return Promise.all([
    Score.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean(),
    Score.countDocuments({ userId })
  ])
}

const getAttemptById = async (attemptId) => {
  return Score.findById(attemptId).lean()
}

const getLeaderboardRows = async ({ limit }) => {
  return Score.aggregate([
    {
      $sort: { score: -1, createdAt: 1 }
    },
    {
      $group: {
        _id: '$userId',
        bestScore: { $first: '$score' },
        totalQuestions: { $first: '$totalQuestions' },
        bestAttemptAt: { $first: '$createdAt' }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        username: '$user.username',
        score: '$bestScore',
        totalQuestions: '$totalQuestions',
        achievedAt: '$bestAttemptAt'
      }
    },
    {
      $sort: { score: -1, achievedAt: 1, username: 1 }
    },
    {
      $limit: limit
    }
  ])
}

module.exports = {
  createQuizAttempt,
  getAttemptsByUser,
  getAttemptById,
  getLeaderboardRows
}
