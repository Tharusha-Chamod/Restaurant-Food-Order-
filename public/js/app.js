const socket = io();

let cart = [];
let menuItems = [];
let currentOrder = null;
let customerName = '';
let tableNumber = null;
let screenHistory = [];

const CURRENCY_SYMBOL = 'Rs.';
const CURRENCY_RATE = 300;

function convertPrice(usdPrice) {
    return (usdPrice * CURRENCY_RATE).toFixed(2);
}

function formatPrice(usdPrice) {
    return `${CURRENCY_SYMBOL} ${convertPrice(usdPrice)}`;
}

async function fetchMenu() {
    try {
        const response = await fetch('/api/menu');
        menuItems = await response.json();
        renderMenu(menuItems);
    } catch (error) {
        showToast('Failed to load menu. Please refresh.', 'error');
    }
}

function renderMenu(items) {
    const grid = document.getElementById('menuGrid');
    grid.innerHTML = '';

    if (items.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 48px;">
                <p style="color: #666;">No items found</p>
            </div>
        `;
        return;
    }

    items.forEach((item, index) => {
        const cartItem = cart.find(c => c.id === parseInt(item.id));
        const quantity = cartItem ? cartItem.quantity : 0;

        const card = document.createElement('div');
        card.className = 'menu-card';
        card.style.animationDelay = `${index * 0.05}s`;
        
        card.innerHTML = `
            <div class="menu-card-image-container">
                <img src="${item.image}" alt="${item.name}" class="menu-card-image" 
                     onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=200&fit=crop'">
            </div>
            <div class="menu-card-content">
                <h3 class="menu-card-name">${item.name}</h3>
                <p class="menu-card-price">${formatPrice(item.price)}</p>
                <div class="menu-card-actions">
                    ${quantity > 0 ? `
                        <div class="quantity-selector">
                            <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)" ${quantity === 1 ? 'disabled' : ''}>−</button>
                            <span class="qty-value">${quantity}</span>
                            <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                        </div>
                        <button class="add-btn added" onclick="removeFromCart('${item.id}')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="20 6 9 17 4 12"/>
                            </svg>
                            Added
                        </button>
                    ` : `
                        <button class="add-btn" onclick="addToCart('${item.id}')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"/>
                                <line x1="5" y1="12" x2="19" y2="12"/>
                            </svg>
                            Add
                        </button>
                    `}
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function addToCart(id) {
    const numId = parseInt(id);
    const item = menuItems.find(m => m.id === numId);
    if (!item) return;

    const existingItem = cart.find(c => c.id === numId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...item, quantity: 1 });
    }

    updateCartBadge();
    renderMenu(menuItems);
    renderCart();
    showToast(`${item.name} added to cart`, 'success');
}

function updateQuantity(id, change) {
    const numId = parseInt(id);
    const item = cart.find(c => c.id === numId);
    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(c => c.id !== numId);
        showToast('Item removed', 'success');
    }

    updateCartBadge();
    renderMenu(menuItems);
    renderCart();
}

function removeFromCart(id) {
    const numId = parseInt(id);
    const item = cart.find(c => c.id === numId);
    cart = cart.filter(c => c.id !== numId);
    updateCartBadge();
    renderMenu(menuItems);
    renderCart();
    if (item) {
        showToast(`${item.name} removed`, 'success');
    }
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadgeHeader');
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = total;
    
    if (total === 0) {
        badge.style.display = 'none';
    } else {
        badge.style.display = 'inline';
    }
}

