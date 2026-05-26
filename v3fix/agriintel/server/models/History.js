const mongoose = require('mongoose')

const historySchema = new mongoose.Schema({
  type:    { type: String, required: true, enum: ['crop','yield','fertilizer','disease','weather','market','irrigation'] },
  input:   { type: mongoose.Schema.Types.Mixed },
  result:  { type: mongoose.Schema.Types.Mixed },
  summary: { type: String },
  status:  { type: String, default: 'done' },
}, { timestamps: true })

module.exports = mongoose.model('History', historySchema)
