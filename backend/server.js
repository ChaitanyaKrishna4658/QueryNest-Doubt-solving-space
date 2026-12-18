const path = require('path')

require('dotenv').config({
  path: path.join(__dirname, '.env')
})

console.log('AI API KEY LOADED:', Boolean(process.env.AI_API_KEY))

const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const questionRoutes = require('./routes/questionRoutes')

const app = express()

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }))
app.use(express.json())

const PORT = process.env.PORT || 5000

// Welcome API
app.get('/', (req, res) => {
  res.send('Welcome to QueryNest Backend!')
})

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'QueryNest API is working!',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/questions', questionRoutes)

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Server error' })
})

// Start server after database connection
const startServer = async () => {
  await connectDB()

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
  })
}

startServer()
