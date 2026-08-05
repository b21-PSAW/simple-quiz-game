const express = require('express')
const adminController = require('../controllers/admin.controller')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireAdmin } = require('../middleware/admin.middleware')

const router = express.Router()

router.use(requireAuth, requireAdmin)

router.post('/questions', adminController.createQuestions)
router.put('/questions/:id', adminController.updateQuestion)
router.delete('/questions/bulk-delete', adminController.deleteQuestions)
router.get('/questions', adminController.getQuestions)
router.patch('/questions/:id/active', adminController.updateQuestionActiveStatus)
router.post('/questions/bulk-import', adminController.bulkImportQuestions)

module.exports = router
