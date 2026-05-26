const History = require('../models/History')

exports.getAll = async (req, res) => {
  try {
    const filter = {}
    if (req.query.type) filter.type = req.query.type
    const items = await History.find(filter).sort({ createdAt: -1 }).limit(100)
    res.json(items)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.deleteOne = async (req, res) => {
  try {
    await History.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.deleteAll = async (req, res) => {
  try {
    await History.deleteMany({})
    res.json({ message: 'All history cleared' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
