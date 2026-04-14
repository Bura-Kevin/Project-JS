// product.js - Page détail d'un produit

const API_BASE_URL = 'http://localhost:3000/api';

const CATEGORY_CONFIG = {
  cameras:   { apiPath: 'cameras',   optionField: 'lenses',  optionLabel: 'Objectif' },
  teddies:   { apiPath: 'teddies',   optionField: 'colors',  optionLabel: 'Couleur' },
  furniture: { apiPath: 'furniture', optionField: 'varnish', optionLabel: 'Vernis' }
};

const loader = document.getElementById('loader');
const errorMessage = document.getElementById('error-message');
const productDetail = document.getElementById('product-detail');
const productImage = document.getElementById('product-image');
const productName = document.getElementById('product-name');
const productPrice = document.getElementById('product-price');
const productDescription = document.getElementById('product-description');
const optionLabel = document.getElementById('option-label');
const productOption = document.getElementById('product-option');
const productQuantity = document.getElementById('product-quantity');
const qtyMinus = document.getElementById('qty-minus');
const qtyPlus = document.getElementById('qty-plus');
const addToCartBtn = document.getElementById('add-to-cart-btn');
const addConfirmation = document.getElementById('add-confirmation');
const cartBadge = document.getElementById('cart-badge');

let currentProduct = null;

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

function getUrlParams() {
  return new URLSearchParams(window.location.search);
}

// Appel API pour récupérer un produit (Promesse)
function fetchProduct(id, category) {
  var config = CATEGORY_CONFIG[category];
  var url = API_BASE_URL + '/' + config.apiPath + '/' + id;

  return fetch(url)
    .then(function(response) {
      if (!response.ok) throw new Error('Produit non trouvé');
      return response.json();
    })
    .then(function(product) {
      return {
        id: product._id,
        name: product.name,
        price: product.price,
        description: product.description,
        imageUrl: product.imageUrl,
        options: product[config.optionField] || [],
        category: category,
        optionLabel: config.optionLabel
      };
    });
}

// Affiche le produit dans la page
function displayProduct(product) {
  productImage.src = product.imageUrl;
  productImage.alt = product.name;
  productName.textContent = product.name;
  productPrice.textContent = formatPrice(product.price);
  productDescription.textContent = product.description;
  optionLabel.textContent = product.optionLabel + ' :';

  // Options de personnalisation (locales, non envoyées au serveur)
  productOption.innerHTML = '';
  if (product.options && product.options.length > 0) {
    product.options.forEach(function(opt) {
      var el = document.createElement('option');
      el.value = opt;
      el.textContent = opt;
      productOption.appendChild(el);
    });
  } else {
    document.getElementById('customization-section').style.display = 'none';
  }

  loader.style.display = 'none';
  productDetail.style.display = 'grid';
}

// Ajout au panier (localStorage)
function addToCart() {
  if (!currentProduct) return;

  var quantity = parseInt(productQuantity.value, 10);
  if (isNaN(quantity) || quantity < 1) quantity = 1;
  if (quantity > 10) quantity = 10;

  var selectedOption = productOption.value || '';
  var cart = getCart();

  // Vérifier si le même produit avec la même option existe déjà
  var idx = cart.findIndex(function(item) {
    return item.id === currentProduct.id && item.selectedOption === selectedOption;
  });

  if (idx !== -1) {
    cart[idx].quantity += quantity;
    if (cart[idx].quantity > 10) cart[idx].quantity = 10;
  } else {
    cart.push({
      id: currentProduct.id,
      name: currentProduct.name,
      price: currentProduct.price,
      imageUrl: currentProduct.imageUrl,
      category: currentProduct.category,
      selectedOption: selectedOption, // option locale uniquement
      quantity: quantity
    });
  }

  saveCart(cart);
  updateCartBadge();

  addConfirmation.style.display = 'block';
  setTimeout(function() { addConfirmation.style.display = 'none'; }, 3000);
}

function initQuantityControls() {
  qtyMinus.addEventListener('click', function() {
    var val = parseInt(productQuantity.value, 10);
    if (val > 1) productQuantity.value = val - 1;
  });
  qtyPlus.addEventListener('click', function() {
    var val = parseInt(productQuantity.value, 10);
    if (val < 10) productQuantity.value = val + 1;
  });
  productQuantity.addEventListener('change', function() {
    var val = parseInt(productQuantity.value, 10);
    if (isNaN(val) || val < 1) productQuantity.value = 1;
    if (val > 10) productQuantity.value = 10;
  });
}

document.addEventListener('DOMContentLoaded', function() {
  updateCartBadge();
  initQuantityControls();

  var params = getUrlParams();
  var productId = params.get('id');
  var category = params.get('category');

  if (!productId || !category || !CATEGORY_CONFIG[category]) {
    loader.style.display = 'none';
    errorMessage.style.display = 'block';
    return;
  }

  fetchProduct(productId, category)
    .then(function(product) {
      currentProduct = product;
      displayProduct(product);
    })
    .catch(function(error) {
      console.error('Erreur:', error);
      loader.style.display = 'none';
      errorMessage.style.display = 'block';
    });

  addToCartBtn.addEventListener('click', addToCart);
});
