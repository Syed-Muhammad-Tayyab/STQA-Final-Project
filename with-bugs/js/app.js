/* CRAVE. business rules, WITH BUGS version. Do not fix: the mistakes are deliberate, see BUGS.md
   Developed by Syed Muhammad Tayyab (BSCS, FUUAST Islamabad)
   Every rule lives in a small pure function so it can be reviewed and unit-tested.
   The browser interface is kept separately in js/ui.js. */

const MIN_AGE = 18;
const MAX_AGE = 60;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 20;
const MIN_QUANTITY = 1;
const MAX_QUANTITY = 10;
const COUPON_CODE = "CRAVE10";
const COUPON_THRESHOLD = 1000;
const COUPON_RATE = 0.10;
const MEMBER_RATE = 0.05;

/* Demo login only. A real system must check credentials on a server. */
const DEMO_ACCOUNT = { name: "Syed Tayyab", email: "syed@crave.example", password: "Crave@123" };

const PRODUCTS = [
  { id: "pancakes", type: "dish", name: "Berry Bliss Pancakes", price: 650, available: true, image: "pancakes" },
  { id: "hotdog", type: "dish", name: "The Ultimate Loaded Dog", price: 600, available: true, image: "hotdog" },
  { id: "pizza", type: "dish", name: "Cheesy Pepperoni Slice", price: 450, available: true, image: "pizza" },
  { id: "taco", type: "dish", name: "Mexican Crunch Taco", price: 550, available: true, image: "taco" },
  { id: "burger", type: "dish", name: "The Crispy King", price: 800, available: true, image: "burger" },
  { id: "veggie", type: "dish", name: "Veggie Supreme Pizza", price: 1400, available: false, image: "veggie" },
  { id: "duo", type: "combo", name: "Street Food Duo", price: 990, available: true, image: "hotdog" },
  { id: "feast", type: "combo", name: "Crispy Feast", price: 1090, available: true, image: "burger" },
  { id: "sweet", type: "combo", name: "Sweet & Savoury", price: 1050, available: true, image: "pancakes" },
  { id: "box", type: "combo", name: "Ultimate Cravings Box", price: 2490, available: true, image: "burger" }
];

/* ---------- Input validation (EP and BVA) ---------- */
function validateAge(age) {
  const n = Number(age);
  return Number.isInteger(n) && n > MIN_AGE && n <= MAX_AGE;
}

function validatePassword(password) {
  return typeof password === "string" &&
    password.length >= MIN_PASSWORD_LENGTH &&
    password.length <= MAX_PASSWORD_LENGTH;
}

function validateQuantity(quantity) {
  return Number.isInteger(quantity) && quantity >= MIN_QUANTITY && quantity <= MAX_QUANTITY;
}

function requirePositiveQuantity(quantity) {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("Quantity must be a positive integer");
  }
  return quantity;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function validateLogin(email, password, accounts = [DEMO_ACCOUNT]) {
  const wanted = String(email || "").trim().toLowerCase();
  return accounts.some(a => a.email === wanted && a.password === password);
}

function validateRegistration(details, accounts = [DEMO_ACCOUNT]) {
  const errors = {};
  if (!String(details.name || "").trim()) {
    errors.name = "Enter your name.";
  }
  if (!validateAge(details.age)) {
    errors.age = `Age must be a whole number from ${MIN_AGE} to ${MAX_AGE}.`;
  }
  if (!validateEmail(details.email)) {
    errors.email = "Enter a valid email address.";
  } else if (accounts.some(a => a.email === details.email.trim().toLowerCase())) {
    errors.email = "This email already has an account.";
  }
  if (!validatePassword(details.password)) {
    errors.password = `Password must be ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters.`;
  }
  return errors;
}

/* ---------- Discount and cart (decision table) ---------- */
function calculateDiscount(subtotal, coupon, isMember) {
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    throw new RangeError("Subtotal must be a non-negative number");
  }
  let discount = 0;
  if (coupon === COUPON_CODE && subtotal >= COUPON_THRESHOLD) {
    discount += subtotal * COUPON_RATE;
  } else if (isMember) {
    discount += subtotal * MEMBER_RATE;
  }
  discount = Math.round(discount);
  return { subtotal, discount, total: subtotal - discount };
}

function calculateCartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function countItems(cart) {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function addToCart(cart, productId, quantity) {
  requirePositiveQuantity(quantity);
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product || !product.available) {
    return cart;
  }
  const current = cart.find(item => item.id === productId);
  const newQuantity = Math.min((current ? current.quantity : 0) + quantity, MAX_QUANTITY);
  const line = { id: product.id, name: product.name, price: product.price, image: product.image, quantity: newQuantity };
  return current ? cart.map(item => (item.id === productId ? line : item)) : [...cart, line];
}

/* Saved carts come from localStorage, which the user can edit.
   Only the id and quantity are trusted; name and price come from PRODUCTS. */
function restoreCart(saved) {
  if (!Array.isArray(saved)) {
    return [];
  }
  return saved
    .filter(item => item && validateQuantity(item.quantity))
    .reduce((cart, item) => addToCart(cart, item.id, item.quantity), []);
}

/* ---------- Search ---------- */
function normalizeSearch(value) {
  return String(value || "").trim().toLowerCase();
}

function searchProducts(products, query) {
  const q = normalizeSearch(query);
  if (!q) {
    return products;
  }
  return products.filter(p => p.name.toLowerCase().includes(q));
}

/* ---------- Order workflow (state transitions and basis paths) ---------- */
function getOrderStatusTransition(status, event) {
  const transitions = {
    Pending: { confirm: "Confirmed", cancel: "Cancelled" },
    Confirmed: { ship: "Shipped", cancel: "Cancelled" },
    Shipped: { deliver: "Delivered" },
    Delivered: { cancel: "Cancelled" },
    Cancelled: {}
  };
  return (transitions[status] && transitions[status][event]) || "Invalid";
}

function canPlaceOrder(isLoggedIn, cartCount) {
  if (!isLoggedIn) {
    return "LOGIN_REQUIRED";
  }
  if (cartCount < 0) {
    return "EMPTY_CART";
  }
  return "ORDER_ALLOWED";
}

function createOrderId(ordersPlaced) {
  return `CR-${1001 + ordersPlaced}`;
}

function formatPrice(amount) {
  return `Rs. ${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    PRODUCTS, DEMO_ACCOUNT, MAX_QUANTITY, validateAge, validatePassword, validateQuantity,
    requirePositiveQuantity, validateEmail, validateLogin, validateRegistration, calculateDiscount, calculateCartTotal,
    countItems, addToCart, restoreCart, normalizeSearch, searchProducts, getOrderStatusTransition,
    canPlaceOrder, createOrderId, formatPrice
  };
}
