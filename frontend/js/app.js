// app.js - Page d'accueil / Liste des produits

const API_BASE_URL = 'http://localhost:3000/api';

const PRODUCT_ENDPOINTS = [
  { url: `${API_BASE_URL}/cameras`, category: 'cameras', label: 'Caméra', optionField: 'lenses' },
  { url: `${API_BASE_URL}/teddies`, category: 'teddies', label: 'Peluche', optionField: 'colors' },
  { url: `${API_BASE_URL}/furniture`, category: 'furniture', label: 'Meuble', optionField: 'varnish' }
];

const productsGrid = document.getElementById('products-grid');
const loader = document.getElementById('loader');
const errorMessage = document.getElementById('error-message');
const cartBadge = document.getElementById('cart-badge');

let allProducts = [];
let currentCategory = 'all';

function formatPrice(priceInCents) {
  return (priceInCents / 100).toFixed(2).replace('.', ',') + ' €';
}

function getCart() {
  const cart = localStorage.getItem('orinoco-cart');
  return cart ? JSON.parse(cart) : [];
}

function updateCartBadge() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  cartBadge.textContent = total;
}

// Récupère les produits d'une catégorie via l'API (Promesse)
function fetchProductsByCategory(endpoint) {
  return fetch(endpoint.url)
    .then(function(response) {
      if (!response.ok) throw new Error('Erreur HTTP ' + response.status);
      return response.json();
    })
    .then(function(products) {
      return products.map(function(product) {
        return {
          id: product._id,
          name: product.name,
          price: product.price,
          description: product.description,
          imageUrl: product.imageUrl,
          options: product[endpoint.optionField] || [],
          category: endpoint.category,
          categoryLabel: endpoint.label,
          optionField: endpoint.optionField
        };
      });
    });
}

// Charge tous les produits des 3 catégories en parallèle avec Promise.all
function loadAllProducts() {
  loader.style.display = 'block';
  errorMessage.style.display = 'none';
  productsGrid.innerHTML = '';

  var fetchPromises = PRODUCT_ENDPOINTS.map(function(endpoint) {
    return fetchProductsByCategory(endpoint);
  });

  Promise.all(fetchPromises)
    .then(function(results) {
      allProducts = [];
      results.forEach(function(categoryProducts) {
        allProducts = allProducts.concat(categoryProducts);
      });
      loader.style.display = 'none';
      displayProducts(allProducts);
    })
    .catch(function(error) {
      console.error('Erreur chargement produits:', error);
      loader.style.display = 'none';
      errorMessage.style.display = 'block';
    });
}

// Génère et affiche les cartes produits dans la grille
function displayProducts(products) {
  productsGrid.innerHTML = '';

  if (products.length === 0) {
    productsGrid.innerHTML = '<p style="text-align:center; color:#999; grid-column:1/-1;">Aucun produit trouvé.</p>';
    return;
  }

  products.forEach(function(product, index) {
    var card = document.createElement('article');
    card.className = 'product-card';
    card.id = 'product-card-' + product.id;
    card.style.animationDelay = (index * 0.05) + 's';
    card.style.animation = 'fadeInUp 0.4s ease forwards';
    card.style.opacity = '0';

    card.innerHTML =
      '<div class="product-card-image-wrapper">' +
        '<img src="' + product.imageUrl + '" alt="' + product.name + '" class="product-card-image" loading="lazy">' +
        '<span class="product-card-category">' + product.categoryLabel + '</span>' +
      '</div>' +
      '<div class="product-card-body">' +
        '<h2 class="product-card-name">' + product.name + '</h2>' +
        '<p class="product-card-description">' + product.description + '</p>' +
        '<div class="product-card-footer">' +
          '<span class="product-card-price">' + formatPrice(product.price) + '</span>' +
          '<span class="product-card-btn">Détail →</span>' +
        '</div>' +
      '</div>';

    card.addEventListener('click', function() {
      window.location.href = 'product.html?id=' + product.id + '&category=' + product.category;
    });

    productsGrid.appendChild(card);
  });
}

// Filtre par catégorie
function filterProducts(category) {
  currentCategory = category;
  if (category === 'all') {
    displayProducts(allProducts);
  } else {
    displayProducts(allProducts.filter(function(p) { return p.category === category; }));
  }
}

// Gestion des boutons de filtre
function initFilterButtons() {
  var buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach(function(btn) {
    btn.addEventListener('click', function() {
      buttons.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      filterProducts(btn.getAttribute('data-category'));
    });
  });
}

document.addEventListener('DOMContentLoaded', function() {
  updateCartBadge();
  initFilterButtons();
  loadAllProducts();
});
