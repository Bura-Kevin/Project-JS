// cart.js - Page panier et commande

const API_BASE_URL = 'http://localhost:3000/api';

const ORDER_ENDPOINTS = {
  cameras:   API_BASE_URL + '/cameras/order',
  teddies:   API_BASE_URL + '/teddies/order',
  furniture: API_BASE_URL + '/furniture/order'
};

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const emptyCart = document.getElementById('empty-cart');
const cartContent = document.getElementById('cart-content');
const cartItems = document.getElementById('cart-items');
const totalItemsEl = document.getElementById('total-items');
const totalPriceEl = document.getElementById('total-price');
const orderForm = document.getElementById('order-form');
const formGlobalError = document.getElementById('form-global-error');
const cartBadge = document.getElementById('cart-badge');

function formatPrice(priceInCents) {
  return (priceInCents / 100).toFixed(2).replace('.', ',') + ' €';
}

function getCart() {
  var cart = localStorage.getItem('orinoco-cart');
  return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
  localStorage.setItem('orinoco-cart', JSON.stringify(cart));
}

function updateCartBadge() {
  var cart = getCart();
  cartBadge.textContent = cart.reduce(function(s, i) { return s + (i.quantity || 1); }, 0);
}

// Affichage du panier
function displayCart() {
  var cart = getCart();

  if (cart.length === 0) {
    emptyCart.style.display = 'block';
    cartContent.style.display = 'none';
    return;
  }

  emptyCart.style.display = 'none';
  cartContent.style.display = 'flex';
  cartItems.innerHTML = '';

  var totalPrice = 0;
  var totalQuantity = 0;

  cart.forEach(function(item, index) {
    var itemTotal = item.price * (item.quantity || 1);
    totalPrice += itemTotal;
    totalQuantity += item.quantity || 1;

    var el = document.createElement('div');
    el.className = 'cart-item';
    el.id = 'cart-item-' + index;

    el.innerHTML =
      '<img src="' + item.imageUrl + '" alt="' + item.name + '" class="cart-item-image">' +
      '<div class="cart-item-info">' +
        '<span class="cart-item-name">' + item.name + '</span>' +
        (item.selectedOption ? '<span class="cart-item-option">Option : ' + item.selectedOption + '</span>' : '') +
        '<span class="cart-item-qty">Qté : ' + (item.quantity || 1) + '</span>' +
      '</div>' +
      '<span class="cart-item-price">' + formatPrice(itemTotal) + '</span>' +
      '<button class="cart-item-remove" title="Supprimer" data-index="' + index + '">✕</button>';

    cartItems.appendChild(el);
  });

  totalItemsEl.textContent = totalQuantity;
  totalPriceEl.textContent = formatPrice(totalPrice);
  initRemoveButtons();
}

function initRemoveButtons() {
  document.querySelectorAll('.cart-item-remove').forEach(function(btn) {
    btn.addEventListener('click', function() {
      removeFromCart(parseInt(btn.getAttribute('data-index'), 10));
    });
  });
}

function removeFromCart(index) {
  var cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  updateCartBadge();
  displayCart();
}

// Validation du formulaire de commande
// Vérifie que firstName, lastName, address, city et email sont des strings valides
function validateForm() {
  var isValid = true;
  var firstName = document.getElementById('firstName').value.trim();
  var lastName = document.getElementById('lastName').value.trim();
  var address = document.getElementById('address').value.trim();
  var city = document.getElementById('city').value.trim();
  var email = document.getElementById('email').value.trim();

  clearAllErrors();

  if (typeof firstName !== 'string' || firstName === '') {
    showFieldError('firstName', 'Le prénom est obligatoire.');
    isValid = false;
  } else if (firstName.length < 2) {
    showFieldError('firstName', 'Minimum 2 caractères.');
    isValid = false;
  }

  if (typeof lastName !== 'string' || lastName === '') {
    showFieldError('lastName', 'Le nom est obligatoire.');
    isValid = false;
  } else if (lastName.length < 2) {
    showFieldError('lastName', 'Minimum 2 caractères.');
    isValid = false;
  }

  if (typeof address !== 'string' || address === '') {
    showFieldError('address', 'L\'adresse est obligatoire.');
    isValid = false;
  } else if (address.length < 5) {
    showFieldError('address', 'Minimum 5 caractères.');
    isValid = false;
  }

  if (typeof city !== 'string' || city === '') {
    showFieldError('city', 'La ville est obligatoire.');
    isValid = false;
  } else if (city.length < 2) {
    showFieldError('city', 'Minimum 2 caractères.');
    isValid = false;
  }

  if (typeof email !== 'string' || email === '') {
    showFieldError('email', 'L\'email est obligatoire.');
    isValid = false;
  } else if (!EMAIL_REGEX.test(email)) {
    showFieldError('email', 'Format email invalide.');
    isValid = false;
  }

  if (!isValid) {
    formGlobalError.style.display = 'block';
    return null;
  }

  formGlobalError.style.display = 'none';
  return {
    firstName: String(firstName),
    lastName: String(lastName),
    address: String(address),
    city: String(city),
    email: String(email)
  };
}

