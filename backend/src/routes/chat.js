const { Router } = require('express');
const { parseOrderMessage } = require('../services/orderParser');

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { message, cart } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'message is required' });
    }

    const result = await parseOrderMessage(message, {
      cart: Array.isArray(cart) ? cart : [],
    });

    res.json({
      message: result.message,
      actions: result.actions,
    });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

module.exports = router;
