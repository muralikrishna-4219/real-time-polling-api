require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { initializeWebSocket } = require('./websocket');

const usersRoutes = require('./routes/users');
const pollsRoutes = require('./routes/polls');
const votesRoutes = require('./routes/votes');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

initializeWebSocket(server);

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

app.use('/users', usersRoutes);
app.use('/polls', pollsRoutes);
app.use('/polls', votesRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Real-time polling API is running' });
});

app.get('/', (req, res) => {
  res.json({
    message: 'Real-time Polling API',
    version: '1.0.0',
    endpoints: {
      'POST /users': 'Create user',
      'GET /users/:id': 'Get user',
      'POST /polls': 'Create poll',
      'GET /polls/:pollId': 'Get poll',
      'POST /polls/:pollId/vote': 'Cast vote',
      'GET /polls/:pollId/results': 'Get results'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  res.status(500).json({ error: 'Something went wrong!' });
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket server initialized`);
});