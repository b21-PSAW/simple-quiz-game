const express = require('express')
const helmet = require('helmet')
const swaggerUi = require('swagger-ui-express')
const authRoutes = require('./routes/auth.routes')
const adminRoutes = require('./routes/admin.routes')
const quizRoutes = require('./routes/quiz.routes')
const openApiSpec = require('./assignment2.openapi.json')

const createApp = () => {
  const app = express()

  app.use(helmet())
  app.use(express.json())
  app.use(express.urlencoded({ extended: false }))
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec))

  app.use('/api/auth', authRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api/quiz', quizRoutes)

  app.get('/', (req, res) => {
    res.send('API running')
  })

  return app
}

module.exports = {
  createApp
}

