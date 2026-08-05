const mongoose = require('mongoose')
const { MongoMemoryReplSet } = require('mongodb-memory-server')

let replSet

beforeAll(async () => {
  process.env.NODE_ENV = 'test'
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret'

  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1 }
  })
  process.env.MONGO_URI = replSet.getUri()

  await mongoose.connect(process.env.MONGO_URI)
})

afterEach(async () => {
  const collections = mongoose.connection.collections
  await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})))
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.connection.close()
  if (replSet) {
    await replSet.stop()
  }
})
