const express = require('express');
const { withDb, queryDb, nextId } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

function getCartItems(userId) {
  return queryDb((data) => {
    return data.cartItems
      .filter((ci) => ci.user_id === userId)
      .map((ci) => {
        const product = data.products.find((p) => p.id === ci.product_id);
        if (!product) return null;
        return {
          id: ci.id,
          quantity: ci.quantity,
          product_id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          stock: product.stock
        };
      })
      .filter(Boolean);
  });
}

function cartResponse(userId) {
  const items = getCartItems(userId);
  const total = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
  return { items, total };
}

router.get('/', (req, res) => {
  res.json(cartResponse(req.session.userId));
});

router.post('/', (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const userId = req.session.userId;

  if (!productId || quantity < 1) {
    return res.status(400).json({ error: 'Valid product ID and quantity required' });
  }

  const product = queryDb((data) => data.products.find((p) => p.id === parseInt(productId)));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const existing = queryDb((data) =>
    data.cartItems.find((ci) => ci.user_id === userId && ci.product_id === product.id)
  );

  const newQty = existing ? existing.quantity + quantity : quantity;

  if (newQty > product.stock) {
    return res.status(400).json({ error: 'Not enough stock available' });
  }

  withDb((data) => {
    const item = data.cartItems.find((ci) => ci.user_id === userId && ci.product_id === product.id);
    if (item) {
      item.quantity = newQty;
    } else {
      data.cartItems.push({
        id: nextId(data, 'cartItems'),
        user_id: userId,
        product_id: product.id,
        quantity
      });
    }
  });

  res.json(cartResponse(userId));
});

router.put('/:id', (req, res) => {
  const { quantity } = req.body;
  const cartItemId = parseInt(req.params.id);
  const userId = req.session.userId;

  if (!quantity || quantity < 1) {
    return res.status(400).json({ error: 'Quantity must be at least 1' });
  }

  const item = queryDb((data) => {
    const ci = data.cartItems.find((c) => c.id === cartItemId && c.user_id === userId);
    if (!ci) return null;
    const product = data.products.find((p) => p.id === ci.product_id);
    return { ci, product };
  });

  if (!item) {
    return res.status(404).json({ error: 'Cart item not found' });
  }

  if (quantity > item.product.stock) {
    return res.status(400).json({ error: 'Not enough stock available' });
  }

  withDb((data) => {
    const ci = data.cartItems.find((c) => c.id === cartItemId);
    if (ci) ci.quantity = quantity;
  });

  res.json(cartResponse(userId));
});

router.delete('/:id', (req, res) => {
  const cartItemId = parseInt(req.params.id);
  const userId = req.session.userId;

  const removed = withDb((data) => {
    const index = data.cartItems.findIndex((c) => c.id === cartItemId && c.user_id === userId);
    if (index === -1) return false;
    data.cartItems.splice(index, 1);
    return true;
  });

  if (!removed) {
    return res.status(404).json({ error: 'Cart item not found' });
  }

  res.json(cartResponse(userId));
});

router.delete('/', (req, res) => {
  withDb((data) => {
    data.cartItems = data.cartItems.filter((ci) => ci.user_id !== req.session.userId);
  });
  res.json({ items: [], total: 0 });
});

module.exports = router;
