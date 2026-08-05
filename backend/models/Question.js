const mongoose = require('mongoose')

const QuestionSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true, trim: true },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length === 4,
        message: 'Options must be an array of exactly 4 items'
      }
    },
    correctAnswer: {
      type: String,
      required: true,
      validate: {
        validator: function (v) {
          return Array.isArray(this.options) && this.options.includes(v)
        },
        message: 'Correct answer must be one of the provided options'
      }
    },
    explanation: { type: String, default: '' },
    active: { type: Boolean, default: false }
  },
  {
    timestamps: true,
    versionKey: false
  }
)

module.exports = mongoose.model('Question', QuestionSchema)
