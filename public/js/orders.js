function formatDate(dateStr) {
  return new Date(dateStr + 'Z').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function loadOrders() {
  const container = document.getElementById('orders-container');
  const alertContainer = document.getElementById('alert-container');

  if (!currentUser) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>Please log in</h2>
        <p>You need to be logged in to view your orders.</p>
        <a href="/login.html?redirect=/orders.html" class="btn btn-primary">Login</a>
      </div>
    `;
    return;
  }

  try {
    const orders = await apiFetch('/orders');

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h2>No orders yet</h2>
          <p>When you place an order, it will appear here.</p>
          <a href="/" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    const ordersWithItems = await Promise.all(
      orders.map((order) => apiFetch(`/orders/${order.id}`))
    );

    container.innerHTML = `
      <div class="orders-list">
        ${ordersWithItems.map((order) => `
          <div class="order-card">
            <div class="order-header">
              <div>
                <strong>Order #${order.id}</strong>
                <span style="color:var(--text-muted);margin-left:0.5rem;">${formatDate(order.created_at)}</span>
              </div>
              <div>
                <span class="order-status ${order.status}">${order.status}</span>
                <strong style="margin-left:1rem;">${formatPrice(order.total)}</strong>
              </div>
            </div>
            <p style="color:var(--text-muted);font-size:0.9rem;margin-bottom:0.5rem;">
              Ship to: ${order.shipping_name}, ${order.shipping_address}, ${order.shipping_city} ${order.shipping_zip}
            </p>
            <div class="order-items-list">
              ${order.items.map((item) => `
                <div class="order-item-row">
                  <span>${item.product_name} x${item.quantity}</span>
                  <span>${formatPrice(item.price * item.quantity)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  } catch (err) {
    showAlert(alertContainer, err.message, 'error');
    container.innerHTML = '';
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth();
  loadOrders();
});
