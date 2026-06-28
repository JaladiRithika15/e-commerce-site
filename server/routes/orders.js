const express = require('express');
const { withDb, queryDb, nextId } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const orders = queryDb((data) =>
    data.orders
      .filter((o) => o.user_id === req.session.userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  );
  res.json(orders);
});

router.get('/:id', (req, res) => {
  const orderId = parseInt(req.params.id);

  const result = queryDb((data) => {
    const order = data.orders.find(
      (o) => o.id === orderId && o.user_id === req.session.userId
    );
    if (!order) return null;

    const items = data.orderItems.filter((oi) => oi.order_id === order.id);
    return { ...order, items };
  });

  if (!result) {
    return res.status(404).json({ error: 'Order not found' });
  }

  res.json(result);
});

router.post('/', (req, res) => {
  const { shippingName, shippingAddress, shippingCity, shippingZip } = req.body;
  const userId = req.session.userId;

  if (!shippingName || !shippingAddress || !shippingCity || !shippingZip) {
    return res.status(400).json({ error: 'All shipping fields are required' });
  }

  const cartItems = queryDb((data) => {
    return data.cartItems
      .filter((ci) => ci.user_id === userId)
      .map((ci) => {
        const product = data.products.find((p) => p.id === ci.product_id);
        if (!product) return null;
        return {
          quantity: ci.quantity,
          product_id: product.id,
          name: product.name,
          price: product.price,
          stock: product.stock
        };
      })
      .filter(Boolean);
  });

  if (cartItems.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  for (const item of cartItems) {
    if (item.quantity > item.stock) {
      return res.status(400).json({
        error: `Not enough stock for ${item.name}. Available: ${item.stock}`
      });
    }
  }

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  try {
    const order = withDb((data) => {
      const orderId = nextId(data, 'orders');

      data.orders.push({
        id: orderId,
        user_id: userId,
        total,
        status: 'pending',
        shipping_name: shippingName,
        shipping_address: shippingAddress,
        shipping_city: shippingCity,
        shipping_zip: shippingZip,
        created_at: new Date().toISOString()
      });

      for (const item of cartItems) {
        data.orderItems.push({
          id: nextId(data, 'orderItems'),
          order_id: orderId,
          product_id: item.product_id,
          product_name: item.name,
          price: item.price,
          quantity: item.quantity
        });

        const product = data.products.find((p) => p.id === item.product_id);
        if (product) product.stock -= item.quantity;
      }

      data.cartItems = data.cartItems.filter((ci) => ci.user_id !== userId);

      const savedOrder = data.orders.find((o) => o.id === orderId);
      const items = data.orderItems.filter((oi) => oi.order_id === orderId);
      return { ...savedOrder, items };
    });

    res.status(201).json(order);
  } catch {
    res.status(500).json({ error: 'Failed to process order' });
  }
});

module.exports = router;
