async function loadCheckout() {
  const container = document.getElementById('checkout-container');
  const alertContainer = document.getElementById('alert-container');

  if (!currentUser) {
    window.location.href = '/login.html?redirect=/checkout.html';
    return;
  }

  try {
    const cart = await apiFetch('/cart');

    if (cart.items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h2>Your cart is empty</h2>
          <p>Add products before checking out.</p>
          <a href="/" class="btn btn-primary">Browse Products</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="cart-container">
        <form id="checkout-form" class="checkout-form">
          <h2>Shipping Information</h2>
          <div class="form-group">
            <label for="shippingName">Full Name</label>
            <input type="text" id="shippingName" required>
          </div>
          <div class="form-group">
            <label for="shippingAddress">Address</label>
            <input type="text" id="shippingAddress" required>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="shippingCity">City</label>
              <input type="text" id="shippingCity" required>
            </div>
            <div class="form-group">
              <label for="shippingZip">ZIP Code</label>
              <input type="text" id="shippingZip" required>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block" id="place-order-btn">Place Order</button>
        </form>
        <div class="cart-summary">
          <h2>Order Summary</h2>
          ${cart.items.map((item) => `
            <div class="summary-row">
              <span>${item.name} x${item.quantity}</span>
              <span>${formatPrice(item.price * item.quantity)}</span>
            </div>
          `).join('')}
          <div class="summary-row total">
            <span>Total</span>
            <span>${formatPrice(cart.total)}</span>
          </div>
        </div>
      </div>
    `;

    document.getElementById('checkout-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('place-order-btn');
      btn.disabled = true;
      btn.textContent = 'Processing...';

      try {
        const order = await apiFetch('/orders', {
          method: 'POST',
          body: JSON.stringify({
            shippingName: document.getElementById('shippingName').value,
            shippingAddress: document.getElementById('shippingAddress').value,
            shippingCity: document.getElementById('shippingCity').value,
            shippingZip: document.getElementById('shippingZip').value
          })
        });

        container.innerHTML = `
          <div class="alert alert-success">
            <h2>Order Placed Successfully!</h2>
            <p>Order #${order.id} has been confirmed. Total: ${formatPrice(order.total)}</p>
          </div>
          <div style="display:flex;gap:1rem;margin-top:1rem;">
            <a href="/orders.html" class="btn btn-primary">View Orders</a>
            <a href="/" class="btn btn-secondary">Continue Shopping</a>
          </div>
        `;
        updateCartBadge();
      } catch (err) {
        showAlert(alertContainer, err.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Place Order';
      }
    });
  } catch (err) {
    showAlert(alertContainer, err.message, 'error');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth();
  loadCheckout();
});
