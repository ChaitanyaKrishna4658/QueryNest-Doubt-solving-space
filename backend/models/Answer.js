const mongoose = require('mongoose')

const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    answeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    body: { type: String, required: true, trim: true },
    source: { type: String, enum: ['faculty', 'auto'], default: 'faculty' },
    needsClarification: { type: Boolean, default: false },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Answer', answerSchema)
