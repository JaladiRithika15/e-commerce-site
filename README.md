# ShopHub - E-Commerce Site

A full-stack e-commerce application with product listings, shopping cart, user authentication, and order processing.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Express.js (Node.js)
- **Database:** JSON file (no native dependencies)

## Features

- Product listings with search and category filters
- Product detail pages
- User registration and login
- Shopping cart (add, update, remove items)
- Checkout and order processing
- Order history

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)

### Installation

```bash
npm install
```

### Run the Server

```bash
npm start
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

For development with auto-reload:

```bash
npm run dev
```

## Usage

1. Browse products on the home page
2. Register an account or log in
3. Add items to your cart
4. Proceed to checkout and place an order
5. View your order history on the Orders page

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Current user |
| GET | `/api/products` | List products |
| GET | `/api/products/:id` | Product details |
| GET | `/api/cart` | Get cart |
| POST | `/api/cart` | Add to cart |
| PUT | `/api/cart/:id` | Update quantity |
| DELETE | `/api/cart/:id` | Remove item |
| POST | `/api/orders` | Place order |
| GET | `/api/orders` | List orders |
