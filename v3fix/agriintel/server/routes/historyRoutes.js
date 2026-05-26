const router = require('express').Router()
const ctrl   = require('../controllers/historyController')
router.get('/',         ctrl.getAll)
router.delete('/all',   ctrl.deleteAll)
router.delete('/:id',   ctrl.deleteOne)
module.exports = router
