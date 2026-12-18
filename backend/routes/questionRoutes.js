const express = require('express')
const {
  createQuestion,
  generateAutoAnswer,
  getQuestions,
  getMyQuestions,
  getQuestionById,
  resolveQuestion,
  deleteQuestion,
  updateQuestion,
} = require('../controllers/questionController')
const { createAnswer, deleteAnswer } = require('../controllers/answerController')
const { protect, authorize } = require('../middleware/auth')

const router = express.Router()

router.get('/', getQuestions)
router.get('/mine/list', protect, getMyQuestions)
router.get('/:id', getQuestionById)
router.post('/', protect, createQuestion)
router.post('/:id/answers', protect, authorize('faculty'), createAnswer)
router.post('/:id/auto-answer', protect, generateAutoAnswer)
router.delete('/:id/answers/:answerId', protect, authorize('faculty'), deleteAnswer)
router.patch('/:id/resolve', protect, resolveQuestion)
router.put('/:id', protect, updateQuestion)
router.delete('/:id', protect, deleteQuestion)

module.exports = router
