require('dotenv').config();
const express = require('express');
const cors = require('cors');
const menuRouter = require('./routes/menu');
const chatRouter = require('./routes/chat');
const transcribeRouter = require('./routes/transcribe');
const ordersRouter = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    service: 'The Intelligent Bistro API',
    status: 'running',
    endpoints: {
      health: 'GET /health',
      menu: 'GET /api/menu',
      chat: 'POST /api/chat',
      orders: 'POST /api/orders',
    },
    hint: 'Open /health or /api/menu in the browser. Use the Expo app for ordering.',
  });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'intelligent-bistro-api' });
});

app.use('/api/menu', menuRouter);
app.use('/api/chat', chatRouter);
app.use('/api/transcribe', transcribeRouter);
app.use('/api/orders', ordersRouter);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Intelligent Bistro API listening on port ${PORT}`);
  console.log(`  Local:   http://localhost:${PORT}/health`);
  console.log(`  Network: http://<your-pc-ip>:${PORT}/health  (use this IP in mobile/.env on a phone)`);
});
