async function loadCart() {
  const container = document.getElementById('cart-container');
  const alertContainer = document.getElementById('alert-container');

  if (!currentUser) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>Please log in</h2>
        <p>You need to be logged in to view your cart.</p>
        <a href="/login.html?redirect=/cart.html" class="btn btn-primary">Login</a>
      </div>
    `;
    return;
  }

  try {
    const data = await apiFetch('/cart');

    if (data.items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h2>Your cart is empty</h2>
          <p>Add some products to get started.</p>
          <a href="/" class="btn btn-primary">Browse Products</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="cart-container">
        <div class="cart-items">
          ${data.items.map((item) => `
            <div class="cart-item" data-id="${item.id}">
              <img src="${item.image}" alt="${item.name}">
              <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p class="cart-item-price">${formatPrice(item.price)} each</p>
              </div>
              <div class="cart-item-actions">
                <input type="number" class="qty-input" value="${item.quantity}" min="1" max="${item.stock}" data-id="${item.id}">
                <button class="btn btn-danger btn-sm remove-btn" data-id="${item.id}">Remove</button>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="cart-summary">
          <h2>Order Summary</h2>
          <div class="summary-row">
            <span>Subtotal</span>
            <span>${formatPrice(data.total)}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div class="summary-row total">
            <span>Total</span>
            <span>${formatPrice(data.total)}</span>
          </div>
          <a href="/checkout.html" class="btn btn-primary btn-block" style="margin-top:1rem;">Proceed to Checkout</a>
        </div>
      </div>
    `;

    attachCartEventListeners();
  } catch (err) {
    showAlert(alertContainer, err.message, 'error');
    container.innerHTML = '';
  }
}

function attachCartEventListeners() {
  document.querySelectorAll('.qty-input').forEach((input) => {
    input.addEventListener('change', async () => {
      const alertContainer = document.getElementById('alert-container');
      try {
        await apiFetch(`/cart/${input.dataset.id}`, {
          method: 'PUT',
          body: JSON.stringify({ quantity: parseInt(input.value) })
        });
        loadCart();
        updateCartBadge();
      } catch (err) {
        showAlert(alertContainer, err.message, 'error');
      }
    });
  });

  document.querySelectorAll('.remove-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const alertContainer = document.getElementById('alert-container');
      try {
        await apiFetch(`/cart/${btn.dataset.id}`, { method: 'DELETE' });
        loadCart();
        updateCartBadge();
      } catch (err) {
        showAlert(alertContainer, err.message, 'error');
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth();
  loadCart();
});
