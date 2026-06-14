const socket = io();

let isLoggedIn = false;
let orders = [];
let currentFilter = 'all';
let selectedOrder = null;

const CURRENCY_SYMBOL = 'Rs.';
const CURRENCY_RATE = 300;

function formatPrice(usdPrice) {
    return `${CURRENCY_SYMBOL} ${(usdPrice * CURRENCY_RATE).toFixed(2)}`;
}

function init() {
    checkAuth();
    setupEventListeners();
    updateTime();
    setInterval(updateTime, 1000);
}

function checkAuth() {
    const loggedIn = sessionStorage.getItem('adminLoggedIn');
    if (loggedIn === 'true') {
        isLoggedIn = true;
        document.getElementById('loginOverlay').classList.add('hidden');
        loadDashboard();
    }
}

function setupEventListeners() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            switchView(view);
        });
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderOrders();
        });
    });

    document.getElementById('menuToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
    });

    socket.on('new-order', (order) => {
        orders.unshift(order);
        updateStats();
        renderOrders();
        showToast(`New order from ${order.customer_name}!`, 'success');
        
        const ordersList = document.getElementById('ordersList');
        if (ordersList) {
            const newCard = ordersList.querySelector(`[data-order-id="${order.id}"]`);
            if (newCard) {
                newCard.classList.add('new');
                setTimeout(() => newCard.classList.remove('new'), 1000);
            }
        }
    });

    socket.on('order-updated', (order) => {
        const index = orders.findIndex(o => o.id === order.id);
        if (index !== -1) {
            orders[index] = order;
            updateStats();
            renderOrders();
            
            if (selectedOrder && selectedOrder.id === order.id) {
                renderOrderDetail(order);
            }
        }
    });
}

function switchView(view) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-view="${view}"]`).classList.add('active');

    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`${view}View`).classList.add('active');

    const titles = {
        dashboard: 'Dashboard',
        orders: 'All Orders'
    };
    document.getElementById('pageTitle').textContent = titles[view] || 'Dashboard';

    document.getElementById('sidebar').classList.remove('open');
}

async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const btn = document.getElementById('loginBtn');

    btn.disabled = true;
    btn.innerHTML = '<div class="loading-spinner"></div>';

    try {
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (response.ok) {
            sessionStorage.setItem('adminLoggedIn', 'true');
            isLoggedIn = true;
            document.getElementById('loginOverlay').classList.add('hidden');
            loadDashboard();
        } else {
            showToast('Invalid credentials', 'error');
            btn.disabled = false;
            btn.textContent = 'Login';
        }
    } catch (error) {
        showToast('Login failed. Please try again.', 'error');
        btn.disabled = false;
        btn.textContent = 'Login';
    }
}

function logout() {
    sessionStorage.removeItem('adminLoggedIn');
    isLoggedIn = false;
    document.getElementById('loginOverlay').classList.remove('hidden');
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
}

async function loadDashboard() {
    await Promise.all([loadOrders(), loadStats()]);
}

async function loadOrders() {
    try {
        const response = await fetch('/api/orders?status=active');
        orders = await response.json();
        renderOrders();
    } catch (error) {
        showToast('Failed to load orders', 'error');
    }
}

async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();

        document.getElementById('todayOrders').textContent = stats.todayOrders;
        document.getElementById('todayRevenue').textContent = formatPrice(stats.todayRevenue);
        document.getElementById('pendingOrders').textContent = stats.pendingOrders;
        document.getElementById('avgOrder').textContent = formatPrice(stats.avgOrderValue);
    } catch (error) {
        console.error('Failed to load stats:', error);
    }
}

function updateStats() {
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(o => o.created_at.startsWith(today));
    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const pendingCount = orders.filter(o => o.status === 'pending').length;
    const avgOrder = todayOrders.length > 0 ? todayRevenue / todayOrders.length : 0;

    document.getElementById('todayOrders').textContent = todayOrders.length;
    document.getElementById('todayRevenue').textContent = formatPrice(todayRevenue);
    document.getElementById('pendingOrders').textContent = pendingCount;
    document.getElementById('avgOrder').textContent = formatPrice(avgOrder);
}

function renderOrders() {
    const dashboardList = document.getElementById('ordersList');
    const allOrdersList = document.getElementById('allOrdersList');

    let filteredOrders = orders;
    if (currentFilter !== 'all') {
        filteredOrders = orders.filter(o => o.status === currentFilter);
    }

    const ordersHTML = filteredOrders.length === 0 ? `
        <div class="empty-orders">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
            <p>No orders found</p>
        </div>
    ` : filteredOrders.map(order => createOrderCard(order)).join('');

    if (dashboardList) {
        dashboardList.innerHTML = ordersHTML;
    }
    if (allOrdersList) {
        allOrdersList.innerHTML = ordersHTML;
    }
}

function createOrderCard(order) {
    const initial = order.customer_name.charAt(0).toUpperCase();
    const time = formatTime(order.created_at);
    const itemsSummary = order.items.slice(0, 3).map(i => i.name).join(', ');
    const moreCount = order.items.length > 3 ? ` +${order.items.length - 3} more` : '';

    return `
        <div class="order-card" data-order-id="${order.id}" onclick="openOrderDetail(${order.id})">
            <div class="order-card-header">
                <div class="order-card-info">
                    <div class="order-avatar">${initial}</div>
                    <div>
                        <div class="order-card-name">${order.customer_name}</div>
                        <div class="order-card-table">Table ${order.table_number}</div>
                    </div>
                </div>
                <div class="order-card-meta">
                    <span class="order-card-time">${time}</span>
                    <span class="status-badge ${order.status}">${order.status}</span>
                </div>
            </div>
            <div class="order-card-items">
                <span class="order-item-tag">${itemsSummary}${moreCount}</span>
            </div>
            <div class="order-card-footer">
                <span class="order-card-total">${formatPrice(order.total)}</span>
                <div class="order-card-actions">
                    ${getActionButtons(order)}
                </div>
            </div>
        </div>
    `;
}

function getActionButtons(order) {
    switch (order.status) {
        case 'pending':
            return `<button class="btn btn-sm btn-warning" onclick="event.stopPropagation(); updateOrderStatus(${order.id}, 'preparing')">
                Start Preparing
            </button>`;
        case 'preparing':
            return `<button class="btn btn-sm btn-info" onclick="event.stopPropagation(); updateOrderStatus(${order.id}, 'served')">
                Mark Served
            </button>`;
        case 'served':
            return `<button class="btn btn-sm btn-success" onclick="event.stopPropagation(); completeOrder(${order.id})">
                Complete
            </button>`;
        default:
            return '';
    }
}

async function updateOrderStatus(orderId, status) {
    try {
        await fetch(`/api/orders/${orderId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        showToast(`Order marked as ${status}`, 'success');
    } catch (error) {
        showToast('Failed to update order', 'error');
    }
}

