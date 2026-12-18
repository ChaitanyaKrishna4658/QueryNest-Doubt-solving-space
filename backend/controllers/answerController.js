const Answer = require('../models/Answer')
const Question = require('../models/Question')

const createAnswer = async (req, res) => {
  try {
    const { body } = req.body
    if (!body) return res.status(400).json({ message: 'Answer body is required' })
    const question = await Question.findById(req.params.id)
    if (!question) return res.status(404).json({ message: 'Question not found' })
    const answer = await Answer.create({
      question: question._id,
      answeredBy: req.user._id,
      body,
    })
    const populated = await answer.populate('answeredBy', 'name role')
    res.status(201).json(populated)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const deleteAnswer = async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.answerId)
    if (!answer) return res.status(404).json({ message: 'Answer not found' })
    if (!answer.answeredBy || answer.answeredBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not allowed to delete this answer' })
    }
    await answer.deleteOne()
    res.json({ message: 'Answer deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { createAnswer, deleteAnswer }