function renderCart() {
    const body = document.getElementById('cartBody');
    const footer = document.getElementById('cartFooter');

    if (cart.length === 0) {
        body.innerHTML = `
            <div class="cart-empty">
                <svg class="cart-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
                <p class="cart-empty-text">Your cart is empty</p>
                <p class="cart-empty-sub">Add items from the menu</p>
            </div>
        `;
        footer.innerHTML = '';
        return;
    }

    body.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image"
                 onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&h=100&fit=crop'">
            <div class="cart-item-details">
                <h4 class="cart-item-name">${item.name}</h4>
                <p class="cart-item-price">${formatPrice(item.price)} each</p>
                <div class="cart-item-controls">
                    <div class="cart-qty-control">
                        <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)" ${item.quantity === 1 ? 'disabled' : ''}>−</button>
                        <span class="qty-value">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                    </div>
                    <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                    </button>
                </div>
                <p class="cart-item-subtotal">${formatPrice(item.price * item.quantity)}</p>
            </div>
        </div>
    `).join('');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const serviceCharge = subtotal * 0.10;
    const tax = subtotal * 0.08;
    const total = subtotal + serviceCharge + tax;

    footer.innerHTML = `
        <div class="cart-summary">
            <div class="cart-total-row">
                <span>Subtotal</span>
                <span>${formatPrice(subtotal)}</span>
            </div>
            <div class="cart-total-row">
                <span>Service (10%)</span>
                <span>${formatPrice(serviceCharge)}</span>
            </div>
            <div class="cart-total-row">
                <span>Tax (8%)</span>
                <span>${formatPrice(tax)}</span>
            </div>
            <div class="cart-total-row grand">
                <span>Total</span>
                <span>${formatPrice(total)}</span>
            </div>
        </div>
        <button class="btn btn-primary btn-full" onclick="placeOrder()" ${cart.length === 0 ? 'disabled' : ''}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            Place Order
        </button>
    `;
}

async function placeOrder() {
    if (cart.length === 0) {
        showToast('Your cart is empty', 'error');
        return;
    }

    showOrderModal('loading');

    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customer_name: customerName,
                table_number: tableNumber,
                items: cart
            })
        });

        if (!response.ok) throw new Error('Order failed');

        currentOrder = await response.json();
        socket.emit('new-order', currentOrder);

        showOrderModal('success', currentOrder.id);

    } catch (error) {
        showToast('Failed to place order. Please try again.', 'error');
        hideOrderModal();
    }
}

function showOrderModal(type, orderId = null) {
    const modal = document.getElementById('orderModal');
    const icon = document.getElementById('orderModalIcon');
    const title = document.getElementById('orderModalTitle');
    const text = document.getElementById('orderModalText');
    const info = document.getElementById('orderModalInfo');
    const actions = document.getElementById('orderModalActions');

    if (type === 'loading') {
        icon.className = 'modal-icon loading';
        title.textContent = 'Sending your order...';
        text.style.display = 'block';
        text.textContent = 'Please wait a moment';
        info.style.display = 'none';
        actions.style.display = 'none';
    } else if (type === 'success') {
        icon.className = 'modal-icon success';
        icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
        </svg>`;
        title.textContent = 'Order Received!';
        text.style.display = 'none';
        info.style.display = 'block';
        info.innerHTML = `
            <p><strong>Table:</strong> ${tableNumber}</p>
            <p><strong>Order #:</strong> ${orderId}</p>
        `;
        actions.style.display = 'flex';
        createConfetti();
    }

    modal.classList.add('visible');
}

function hideOrderModal() {
    document.getElementById('orderModal').classList.remove('visible');
}

function orderMore() {
    hideOrderModal();
    showScreen('menuScreen');
}

function goToBilling() {
    hideOrderModal();
    showScreen('billingScreen');
    renderBilling();
}

