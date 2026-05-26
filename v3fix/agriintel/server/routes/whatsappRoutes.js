// WhatsApp/Twilio removed from this project
// This file kept to prevent import errors if referenced anywhere
const router = require('express').Router()
router.get('/status', (_, res) => res.json({ status: 'WhatsApp not configured' }))
module.exports = router
