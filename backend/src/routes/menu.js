const { Router } = require('express');
const { getMenu, getItemById } = require('../data/menu');

const router = Router();

router.get('/', (_req, res) => {
  res.json({ items: getMenu() });
});

router.get('/:id', (req, res) => {
  const item = getItemById(req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json({ item });
});

module.exports = router;
