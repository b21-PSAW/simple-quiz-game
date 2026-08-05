const request = require('supertest')
const { app } = require('../../server')
const { createUser } = require('../fixtures/factories')

describe('Auth and route protection integration', () => {
  test('register success returns success envelope', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'alice',
        email: 'alice@example.com',
        password: 'Password123'
      })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.user.username).toBe('alice')
  })

  test('register duplicate email returns 409 envelope', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'alice2',
        email: 'dupe@example.com',
        password: 'Password123'
      })

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'alice3',
        email: 'dupe@example.com',
        password: 'Password123'
      })

    expect(res.status).toBe(409)
    expect(res.body.success).toBe(false)
    expect(typeof res.body.error).toBe('string')
  })

  test('login success returns token envelope', async () => {
    const { user, password } = await createUser({ email: 'login@example.com', username: 'login_user' })
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password })

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(typeof res.body.data.token).toBe('string')
  })

  test('protected route without token returns 401 envelope', async () => {
    const res = await request(app).get('/api/quiz/attempts')

    expect(res.status).toBe(401)
    expect(res.body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String)
      })
    )
  })

  test('non-admin user on admin route returns 403 envelope', async () => {
    const { token } = await createUser({ role: 'user' })

    const res = await request(app)
      .get('/api/admin/questions')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(403)
    expect(res.body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.any(String)
      })
    )
  })
})

