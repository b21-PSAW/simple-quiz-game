const request = require('supertest')
const mongoose = require('mongoose')
const { app } = require('../../server')
const { createUser, createAttempt, createQuestion } = require('../fixtures/factories')

const buildAnswer = async ({ selected = 'A', correct = 'A', text = 'Q?' } = {}) => {
  const q = await createQuestion({
    questionText: text,
    options: ['A', 'B', 'C', 'D'],
    correctAnswer: correct,
    explanation: 'Because.'
  })
  return {
    questionId: q._id,
    questionSnapshot: {
      questionText: q.questionText,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || 'No explanation available.'
    },
    selectedAnswer: selected,
    isCorrect: selected === correct
  }
}

describe('History, review and leaderboard integration', () => {
  test('history pagination returns metadata and page items', async () => {
    const { user, token } = await createUser()
    for (let i = 0; i < 12; i += 1) {
      const answer = await buildAnswer({ text: `Q${i}` })
      await createAttempt({
        userId: user._id,
        score: i % 10,
        totalQuestions: 10,
        answers: [answer]
      })
    }

    const res = await request(app)
      .get('/api/quiz/attempts?page=1&pageSize=10')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.items).toHaveLength(10)
    expect(res.body.data.pagination).toEqual(
      expect.objectContaining({
        page: 1,
        pageSize: 10,
        total: 12,
        totalPages: 2,
        hasNext: true,
        hasPrev: false
      })
    )
  })

  test('history invalid page returns 400 envelope', async () => {
    const { token } = await createUser()
    const res = await request(app)
      .get('/api/quiz/attempts?page=0&pageSize=10')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
    expect(typeof res.body.error).toBe('string')
  })

  test('history empty state returns [] and pagination', async () => {
    const { token } = await createUser()
    const res = await request(app)
      .get('/api/quiz/attempts?page=1&pageSize=10')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.items).toEqual([])
    expect(res.body.data.pagination.total).toBe(0)
  })

  test('review own attempt success', async () => {
    const { user, token } = await createUser()
    const answer = await buildAnswer({ selected: 'B', correct: 'A' })
    const attempt = await createAttempt({
      userId: user._id,
      score: 0,
      totalQuestions: 1,
      answers: [answer]
    })

    const res = await request(app)
      .get(`/api/quiz/attempts/${attempt._id}`)
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toEqual(
      expect.objectContaining({
        attemptId: expect.any(String),
        score: 0,
        totalQuestions: 1,
        answers: expect.any(Array)
      })
    )
  })

  test('review invalid attempt id returns 400', async () => {
    const { token } = await createUser()
    const res = await request(app)
      .get('/api/quiz/attempts/not-an-objectid')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  test('review other user attempt returns 404 (locked behavior)', async () => {
    const owner = await createUser({ username: 'owner_user', email: 'owner@example.com' })
    const viewer = await createUser({ username: 'viewer_user', email: 'viewer@example.com' })
    const answer = await buildAnswer({ selected: 'A', correct: 'A' })
    const attempt = await createAttempt({
      userId: owner.user._id,
      score: 1,
      totalQuestions: 1,
      answers: [answer]
    })

    const res = await request(app)
      .get(`/api/quiz/attempts/${attempt._id}`)
      .set('Authorization', `Bearer ${viewer.token}`)

    expect(res.status).toBe(404)
    expect(res.body.success).toBe(false)
  })

  test('leaderboard keeps best score per user and tie sorted by earlier submission', async () => {
    const amy = await createUser({ username: 'amy', email: 'amy@example.com' })
    const jack = await createUser({ username: 'jack', email: 'jack@example.com' })
    const john = await createUser({ username: 'john', email: 'john@example.com' })

    const answer = await buildAnswer({ selected: 'A', correct: 'A' })
    const base = new Date('2026-05-01T00:00:00.000Z').getTime()
    await createAttempt({
      userId: jack.user._id,
      score: 10,
      totalQuestions: 10,
      answers: [answer],
      createdAt: new Date(base + 20_000)
    })
    await createAttempt({
      userId: amy.user._id,
      score: 10,
      totalQuestions: 10,
      answers: [answer],
      createdAt: new Date(base + 10_000)
    })
    await createAttempt({
      userId: john.user._id,
      score: 9,
      totalQuestions: 10,
      answers: [answer],
      createdAt: new Date(base + 5_000)
    })
    await createAttempt({
      userId: john.user._id,
      score: 8,
      totalQuestions: 10,
      answers: [answer],
      createdAt: new Date(base + 1_000)
    })

    const res = await request(app)
      .get('/api/quiz/leaderboard')
      .set('Authorization', `Bearer ${amy.token}`)

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.items.map((x) => x.username)).toEqual(['amy', 'jack', 'john'])
    expect(res.body.data.items.map((x) => x.rank)).toEqual([1, 2, 3])
    expect(res.body.data.items).toHaveLength(3)
    expect(
      res.body.data.items.every((row) => mongoose.Types.ObjectId.isValid(row.userId))
    ).toBe(true)
  })
})

