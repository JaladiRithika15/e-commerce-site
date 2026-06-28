async function loadProduct() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const container = document.getElementById('product-container');
  const alertContainer = document.getElementById('alert-container');

  if (!id) {
    container.innerHTML = '<div class="alert alert-error">Product not found.</div>';
    return;
  }

  try {
    const product = await apiFetch(`/products/${id}`);

    container.innerHTML = `
      <div class="product-detail">
        <div class="product-detail-image">
          <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="product-detail-info">
          <span class="product-category">${product.category}</span>
          <h1>${product.name}</h1>
          <p class="product-price">${formatPrice(product.price)}</p>
          <p class="description">${product.description}</p>
          <p class="stock-info ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
            ${product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
          </p>
          ${product.stock > 0 ? `
            <div class="quantity-selector">
              <label for="quantity">Quantity:</label>
              <input type="number" id="quantity" value="1" min="1" max="${product.stock}">
            </div>
            <button id="add-to-cart" class="btn btn-primary">Add to Cart</button>
          ` : ''}
        </div>
      </div>
    `;

    const addBtn = document.getElementById('add-to-cart');
    if (addBtn) {
      addBtn.addEventListener('click', async () => {
        if (!currentUser) {
          window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
          return;
        }

        const quantity = parseInt(document.getElementById('quantity').value) || 1;

        try {
          await apiFetch('/cart', {
            method: 'POST',
            body: JSON.stringify({ productId: product.id, quantity })
          });
          showAlert(alertContainer, 'Added to cart!', 'success');
          updateCartBadge();
        } catch (err) {
          showAlert(alertContainer, err.message, 'error');
        }
      });
    }
  } catch (err) {
    container.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', loadProduct);
