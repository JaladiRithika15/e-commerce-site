const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'data.json');

const defaultData = {
  users: [],
  products: [],
  cartItems: [],
  orders: [],
  orderItems: [],
  nextIds: { users: 1, products: 1, cartItems: 1, orders: 1, orderItems: 1 }
};

function readDb() {
  if (!fs.existsSync(dbPath)) {
    return structuredClone(defaultData);
  }
  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
}

function writeDb(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function nextId(data, table) {
  const id = data.nextIds[table];
  data.nextIds[table]++;
  return id;
}

function seedProducts(data) {
  if (data.products.length > 0) return;

  const products = [
    {
      name: 'Wireless Headphones',
      description: 'Premium over-ear wireless headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio quality.',
      price: 79.99,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
      category: 'Electronics',
      stock: 50
    },
    {
      name: 'Smart Watch',
      description: 'Feature-rich smartwatch with heart rate monitoring, GPS tracking, sleep analysis, and 7-day battery life.',
      price: 199.99,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
      category: 'Electronics',
      stock: 30
    },
    {
      name: 'Leather Backpack',
      description: 'Handcrafted genuine leather backpack with laptop compartment, multiple pockets, and adjustable straps.',
      price: 89.99,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
      category: 'Accessories',
      stock: 25
    },
    {
      name: 'Running Shoes',
      description: 'Lightweight running shoes with responsive cushioning, breathable mesh upper, and durable rubber outsole.',
      price: 129.99,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
      category: 'Footwear',
      stock: 40
    },
    {
      name: 'Coffee Maker',
      description: 'Programmable drip coffee maker with thermal carafe, brew strength control, and auto shut-off feature.',
      price: 59.99,
      image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400&h=400&fit=crop',
      category: 'Home',
      stock: 20
    },
    {
      name: 'Desk Lamp',
      description: 'Modern LED desk lamp with adjustable brightness, color temperature control, and USB charging port.',
      price: 39.99,
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop',
      category: 'Home',
      stock: 35
    },
    {
      name: 'Bluetooth Speaker',
      description: 'Portable waterproof Bluetooth speaker with 360° sound, 12-hour playtime, and built-in microphone.',
      price: 49.99,
      image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop',
      category: 'Electronics',
      stock: 45
    },
    {
      name: 'Yoga Mat',
      description: 'Non-slip eco-friendly yoga mat with extra cushioning, carrying strap, and alignment markings.',
      price: 29.99,
      image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop',
      category: 'Fitness',
      stock: 60
    }
  ];

  for (const product of products) {
    data.products.push({
      id: nextId(data, 'products'),
      ...product,
      created_at: new Date().toISOString()
    });
  }
}

function initDb() {
  const data = readDb();
  seedProducts(data);
  writeDb(data);
}

function withDb(fn) {
  const data = readDb();
  const result = fn(data);
  writeDb(data);
  return result;
}

function queryDb(fn) {
  const data = readDb();
  return fn(data);
}

module.exports = { initDb, withDb, queryDb, nextId };
