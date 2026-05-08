// Cart Management
let cart = [];
const DELIVERY_FEE = 5.00;
const MIN_ORDER = 20.00;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadCart();
    setupEventListeners();
    updateCartDisplay();
    checkOrderButton();
});

// Setup event listeners
function setupEventListeners() {
    // Category buttons
    document.querySelectorAll('.order-category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            switchCategory(category);
        });
    });

    // Add to cart buttons
    document.querySelectorAll('.btn-add-to-cart').forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.order-item-card');
            const item = card.getAttribute('data-item');
            const price = parseFloat(card.getAttribute('data-price'));
            addToCart(item, price);
        });
    });

    // Payment method selection
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener('change', function() {
            showPaymentDetails(this.value);
        });
    });

    // Place order button
    document.getElementById('place-order-btn').addEventListener('click', placeOrder);

    // Delivery form validation
    document.getElementById('deliveryForm').addEventListener('input', checkOrderButton);

    // Modal close
    document.querySelector('.modal-close').addEventListener('click', closeOrderModal);
}

// Switch category
function switchCategory(category) {
    // Update active button
    document.querySelectorAll('.order-category-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-category') === category) {
            btn.classList.add('active');
        }
    });

    // Show/hide sections
    document.querySelectorAll('.order-items-section').forEach(section => {
        section.classList.remove('active');
        if (section.getAttribute('data-category') === category) {
            section.classList.add('active');
        }
    });
}

// Add item to cart
function addToCart(item, price) {
    const existingItem = cart.find(cartItem => cartItem.name === item);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: item,
            price: price,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartDisplay();
    checkOrderButton();
    
    // Show feedback
    showCartFeedback(item);
}

// Remove item from cart
function removeFromCart(itemName) {
    cart = cart.filter(item => item.name !== itemName);
    saveCart();
    updateCartDisplay();
    checkOrderButton();
}

// Update item quantity
function updateQuantity(itemName, change) {
    const item = cart.find(cartItem => cartItem.name === itemName);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(itemName);
        } else {
            saveCart();
            updateCartDisplay();
            checkOrderButton();
        }
    }
}

// Update cart display
function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cart-items');
    const subtotalElement = document.getElementById('cart-subtotal');
    const totalElement = document.getElementById('cart-total');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="cart-empty">Your cart is empty. Add items to get started!</p>';
        subtotalElement.textContent = '₵0.00';
        totalElement.textContent = '₵' + DELIVERY_FEE.toFixed(2);
        return;
    }
    
    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + DELIVERY_FEE;
    
    // Update subtotal and total
    subtotalElement.textContent = '₵' + subtotal.toFixed(2);
    totalElement.textContent = '₵' + total.toFixed(2);
    
    // Render cart items
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₵${item.price.toFixed(2)} each</div>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity('${item.name}', -1)">-</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity('${item.name}', 1)">+</button>
                </div>
                <button class="remove-item" onclick="removeFromCart('${item.name}')" title="Remove">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Show cart feedback
function showCartFeedback(itemName) {
    const btn = event.target.closest('.btn-add-to-cart');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Added';
    btn.style.backgroundColor = '#4CAF50';
    
    setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.style.backgroundColor = '';
    }, 1500);
}

// Check if order button should be enabled
function checkOrderButton() {
    const form = document.getElementById('deliveryForm');
    const placeOrderBtn = document.getElementById('place-order-btn');
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const isValid = 
        cart.length > 0 &&
        subtotal >= MIN_ORDER &&
        form.checkValidity();
    
    placeOrderBtn.disabled = !isValid;
}

// Show payment details based on selection
function showPaymentDetails(paymentMethod) {
    const mobileMoneyDetails = document.getElementById('mobile-money-details');
    
    if (paymentMethod === 'mobile-money') {
        mobileMoneyDetails.classList.add('active');
        document.getElementById('mobile-number').required = true;
        document.getElementById('network').required = true;
    } else {
        mobileMoneyDetails.classList.remove('active');
        document.getElementById('mobile-number').required = false;
        document.getElementById('network').required = false;
    }
    
    checkOrderButton();
}

// Place order
function placeOrder() {
    const form = document.getElementById('deliveryForm');
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    if (subtotal < MIN_ORDER) {
        alert(`Minimum order is ₵${MIN_ORDER.toFixed(2)}`);
        return;
    }
    
    // Get form data
    const formData = new FormData(form);
    const orderData = {
        items: cart,
        customer: {
            name: document.getElementById('customer-name').value,
            phone: document.getElementById('customer-phone').value,
            address: document.getElementById('delivery-address').value,
            notes: document.getElementById('delivery-notes').value
        },
        payment: {
            method: document.querySelector('input[name="payment"]:checked').value,
            mobileNumber: document.getElementById('mobile-number').value,
            network: document.getElementById('network').value
        },
        totals: {
            subtotal: subtotal,
            delivery: DELIVERY_FEE,
            total: subtotal + DELIVERY_FEE
        },
        orderId: generateOrderId(),
        timestamp: new Date().toISOString()
    };
    
    // In a real application, you would send this to your server
    console.log('Order placed:', orderData);
    
    // Show success modal
    document.getElementById('order-id').textContent = orderData.orderId;
    document.getElementById('order-success-modal').classList.add('active');
    
    // Clear cart
    cart = [];
    saveCart();
    updateCartDisplay();
    form.reset();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Generate order ID
function generateOrderId() {
    return 'DGB' + Date.now().toString().slice(-8);
}

// Close order modal
function closeOrderModal() {
    document.getElementById('order-success-modal').classList.remove('active');
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('davisGob3Cart', JSON.stringify(cart));
}

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('davisGob3Cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// Make functions available globally for onclick handlers
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.closeOrderModal = closeOrderModal;
