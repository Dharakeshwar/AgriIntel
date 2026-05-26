const router = require('express').Router()
const ctrl   = require('../controllers/diseaseController')
const upload = require('../middleware/upload')

router.post('/analyze', upload.single('image'), ctrl.analyze)
router.post('/chat',    ctrl.chat)

module.exports = router
