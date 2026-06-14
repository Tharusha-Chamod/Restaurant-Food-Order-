const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const db = require('./database');
const bcrypt = require('bcryptjs');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PATCH', 'DELETE']
    }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/menu', (req, res) => {
    try {
        const category = req.query.category;
        let items;
        
        if (category) {
            items = db.getMenuByCategory(category);
        } else {
            items = db.getAllMenu();
        }
        
        res.json(items);
    } catch (error) {
        console.error('Menu error:', error);
        res.status(500).json({ error: 'Failed to fetch menu' });
    }
});

app.get('/api/menu/:id', (req, res) => {
    try {
        const item = db.getMenuItem(parseInt(req.params.id));
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }
        res.json(item);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch item' });
    }
});

app.post('/api/orders', (req, res) => {
    try {
        const { customer_name, table_number, items } = req.body;
        
        if (!customer_name || !table_number || !items || items.length === 0) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const itemsJson = JSON.stringify(items);
        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const service_charge = subtotal * 0.10;
        const tax = subtotal * 0.08;
        const total = subtotal + service_charge + tax;

        const orderId = db.createOrder({
            customer_name,
            table_number,
            items: itemsJson,
            subtotal,
            service_charge,
            tax,
            total
        });

        const order = db.getOrder(orderId);
        order.items = JSON.parse(order.items);

        io.emit('new-order', order);

        res.status(201).json(order);
    } catch (error) {
        console.error('Order error:', error);
        res.status(500).json({ error: 'Failed to create order' });
    }
});

app.get('/api/orders', (req, res) => {
    try {
        const status = req.query.status;
        const orders = db.getAllOrders(status);
        orders.forEach(order => {
            order.items = JSON.parse(order.items);
        });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

app.get('/api/orders/:id', (req, res) => {
    try {
        const order = db.getOrder(parseInt(req.params.id));
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        order.items = JSON.parse(order.items);
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

app.patch('/api/orders/:id', (req, res) => {
    try {
        const { status, payment_status } = req.body;
        const updates = {};

        if (status) {
            updates.status = status;
        }
        if (payment_status) {
            updates.payment_status = payment_status;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: 'No updates provided' });
        }

        db.updateOrder(parseInt(req.params.id), updates);

        const order = db.getOrder(parseInt(req.params.id));
        order.items = JSON.parse(order.items);

        io.emit('order-updated', order);

        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update order' });
    }
});

app.delete('/api/orders/:id', (req, res) => {
    try {
        db.completeOrder(parseInt(req.params.id));
        
        const order = db.getOrder(parseInt(req.params.id));
        order.items = JSON.parse(order.items);
        
        io.emit('order-updated', order);
        
        res.json({ success: true, message: 'Order completed' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to complete order' });
    }
});

app.get('/api/stats', (req, res) => {
    try {
        const stats = db.getStats();
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

app.post('/api/admin/login', (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Missing credentials' });
        }

        const admin = db.getAdmin(username);
        
        if (!admin || !bcrypt.compareSync(password, admin.password)) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        res.json({ success: true, message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
});

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

async function startServer() {
    await db.initDatabase();
    
    const PORT = process.env.PORT || 3000;
    server.listen(PORT, () => {
        console.log(`Grand Lotus Palace server running on port ${PORT}`);
        console.log(`Customer interface: http://localhost:${PORT}`);
        console.log(`Admin dashboard: http://localhost:${PORT}/admin.html`);
    });
}

startServer().catch(console.error);
