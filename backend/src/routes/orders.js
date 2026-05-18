const { Router } = require('express');
const { createOrder, getOrderById, listOrders } = require('../services/orderService');

const router = Router();

router.post('/', (req, res) => {
  try {
    const { lines } = req.body ?? {};
    const order = createOrder(lines);
    res.status(201).json({ order });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({
      error: status === 500 ? 'Failed to place order' : err.message,
    });
  }
});

router.get('/', (_req, res) => {
  res.json({ orders: listOrders() });
});

router.get('/:orderId', (req, res) => {
  const order = getOrderById(req.params.orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json({ order });
});

module.exports = router;