function renderBilling() {
    const customerEl = document.getElementById('billingCustomer');
    const tableEl = document.getElementById('billingTable');
    const infoEl = document.getElementById('billingOrderInfo');
    const itemsEl = document.getElementById('billingItems');
    const totalsEl = document.getElementById('billingTotals');

    customerEl.textContent = customerName;
    tableEl.textContent = `Table ${tableNumber}`;
    infoEl.textContent = `Order #${currentOrder?.id || 'N/A'} • ${new Date().toLocaleDateString()}`;

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const serviceCharge = subtotal * 0.10;
    const tax = subtotal * 0.08;
    const total = subtotal + serviceCharge + tax;

    itemsEl.innerHTML = cart.map(item => `
        <div class="billing-item">
            <span class="billing-item-name">${item.name}</span>
            <span class="billing-item-qty">×${item.quantity}</span>
            <span class="billing-item-price">${formatPrice(item.price * item.quantity)}</span>
        </div>
    `).join('');

    totalsEl.innerHTML = `
        <div class="billing-total-row">
            <span>Subtotal</span>
            <span>${formatPrice(subtotal)}</span>
        </div>
        <div class="billing-total-row">
            <span>Service Charge (10%)</span>
            <span>${formatPrice(serviceCharge)}</span>
        </div>
        <div class="billing-total-row">
            <span>Tax (8%)</span>
            <span>${formatPrice(tax)}</span>
        </div>
        <div class="billing-total-row grand">
            <span>Total Amount</span>
            <span>${formatPrice(total)}</span>
        </div>
    `;

    document.getElementById('payAmount').textContent = convertPrice(total);
}

function backToMenu() {
    showScreen('menuScreen');
}

function selectPayment(method) {
    document.querySelectorAll('.payment-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    document.querySelector(`[data-method="${method}"]`).classList.add('selected');

    const cardForm = document.getElementById('cardForm');
    if (method === 'card') {
        cardForm.classList.add('visible');
    } else {
        cardForm.classList.remove('visible');
    }
}

function formatCardNumber(input) {
    let value = input.value.replace(/\D/g, '');
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    input.value = value.substring(0, 19);
}

function formatExpiry(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    input.value = value.substring(0, 5);
}

document.addEventListener('DOMContentLoaded', () => {
    const cardNumber = document.getElementById('cardNumber');
    const cardExpiry = document.getElementById('cardExpiry');
    const cardCvv = document.getElementById('cardCvv');

    if (cardNumber) cardNumber.addEventListener('input', (e) => formatCardNumber(e.target));
    if (cardExpiry) cardExpiry.addEventListener('input', (e) => formatExpiry(e.target));
    if (cardCvv) cardCvv.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
    });
});

