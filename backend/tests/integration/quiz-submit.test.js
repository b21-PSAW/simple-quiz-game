const request = require('supertest')
const { app } = require('../../server')
const { createUser, createQuestion } = require('../fixtures/factories')

const buildAnswersObject = (questions, selector) =>
  questions.reduce((acc, q, idx) => {
    acc[String(q._id)] = selector(q, idx)
    return acc
  }, {})

describe('Quiz submit integration', () => {
  test('submit with fewer than 6 answers returns 400', async () => {
    const { token } = await createUser()
    const questions = await Promise.all(Array.from({ length: 5 }, (_, i) => createQuestion({ questionText: `Q${i}` })))
    const answers = buildAnswersObject(questions, (q) => q.options[0])

    const res = await request(app)
      .post('/api/quiz/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({ answers })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
    expect(res.body.error).toMatch(/between 6 and 10 answers/i)
  })

  test('submit with more than 10 answers returns 400', async () => {
    const { token } = await createUser()
    const questions = await Promise.all(Array.from({ length: 11 }, (_, i) => createQuestion({ questionText: `Q${i}` })))
    const answers = buildAnswersObject(questions, (q) => q.options[0])

    const res = await request(app)
      .post('/api/quiz/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({ answers })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  test('submit invalid selected option returns 400 (client error contract)', async () => {
    const { token } = await createUser()
    const questions = await Promise.all(Array.from({ length: 6 }, (_, i) => createQuestion({ questionText: `Q${i}` })))
    const answers = buildAnswersObject(questions, (q, idx) => (idx === 0 ? 'NOT_AN_OPTION' : q.options[0]))

    const res = await request(app)
      .post('/api/quiz/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({ answers })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
    expect(typeof res.body.error).toBe('string')
  })

  test('submit limiter returns 429 on rapid third submission', async () => {
    const { token } = await createUser()
    const questions = await Promise.all(Array.from({ length: 6 }, (_, i) => createQuestion({ questionText: `Q${i}` })))
    const answers = buildAnswersObject(questions, (q) => q.options[0])

    const first = await request(app)
      .post('/api/quiz/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({ answers })
    const second = await request(app)
      .post('/api/quiz/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({ answers })
    const third = await request(app)
      .post('/api/quiz/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({ answers })

    expect(first.status).toBe(201)
    expect(second.status).toBe(201)
    expect(third.status).toBe(429)
    expect(third.body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String)
      })
    )
  })
})

