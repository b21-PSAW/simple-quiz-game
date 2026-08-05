const mongoose = require('mongoose')

const QuestionSnapshotSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true, trim: true },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length >= 2,
        message: 'Options must contain at least 2 items'
      }
    },
    correctAnswer: { type: String, required: true, trim: true },
    explanation: { type: String, required: true, trim: true }
  },
  { _id: false }
)

const AnswerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    questionSnapshot: { type: QuestionSnapshotSchema, required: true },
    selectedAnswer: { type: String, required: true },
    isCorrect: { type: Boolean, required: true }
  },
  { _id: false }
)

const ScoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    score: { type: Number, required: true, min: 0 },
    totalQuestions: { type: Number, required: true, min: 1 },
    answers: {
      type: [AnswerSchema],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length >= 1,
        message: 'Answers must contain at least 1 item'
      }
    },
  },
  {
    timestamps: true,
    versionKey: false
  }
)

module.exports = mongoose.model('Score', ScoreSchema)
