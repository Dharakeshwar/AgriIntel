const router = require('express').Router()
const ctrl   = require('../controllers/irrigationController')
router.post('/analyze', ctrl.analyze)
router.post('/chat',    ctrl.chat)
module.exports = router
