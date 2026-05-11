const express = require('express')
const path = require('path')
const {
  createUser,
  getDashboard,
  getDepartments,
  getGroups,
  getLogs,
  getUsers,
  markUserDeleted,
  updateUser
} = require('./excelStore')

const app = express()
const PORT = process.env.PORT || 4000

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  if (req.method === 'OPTIONS') {
    res.sendStatus(204)
    return
  }
  next()
})
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'BroadRiver' })
})

app.get('/api/dashboard', (_req, res) => {
  res.json(getDashboard())
})

app.get('/api/users', (_req, res) => {
  res.json(getUsers())
})

app.get('/api/groups', (_req, res) => {
  res.json(getGroups())
})

app.get('/api/departments', (_req, res) => {
  res.json(getDepartments())
})

app.get('/api/logs', (_req, res) => {
  res.json(getLogs())
})

app.post('/api/users', (req, res, next) => {
  try {
    res.status(201).json(createUser(req.body))
  } catch (error) {
    next(error)
  }
})

app.put('/api/users/:email', (req, res, next) => {
  try {
    res.json(updateUser(req.params.email, req.body))
  } catch (error) {
    next(error)
  }
})

app.delete('/api/users/:email', (req, res, next) => {
  try {
    res.json(markUserDeleted(req.params.email))
  } catch (error) {
    next(error)
  }
})

app.use(express.static(path.join(__dirname, '../client/dist')))

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'))
})

app.use((error, _req, res, _next) => {
  const statusCode = error.statusCode || 500
  res.status(statusCode).json({
    message: error.message || 'Unexpected BroadRiver server error.'
  })
})

app.listen(PORT, () => {
  console.log(`BroadRiver API running at http://localhost:${PORT}`)
})
