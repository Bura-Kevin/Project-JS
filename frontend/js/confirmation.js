// confirmation.js - Page de confirmation de commande

const orderIdEl = document.getElementById('order-id');
const orderTotalEl = document.getElementById('order-total');
const cartBadge = document.getElementById('cart-badge');

function formatPrice(priceInCents) {
  return (priceInCents / 100).toFixed(2).replace('.', ',') + ' €';
}

function getCart() {
  var cart = localStorage.getItem('orinoco-cart');
  return cart ? JSON.parse(cart) : [];
}

function updateCartBadge() {
  var cart = getCart();
  cartBadge.textContent = cart.reduce(function(s, i) { return s + (i.quantity || 1); }, 0);
}

function displayConfirmation() {
  var orderDataStr = localStorage.getItem('orinoco-order');

  if (!orderDataStr) {
    orderIdEl.textContent = 'Commande introuvable';
    orderTotalEl.textContent = '—';
    return;
  }

  var orderData = JSON.parse(orderDataStr);

  orderIdEl.textContent = orderData.orderId || 'Non disponible';

  if (orderData.totalPrice !== undefined) {
    orderTotalEl.textContent = formatPrice(orderData.totalPrice);
  } else {
    orderTotalEl.textContent = '—';
  }

  // Notification email
  var emailNotification = document.getElementById('email-notification');
  var emailDest = document.getElementById('email-dest');
  if (orderData.customerEmail) {
    emailNotification.style.display = 'block';
    emailDest.textContent = orderData.customerEmail;
  }

  localStorage.removeItem('orinoco-order');
}

document.addEventListener('DOMContentLoaded', function() {
  updateCartBadge();
  displayConfirmation();
});