async function processPayment() {
    const selectedMethod = document.querySelector('.payment-option.selected');
    if (!selectedMethod) {
        showToast('Please select a payment method', 'error');
        return;
    }

    const method = selectedMethod.dataset.method;

    if (method === 'card') {
        const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
        const cardExpiry = document.getElementById('cardExpiry').value;
        const cardCvv = document.getElementById('cardCvv').value;
        const cardName = document.getElementById('cardName').value;

        if (!cardNumber || cardNumber.length < 16 || !cardExpiry || !cardCvv || !cardName) {
            showToast('Please fill in all card details', 'error');
            return;
        }
    }

    const payBtn = document.getElementById('payBtn');
    payBtn.disabled = true;
    payBtn.innerHTML = '<div class="loading-spinner"></div> Processing...';

    setTimeout(async () => {
        if (currentOrder) {
            try {
                await fetch(`/api/orders/${currentOrder.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ payment_status: 'paid' })
                });
            } catch (e) {}
        }

        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const serviceCharge = subtotal * 0.10;
        const tax = subtotal * 0.08;
        const total = subtotal + serviceCharge + tax;

        document.getElementById('paidAmount').textContent = convertPrice(total);
        showScreen('successScreen');
        createConfetti();

        payBtn.disabled = false;
        payBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg> Pay Rs. <span id="payAmount">0.00</span>`;
    }, 2000);
}

function resetToWelcome() {
    cart = [];
    currentOrder = null;
    customerName = '';
    tableNumber = null;
    screenHistory = [];
    updateCartBadge();
    renderCart();
    document.getElementById('customerName').value = '';
    document.getElementById('tableNumber').value = '';
    document.getElementById('backBtn').style.display = 'none';
    showScreen('welcomeScreen');
}

function showScreen(screenId) {
    const currentScreen = document.querySelector('.screen.active');
    if (currentScreen && currentScreen.id !== screenId) {
        if (!screenHistory.includes(currentScreen.id)) {
            screenHistory.push(currentScreen.id);
        }
    }

    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');

    updateBackButton();

    // Show/hide cart sidebar based on screen
    const mainContent = document.querySelector('.main-content');
    const cartSidebar = document.getElementById('cartSidebar');
    
    if (screenId === 'menuScreen' || screenId === 'billingScreen' || screenId === 'paymentScreen' || screenId === 'successScreen') {
        mainContent.classList.add('with-cart');
        cartSidebar.classList.add('visible');
    } else {
        mainContent.classList.remove('with-cart');
        cartSidebar.classList.remove('visible');
    }

    if (screenId === 'menuScreen') {
        fetchMenu();
    }
    
    renderCart();
}

function updateBackButton() {
    const backBtn = document.getElementById('backBtn');
    const visibleScreens = ['menuScreen', 'billingScreen', 'paymentScreen', 'successScreen'];
    const currentScreen = document.querySelector('.screen.active')?.id;
    
    if (currentScreen && visibleScreens.includes(currentScreen)) {
        backBtn.style.display = 'flex';
    } else {
        backBtn.style.display = 'none';
    }
}

function goBack() {
    if (screenHistory.length > 0) {
        const previousScreen = screenHistory.pop();
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(previousScreen).classList.add('active');
        updateBackButton();
        renderCart();
    }
}

function goToWelcome() {
    if (document.querySelector('.screen.active')?.id !== 'welcomeScreen') {
        screenHistory = [];
        showScreen('welcomeScreen');
    }
}

function handleFormSubmit(event) {
    event.preventDefault();

    const nameInput = document.getElementById('customerName');
    const tableInput = document.getElementById('tableNumber');
    const nameError = document.getElementById('nameError');
    const tableError = document.getElementById('tableError');

    let valid = true;

    if (!nameInput.value.trim()) {
        nameInput.classList.add('error');
        nameError.classList.add('visible');
        valid = false;
        setTimeout(() => nameInput.classList.remove('error'), 500);
    } else {
        nameError.classList.remove('visible');
        customerName = nameInput.value.trim();
    }

    const tableNum = parseInt(tableInput.value);
    if (!tableNum || tableNum < 1 || tableNum > 50) {
        tableInput.classList.add('error');
        tableError.classList.add('visible');
        valid = false;
        setTimeout(() => tableInput.classList.remove('error'), 500);
    } else {
        tableError.classList.remove('visible');
        tableNumber = tableNum;
    }

    if (valid) {
        screenHistory = ['welcomeScreen'];
        showScreen('menuScreen');
    }
}

document.querySelectorAll('.category-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const category = tab.dataset.category;
        if (category === 'all') {
            renderMenu(menuItems);
        } else {
            const filtered = menuItems.filter(item => item.category === category);
            renderMenu(filtered);
        }
    });
});

function createConfetti() {
    const container = document.getElementById('confettiContainer');
    container.innerHTML = '';

    const colors = ['#D4AF37', '#8B0000', '#00A86B', '#F5E6C8'];

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.top = `${Math.random() * 30 + 70}%`;
        confetti.style.animationDelay = `${Math.random() * 0.5}s`;
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        container.appendChild(confetti);
    }

    setTimeout(() => {
        container.innerHTML = '';
    }, 2500);
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '<polyline points="20 6 9 17 4 12"/>',
        error: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
        info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'
    };

    toast.innerHTML = `
        <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${icons[type] || icons.info}
        </svg>
        <span class="toast-message">${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

renderCart();
fetchMenu();

// Initialize - hide cart sidebar on welcome screen
document.querySelector('.main-content').classList.remove('with-cart');
document.getElementById('cartSidebar').classList.remove('visible');
