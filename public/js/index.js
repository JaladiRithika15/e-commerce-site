let activeCategory = '';
let searchTimeout = null;

function renderProductCard(product) {
  return `
    <article class="product-card">
      <a href="/product.html?id=${product.id}">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </a>
      <div class="product-card-body">
        <span class="product-category">${product.category}</span>
        <h3><a href="/product.html?id=${product.id}">${product.name}</a></h3>
        <p class="product-price">${formatPrice(product.price)}</p>
        <div class="product-card-actions">
          <a href="/product.html?id=${product.id}" class="btn btn-secondary btn-sm">View Details</a>
          <button class="btn btn-primary btn-sm add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
        </div>
      </div>
    </article>
  `;
}

async function loadProducts() {
  const container = document.getElementById('products-container');
  const search = document.getElementById('search-input').value.trim();

  let url = '/products?';
  if (activeCategory) url += `category=${encodeURIComponent(activeCategory)}&`;
  if (search) url += `search=${encodeURIComponent(search)}`;

  try {
    const products = await apiFetch(url);
    if (products.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h2>No products found</h2>
          <p>Try adjusting your search or filter.</p>
        </div>
      `;
      return;
    }
    container.innerHTML = products.map(renderProductCard).join('');
    attachCartListeners();
  } catch (err) {
    container.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function loadCategories() {
  const filter = document.getElementById('category-filter');
  try {
    const categories = await apiFetch('/products/categories');
    filter.innerHTML = `
      <button class="category-btn active" data-category="">All</button>
      ${categories.map((cat) => `
        <button class="category-btn" data-category="${cat}">${cat}</button>
      `).join('')}
    `;

    filter.addEventListener('click', (e) => {
      if (!e.target.classList.contains('category-btn')) return;
      filter.querySelectorAll('.category-btn').forEach((btn) => btn.classList.remove('active'));
      e.target.classList.add('active');
      activeCategory = e.target.dataset.category;
      loadProducts();
    });
  } catch (err) {
    console.error('Failed to load categories:', err);
  }
}

function attachCartListeners() {
  document.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!currentUser) {
        window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
        return;
      }

      const alertContainer = document.getElementById('alert-container');
      try {
        await apiFetch('/cart', {
          method: 'POST',
          body: JSON.stringify({ productId: parseInt(btn.dataset.id), quantity: 1 })
        });
        showAlert(alertContainer, 'Product added to cart!', 'success');
        updateCartBadge();
        setTimeout(() => clearAlert(alertContainer), 3000);
      } catch (err) {
        showAlert(alertContainer, err.message, 'error');
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadCategories();
  loadProducts();

  document.getElementById('search-input').addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(loadProducts, 300);
  });
});