function showFieldError(fieldId, message) {
  var err = document.getElementById('error-' + fieldId);
  var input = document.getElementById(fieldId);
  if (err) err.textContent = message;
  if (input) input.classList.add('input-error');
}

function clearAllErrors() {
  ['firstName', 'lastName', 'address', 'city', 'email'].forEach(function(id) {
    var err = document.getElementById('error-' + id);
    var input = document.getElementById(id);
    if (err) err.textContent = '';
    if (input) input.classList.remove('input-error');
  });
  formGlobalError.style.display = 'none';
}

// Prépare le tableau de product_ids (array de strings)
function prepareProductIds(cart) {
  var ids = [];
  cart.forEach(function(item) {
    for (var i = 0; i < (item.quantity || 1); i++) {
      ids.push(String(item.id));
    }
  });
  return ids;
}

// Validation du payload avant envoi au serveur
function validatePayload(contact, products) {
  if (!contact || typeof contact !== 'object') return false;
  if (typeof contact.firstName !== 'string' || contact.firstName === '') return false;
  if (typeof contact.lastName !== 'string' || contact.lastName === '') return false;
  if (typeof contact.address !== 'string' || contact.address === '') return false;
  if (typeof contact.city !== 'string' || contact.city === '') return false;
  if (typeof contact.email !== 'string' || contact.email === '') return false;
  if (!Array.isArray(products) || products.length === 0) return false;
  for (var i = 0; i < products.length; i++) {
    if (typeof products[i] !== 'string') return false;
  }
  return true;
}

// Envoi de la commande via POST (Promesse)
function submitOrder(contact, productIds) {
  var cart = getCart();
  var category = cart[0].category;
  var orderUrl = ORDER_ENDPOINTS[category];
  var payload = { contact: contact, products: productIds };

  var orderBtn = document.getElementById('order-btn');
  orderBtn.disabled = true;
  orderBtn.textContent = 'Envoi en cours...';

  fetch(orderUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
    .then(function(response) {
      if (!response.ok) throw new Error('Erreur serveur : ' + response.status);
      return response.json();
    })
    .then(function(data) {
      var orderData = {
        orderId: data.orderId,
        totalPrice: calculateTotalPrice(cart),
        customerEmail: contact.email
      };
      localStorage.setItem('orinoco-order', JSON.stringify(orderData));
      localStorage.removeItem('orinoco-cart');
      window.location.href = 'confirmation.html';
    })
    .catch(function(error) {
      console.error('Erreur commande:', error);
      orderBtn.disabled = false;
      orderBtn.textContent = 'Passer la commande';
      formGlobalError.textContent = 'Erreur lors de l\'envoi. Veuillez réessayer.';
      formGlobalError.style.display = 'block';
    });
}

function calculateTotalPrice(cart) {
  return cart.reduce(function(total, item) {
    return total + (item.price * (item.quantity || 1));
  }, 0);
}

function handleFormSubmit(event) {
  event.preventDefault();

  var contact = validateForm();
  if (!contact) return;

  var cart = getCart();
  var productIds = prepareProductIds(cart);

  if (!validatePayload(contact, productIds)) {
    formGlobalError.textContent = 'Erreur de validation. Vérifiez votre panier.';
    formGlobalError.style.display = 'block';
    return;
  }

  submitOrder(contact, productIds);
}

document.addEventListener('DOMContentLoaded', function() {
  updateCartBadge();
  displayCart();
  orderForm.addEventListener('submit', handleFormSubmit);
});
