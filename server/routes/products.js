const express = require('express');
const { queryDb } = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const { category, search } = req.query;

  const products = queryDb((data) => {
    let result = [...data.products];

    if (category) {
      result = result.filter((p) => p.category === category);
    }

    if (search) {
      const term = search.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)
      );
    }

    return result.sort((a, b) => a.name.localeCompare(b.name));
  });

  res.json(products);
});

router.get('/categories', (req, res) => {
  const categories = queryDb((data) => {
    const cats = [...new Set(data.products.map((p) => p.category))];
    return cats.sort();
  });
  res.json(categories);
});

router.get('/:id', (req, res) => {
  const product = queryDb((data) =>
    data.products.find((p) => p.id === parseInt(req.params.id))
  );

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json(product);
});

module.exports = router;