async function completeOrder(orderId) {
    try {
        await fetch(`/api/orders/${orderId}`, {
            method: 'DELETE'
        });
        showToast('Order completed', 'success');
        closeDetailModal();
    } catch (error) {
        showToast('Failed to complete order', 'error');
    }
}

function openOrderDetail(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    selectedOrder = order;
    document.getElementById('orderDetailModal').classList.add('show');
    renderOrderDetail(order);
}

function renderOrderDetail(order) {
    document.getElementById('detailOrderTitle').textContent = `Order #${order.id}`;
    
    const body = document.getElementById('orderDetailBody');
    body.innerHTML = `
        <div class="detail-section">
            <div class="detail-label">Customer</div>
            <div class="detail-value">${order.customer_name}</div>
        </div>
        <div class="detail-section">
            <div class="detail-label">Table</div>
            <div class="detail-value">Table ${order.table_number}</div>
        </div>
        <div class="detail-section">
            <div class="detail-label">Status</div>
            <span class="status-badge ${order.status}">${order.status}</span>
        </div>
        <div class="detail-section">
            <div class="detail-label">Items</div>
            <div class="detail-items-list">
                ${order.items.map(item => `
                    <div class="detail-item">
                        <div>
                            <div class="detail-item-name">${item.name}</div>
                            <div class="detail-item-qty">${formatPrice(item.price)} × ${item.quantity}</div>
                        </div>
                        <div class="detail-item-price">${formatPrice(item.price * item.quantity)}</div>
                    </div>
                `).join('')}
            </div>
        </div>
        <div class="detail-section">
            <div class="detail-totals">
                <div class="detail-total-row">
                    <span>Subtotal</span>
                    <span>${formatPrice(order.subtotal)}</span>
                </div>
                <div class="detail-total-row">
                    <span>Service Charge</span>
                    <span>${formatPrice(order.service_charge)}</span>
                </div>
                <div class="detail-total-row">
                    <span>Tax</span>
                    <span>${formatPrice(order.tax)}</span>
                </div>
                <div class="detail-total-row grand">
                    <span>Total</span>
                    <span>${formatPrice(order.total)}</span>
                </div>
            </div>
        </div>
    `;

    const footer = document.getElementById('orderDetailFooter');
    footer.innerHTML = getDetailActionButtons(order);
}

function getDetailActionButtons(order) {
    switch (order.status) {
        case 'pending':
            return `
                <button class="btn btn-sm btn-warning" onclick="updateOrderStatus(${order.id}, 'preparing'); closeDetailModal();">
                    Start Preparing
                </button>
            `;
        case 'preparing':
            return `
                <button class="btn btn-sm btn-info" onclick="updateOrderStatus(${order.id}, 'served'); closeDetailModal();">
                    Mark Served
                </button>
            `;
        case 'served':
            return `
                <button class="btn btn-sm btn-success" onclick="completeOrder(${order.id});">
                    Complete Order
                </button>
            `;
        default:
            return '';
    }
}

function closeDetailModal() {
    document.getElementById('orderDetailModal').classList.remove('show');
    selectedOrder = null;
}

function formatTime(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    });
}

function updateTime() {
    const now = new Date();
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${type === 'success' ? '<polyline points="20 6 9 17 4 12"></polyline>' :
              type === 'error' ? '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>' :
              '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>'}
        </svg>
        <span>${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay') && e.target.id !== 'loginOverlay') {
        closeDetailModal();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeDetailModal();
    }
});

document.addEventListener('DOMContentLoaded', init);
