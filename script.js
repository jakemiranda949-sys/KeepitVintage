// Configuration - Update with your Facebook Page Name or Username
const PAGE_USERNAME = "YourFacebookPageUsername"; 

// 1. Dynamic Inventory Array
const products = [
  {
    id: "p1",
    name: "Vintage 90s Nike Center Swoosh Hoodie",
    price: 1850,
    size: "XL",
    measurements: "Pit-to-Pit: 24\" | Length: 28\"",
    condition: "9/10 (Slight fading, no stains)",
    stock: 1,
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=500&q=80"
  },
  {
    id: "p2",
    name: "Chicago Bulls Championship Tee 1998",
    price: 1200,
    size: "L",
    measurements: "Pit-to-Pit: 21.5\" | Length: 27\"",
    condition: "10/10 (Deadstock condition)",
    stock: 1,
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&q=80"
  },
  {
    id: "p3",
    name: "Carhartt Detroit Jacket J97",
    price: 3400,
    size: "M",
    measurements: "Pit-to-Pit: 22\" | Length: 25.5\"",
    condition: "8.5/10 (Perfect vintage distress)",
    stock: 1,
    image: "https://images.unsplash.com/photo-1548883354-7622d03aca27?w=500&q=80"
  }
];

// State & LocalStorage
let cart = JSON.parse(localStorage.getItem('thriftCart')) || [];

// Render Products Grid
function renderProducts(itemsToRender = products) {
  const grid = document.getElementById('productGrid');
  grid.innerHTML = itemsToRender.map(product => `
    <div class="product-card">
      <span class="badge-stock">Only 1 Left</span>
      <img src="${product.image}" alt="${product.name}" onclick="openModal('${product.id}')">
      <div class="product-info">
        <h3>${product.name}</h3>
        <div class="price">₱${product.price.toLocaleString()}</div>
        <div class="card-actions">
          <button class="btn-details" onclick="openModal('${product.id}')">View</button>
          <button class="btn-add" onclick="addToCart('${product.id}')">Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('');
}

// Modal Functions
function openModal(id) {
  const item = products.find(p => p.id === id);
  const modalBody = document.getElementById('modalBody');
  modalBody.innerHTML = `
    <img src="${item.image}" style="width:100%; height:250px; object-fit:cover; border-radius:8px; margin-bottom:15px;">
    <h2>${item.name}</h2>
    <h3 style="color:#0084ff; margin: 5px 0 15px 0;">₱${item.price.toLocaleString()}</h3>
    <p><strong>Size:</strong> ${item.size}</p>
    <p><strong>Measurements:</strong> ${item.measurements}</p>
    <p style="margin-bottom:15px;"><strong>Condition:</strong> ${item.condition}</p>
    <button class="btn-add" style="width:100%; padding:12px;" onclick="addToCart('${item.id}'); closeModal();">Add to Cart</button>
  `;
  document.getElementById('productModal').classList.add('open');
}

function closeModal() {
  document.getElementById('productModal').classList.remove('open');
}

// Cart Drawer Functions
function toggleCart() {
  document.getElementById('cartDrawer').classList.toggle('open');
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  const exists = cart.find(item => item.id === id);

  if (!exists) {
    cart.push(product);
    updateCartUI();
  }
  document.getElementById('cartDrawer').classList.add('open');
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCartUI();
}

function updateCartUI() {
  localStorage.setItem('thriftCart', JSON.stringify(cart));
  document.getElementById('cartCount').innerText = cart.length;

  const cartItemsContainer = document.getElementById('cartItems');
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p style="text-align:center; color:#666; margin-top:20px;">Your bag is empty.</p>`;
  } else {
    cartItemsContainer.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-details">
          <p>${item.name}</p>
          <span>₱${item.price.toLocaleString()}</span>
        </div>
        <i class="fa-solid fa-trash remove-btn" onclick="removeFromCart('${item.id}')"></i>
      </div>
    `).join('');
  }

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  document.getElementById('cartTotal').innerText = `₱${total.toLocaleString()}`;
}

// Search Filter
document.getElementById('searchInput').addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = products.filter(p => p.name.toLowerCase().includes(query));
  renderProducts(filtered);
});

// Checkout via Messenger Handler
function handleCheckout(e) {
  e.preventDefault();
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const name = document.getElementById('custName').value;
  const phone = document.getElementById('custPhone').value;
  const address = document.getElementById('custAddress').value;
  const courier = document.getElementById('courierSelect').value;
  
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const itemList = cart.map(item => `- ${item.name} (₱${item.price.toLocaleString()})`).join('\n');

  const message = `Hello! I would like to place an order:

📦 ORDER DETAILS:
${itemList}

💰 Total: ₱${total.toLocaleString()}

👤 CUSTOMER INFORMATION:
Name: ${name}
Contact: ${phone}
Address: ${address}
Preferred Courier: ${courier}

💳 Payment Method: GCash
Please confirm if the items are still available. Thank you!`;

  const encodedMessage = encodeURIComponent(message);
  
  // Open Facebook Messenger with Pre-filled Message
  window.open(`https://m.me/${PAGE_USERNAME}?text=${encodedMessage}`, '_blank');
}
// Connect to the local Node.js backend
const socket = io('http://localhost:3000');

// Example: Listen for incoming chat messages
socket.on('chat_message', (data) => {
    console.log('New message received from server:', data);
    // Append the message to your chat box UI
});

// Example: Sending a message from the client
function sendChatMessage(messageText) {
    socket.emit('chat_message', { text: messageText, sender: 'Customer', timestamp: new Date() });
}

firebase.auth().onAuthStateChanged((user) => {
  if (user) {
    // User is signed in
    console.log("Active user session found for:", user.email);
  } else {
    // User is signed out
    console.log("No active user session.");
  }
});

// Initial Load
renderProducts();
updateCartUI();