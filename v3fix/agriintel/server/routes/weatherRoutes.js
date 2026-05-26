const router = require('express').Router()
const ctrl   = require('../controllers/weatherController')
router.post('/current', ctrl.current)
router.post('/chat',    ctrl.chat)
module.exports = router
