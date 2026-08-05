const request = require('supertest')
const { app } = require('../../server')
const { createUser, createQuestion } = require('../fixtures/factories')

describe('Admin routes integration', () => {
  test('admin can list questions with pagination metadata', async () => {
    const { token } = await createUser({ role: 'admin', email: 'admin_list@example.com', username: 'admin_list' })
    await Promise.all(
      Array.from({ length: 3 }, (_, idx) =>
        createQuestion({ questionText: `Admin list question ${idx}` })
      )
    )

    const res = await request(app)
      .get('/api/admin/questions?page=1&pageSize=2')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.items).toHaveLength(2)
    expect(res.body.data.pagination).toEqual(
      expect.objectContaining({
        page: 1,
        pageSize: 2,
        total: 3,
        totalPages: 2,
        hasNext: true,
        hasPrev: false
      })
    )
  })

  test('admin list with invalid pagination returns 400 envelope', async () => {
    const { token } = await createUser({ role: 'admin', email: 'admin_page@example.com', username: 'admin_page' })
    const res = await request(app)
      .get('/api/admin/questions?page=1&pageSize=101')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(400)
    expect(res.body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String)
      })
    )
  })

  test('admin can update question active status', async () => {
    const { token } = await createUser({ role: 'admin', email: 'admin_active@example.com', username: 'admin_active' })
    const question = await createQuestion({ active: true })

    const res = await request(app)
      .patch(`/api/admin/questions/${question._id}/active`)
      .set('Authorization', `Bearer ${token}`)
      .send({ active: false })

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toEqual(
      expect.objectContaining({
        questionId: String(question._id),
        active: false
      })
    )
  })

  test('bulk import success returns inserted count', async () => {
    const { token } = await createUser({ role: 'admin', email: 'admin_bulk@example.com', username: 'admin_bulk' })
    const payload = {
      questions: [
        {
          questionText: 'Bulk one',
          options: ['A', 'B', 'C', 'D'],
          correctAnswer: 'A',
          explanation: 'exp one',
          active: true
        },
        {
          questionText: 'Bulk two',
          options: ['T', 'F', 'X', 'Y'],
          correctAnswer: 'T',
          explanation: 'exp two',
          active: false
        }
      ]
    }

    const res = await request(app)
      .post('/api/admin/questions/bulk-import')
      .set('Authorization', `Bearer ${token}`)
      .send(payload)

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.insertedCount).toBe(2)
  })

  test('bulk import with invalid entry returns 400', async () => {
    const { token } = await createUser({ role: 'admin', email: 'admin_bulk_bad@example.com', username: 'admin_bulk_bad' })
    const res = await request(app)
      .post('/api/admin/questions/bulk-import')
      .set('Authorization', `Bearer ${token}`)
      .send({ questions: [null] })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
    expect(typeof res.body.error).toBe('string')
  })

  test('admin can create, update, then bulk-delete questions', async () => {
    const { token } = await createUser({ role: 'admin', email: 'admin_crud@example.com', username: 'admin_crud' })

    const createRes = await request(app)
      .post('/api/admin/questions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        questions: [
          {
            questionText: 'CRUD question',
            options: ['One', 'Two', 'Three', 'Four'],
            correctAnswer: 'One',
            explanation: 'first version',
            active: true
          }
        ]
      })

    expect(createRes.status).toBe(201)
    expect(createRes.body.success).toBe(true)
    const createdId = createRes.body.data.question[0]._id

    const updateRes = await request(app)
      .put(`/api/admin/questions/${createdId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        questionText: 'CRUD question updated',
        explanation: 'updated explanation'
      })

    expect(updateRes.status).toBe(200)
    expect(updateRes.body.success).toBe(true)
    expect(updateRes.body.data.question.questionText).toBe('CRUD question updated')

    const deleteRes = await request(app)
      .delete('/api/admin/questions/bulk-delete')
      .set('Authorization', `Bearer ${token}`)
      .send({ ids: [createdId] })

    expect(deleteRes.status).toBe(200)
    expect(deleteRes.body.success).toBe(true)
    expect(deleteRes.body.data.deletedCount).toBe(1)
  })
})

